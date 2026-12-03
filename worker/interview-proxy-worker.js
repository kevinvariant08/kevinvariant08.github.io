// Cloudflare Worker: the free AI interviewer for the mock interview page,
// plus the anonymous score log used by results.html.
//   POST /            chat (interviewer)         body: {system, messages, max_tokens}
//   POST /score       log a score                body: {paper, score}
//   GET  /stats       read a distribution        ?paper=setB-p1
//
// It holds the API key server-side, so visitors need no key and no sign-up.
// It caps spending three ways: a per-visitor daily limit, a site-wide daily
// limit, and a hard cap on tokens per request. It can run on Anthropic or on
// Google's Gemini free tier, and returns the Anthropic response shape either
// way, so the page needs no changes when you switch.
//
// SETUP
//   1. npm i -g wrangler && wrangler login
//   2. wrangler kv namespace create IV        (put the id in wrangler.toml)
//   3. wrangler secret put ANTHROPIC_API_KEY  (and/or GEMINI_API_KEY)
//   4. wrangler deploy
//   5. Paste the deployed URL into FREE_PROXY at the top of the script in
//      interviews.html, then push the site.
//   6. Set a monthly spend limit in the Anthropic console as a backstop.

const ALLOWED_ORIGINS = [
  "https://kevinvariant.com",
  "https://www.kevinvariant.com",
  "https://kevinvariant08.github.io",
];

const CONFIG = {
  backend: "workers-ai",   // "workers-ai" (free, built into Cloudflare), "gemini" (free tier) or "anthropic" (paid)
  workersModel: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  anthropicModel: "claude-haiku-4-5-20251001",
  geminiModel: "gemini-2.5-flash",   // stable and on the free tier; 2.0 Flash was shut down in June 2026
  maxTokensCap: 2500,          // per reply (the proof marker needs room for its JSON report)
  sttModel: "@cf/openai/whisper-large-v3-turbo",   // speech to text for voice mode
  sttPerVisitorPerDay: 300,
  maxAudioBytes: 12e6,         // about 6 minutes of 16 kHz mono WAV per turn
  perVisitorPerDay: 45,        // ~2 full interviews
  adminPerDay: 1500,           // admin accounts (public.admins in Supabase): effectively unlimited practice
  adminSttPerDay: 5000,
  sitePerDay: 450,             // site-wide circuit breaker; Cloudflare also enforces its own free daily allowance
  maxMessages: 60,             // reject runaway conversations
  maxChars: 60000,             // reject oversized payloads (long written proofs are fine)
};

// Every paper has 20 questions, so any id of the form setX-p1 or setX-p2 is a paper; a new set needs no edit here.
const maxScore = (id) => (typeof id === "string" && /^set[A-Z]-p[12]$/.test(id) ? 20 : 0); // id -> max score, 0 if not a paper
const SCORES_PER_IP_PER_DAY = 8;

// Admin accounts are checked against Supabase with the visitor's own sign-in token, so the check
// cannot be faked from the browser. These two values are public (they are in auth-config.js too).
const SUPABASE_URL = "https://xwehgfrvinqvujhmpoiu.supabase.co";
const SUPABASE_ANON = "sb_publishable_9ZBLBN17ke1uv34O4WxTmQ_Z01GoNsH";

async function isAdmin(request, env) {
  const m = /^Bearer\s+(\S{20,})$/.exec(request.headers.get("Authorization") || "");
  if (!m) return false;
  const token = m[1];
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))))
    .slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
  const key = `adm:${hash}`;
  if (env.IV) { const hit = await env.IV.get(key); if (hit !== null) return hit === "1"; }
  let ok = false;
  try {
    const r = await fetch(SUPABASE_URL + "/rest/v1/rpc/hu_is_admin", {
      method: "POST",
      headers: { apikey: SUPABASE_ANON, Authorization: "Bearer " + token, "content-type": "application/json" },
      body: "{}",
    });
    ok = r.ok && (await r.json()) === true;
  } catch { ok = false; }
  if (env.IV) await env.IV.put(key, ok ? "1" : "0", { expirationTtl: 60 * 30 });   // sign-in tokens last an hour
  return ok;
}

const DAY = () => new Date().toISOString().slice(0, 10);

function corsFor(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, authorization",
    "Vary": "Origin",
  };
}

function refuse(status, message, cors) {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { ...cors, "content-type": "application/json" },
  });
}

// Messages may carry an image of the candidate's whiteboard as an Anthropic image block.
// textOf flattens a message to text for text-only models; imagesOf pulls out the images.
function textOf(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return String(content);
  return content.map((b) => b.type === "text" ? b.text : b.type === "image" ? "[whiteboard image: this model cannot see it]" : "").join("\n");
}
function imagesOf(content) {
  return Array.isArray(content) ? content.filter((b) => b.type === "image" && b.source && b.source.type === "base64") : [];
}
// Size limit on text only, so a whiteboard image does not count against maxChars.
function textSize(body) {
  return (body.system || "").length + body.messages.reduce((n, m) => n + textOf(m.content).length, 0);
}

// Count a request against a KV counter that expires at the end of the day.
async function bump(kv, key, limit) {
  if (!kv) return true; // without KV storage the limits cannot be counted; Workers AI still enforces its own daily quota
  const current = parseInt((await kv.get(key)) || "0", 10);
  if (current >= limit) return false;
  await kv.put(key, String(current + 1), { expirationTtl: 60 * 60 * 26 });
  return true;
}

async function callAnthropic(env, body) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: CONFIG.anthropicModel,
      max_tokens: body.max_tokens,
      system: body.system,
      messages: body.messages,
    }),
  });
  return { status: res.status, text: await res.text() };
}

// Gemini speaks a different dialect; translate in and out so the page sees
// the Anthropic shape it already understands.
async function callGemini(env, body) {
  // Gemini wants alternating user/model turns, so merge any consecutive same-role messages.
  const contents = [];
  for (const m of body.messages) {
    const role = m.role === "assistant" ? "model" : "user";
    const text = textOf(m.content).replace("[whiteboard image: this model cannot see it]", "");
    const imgs = imagesOf(m.content).map((b) => ({ inlineData: { mimeType: b.source.media_type, data: b.source.data } }));
    if (contents.length && contents[contents.length - 1].role === role) { contents[contents.length - 1].parts[0].text += "\n\n" + text; contents[contents.length - 1].parts.push(...imgs); }
    else contents.push({ role, parts: [{ text }, ...imgs] });
  }
  if (contents.length && contents[0].role !== "user") contents.unshift({ role: "user", parts: [{ text: "(start)" }] });
  const payload = {
    contents,
    systemInstruction: { parts: [{ text: body.system }] },
    // thinkingBudget 0 stops 2.5 Flash spending the output allowance on hidden reasoning,
    // which would otherwise truncate the JSON reports.
    generationConfig: { maxOutputTokens: body.max_tokens, temperature: 0.6, thinkingConfig: { thinkingBudget: 0 } },
  };
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    CONFIG.geminiModel +
    ":generateContent?key=" +
    env.GEMINI_API_KEY;
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return { status: res.status, text: await res.text() };
  const data = await res.json();
  const cand = data?.candidates?.[0];
  const text = (cand?.content?.parts || []).map((p) => p.text || "").join("\n");
  if (!text) {
    const why = cand?.finishReason || data?.promptFeedback?.blockReason || "no text returned";
    return { status: 502, text: JSON.stringify({ error: { message: "Gemini returned an empty reply (" + why + ")" } }) };
  }
  return {
    status: 200,
    text: JSON.stringify({ content: [{ type: "text", text }] }),
  };
}

// Workers AI runs on Cloudflare itself: no external key, no card, billed against
// the free daily allowance on the account. Needs `[ai] binding = "AI"` in wrangler.toml.
async function callWorkersAI(env, body) {
  if (!env.AI) return { status: 500, text: JSON.stringify({ error: { message: "Workers AI binding missing. Add [ai] binding = \"AI\" to wrangler.toml and redeploy." } }) };
  const messages = [{ role: "system", content: body.system }];
  for (const m of body.messages) {
    const role = m.role === "assistant" ? "assistant" : "user";
    const text = textOf(m.content);
    const last = messages[messages.length - 1];
    if (last.role === role) last.content += "\n\n" + text; else messages.push({ role, content: text });
  }
  const base = { messages, max_tokens: body.max_tokens, temperature: body.json_schema ? 0.2 : 0.6 };
  try {
    let out;
    if (body.json_schema) {
      // Constrained decoding guarantees valid JSON. If the model does not support it, fall back to plain output.
      try { out = await env.AI.run(CONFIG.workersModel, { ...base, response_format: { type: "json_schema", json_schema: body.json_schema } }); }
      catch (e) { if (/4006|neuron|daily free allocation/i.test(String(e && e.message || e))) throw e; out = await env.AI.run(CONFIG.workersModel, base); }
    } else {
      out = await env.AI.run(CONFIG.workersModel, base);
    }
    const r = out?.response;
    const text = typeof r === "string" ? r
               : (r && typeof r === "object") ? JSON.stringify(r)
               : (out?.choices?.[0]?.message?.content || (typeof out === "string" ? out : ""));
    if (!text) return { status: 502, text: JSON.stringify({ error: { message: "Workers AI returned an empty reply" } }) };
    return { status: 200, text: JSON.stringify({ content: [{ type: "text", text }] }) };
  } catch (e) {
    const msg = String(e && e.message || e);
    if (/4006|neuron|daily free allocation/i.test(msg)) return { status: 429, text: JSON.stringify({ error: { message: "quota" } }) };
    return { status: 502, text: JSON.stringify({ error: { message: msg.slice(0, 160) } }) };
  }
}

export default {
  // Any unexpected error still returns a CORS response, so the page can show a clear message.
  async fetch(request, env) {
    const cors = corsFor(request.headers.get("Origin") || "");
    try { return await handle(request, env); }
    catch (e) { return refuse(500, "The interviewer service hit an error: " + String(e && e.message || e).slice(0, 120), cors); }
  },
};

async function handle(request, env) {
  {
    const origin = request.headers.get("Origin") || "";
    const cors = corsFor(origin);
    // Answer the CORS preflight before anything else, so a storage problem can never block the browser.
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const path = new URL(request.url).pathname;
    // Without KV storage the chat still works (unmetered by us); only the score statistics need storage.
    if (!env.IV && (path === "/stats" || path === "/score")) return refuse(503, "Score statistics are unavailable right now.", cors);

    // ---- score distribution (read) ----
    if (request.method === "GET" && path === "/stats") {
      const paper = new URL(request.url).searchParams.get("paper");
      if (!maxScore(paper)) return refuse(400, "Unknown paper.", cors);
      const raw = await env.IV.get(`stats:${paper}`);
      const counts = raw ? JSON.parse(raw) : new Array(maxScore(paper) + 1).fill(0);
      return new Response(JSON.stringify({ paper, counts }), { headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" } });
    }

    if (request.method !== "POST") return refuse(405, "POST only", cors);
    if (!ALLOWED_ORIGINS.includes(origin)) return refuse(403, "This service only serves the site it was built for.", cors);

    // ---- score log (write) ----
    if (path === "/score") {
      let sb;
      try { sb = await request.json(); } catch { return refuse(400, "Malformed request.", cors); }
      const max = maxScore(sb.paper);
      const s = Number(sb.score);
      if (!max) return refuse(400, "Unknown paper.", cors);
      if (!Number.isInteger(s) || s < 0 || s > max) return refuse(400, "Score out of range.", cors);
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      if (!(await bump(env.IV, `sc:${ip}:${DAY()}`, SCORES_PER_IP_PER_DAY)))
        return refuse(429, "That is enough scores for one day from this connection.", cors);
      const key = `stats:${sb.paper}`;
      const raw = await env.IV.get(key);
      const counts = raw ? JSON.parse(raw) : new Array(max + 1).fill(0);
      counts[s] = (counts[s] || 0) + 1;
      await env.IV.put(key, JSON.stringify(counts));
      return new Response(JSON.stringify({ ok: true, counts }), { headers: { ...cors, "content-type": "application/json" } });
    }

    // ---- speech to text for voice mode: one spoken turn, as a WAV file, transcribed by Whisper and not stored ----
    if (path === "/stt") {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const admin = await isAdmin(request, env);
      if (env.IV && !(await bump(env.IV, admin ? `stta:${DAY()}` : `stt:${ip}:${DAY()}`, admin ? CONFIG.adminSttPerDay : CONFIG.sttPerVisitorPerDay)))
        return refuse(429, "That is enough voice turns for one day from this connection. Type your answers for now.", cors);
      const buf = await request.arrayBuffer();
      if (buf.byteLength < 1000) return refuse(400, "That recording is empty.", cors);
      if (buf.byteLength > CONFIG.maxAudioBytes) return refuse(413, "That turn is too long to transcribe. Press Done more often.", cors);
      const u8 = new Uint8Array(buf); let bin = "";
      for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      const prompt = (new URL(request.url).searchParams.get("p") || "").slice(0, 900);
      let out;
      try {
        out = await env.AI.run(CONFIG.sttModel, { audio: btoa(bin), task: "transcribe", language: "en", vad_filter: true, initial_prompt: prompt || undefined });
      } catch (e) {
        return refuse(502, "Transcription failed: " + String(e && e.message || e).slice(0, 120), cors);
      }
      return new Response(JSON.stringify({ text: String((out && out.text) || "").trim() }), { headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" } });
    }

    // ---- interviewer chat ----

    let body;
    try {
      body = await request.json();
    } catch {
      return refuse(400, "Malformed request.", cors);
    }
    if (!Array.isArray(body.messages) || !body.system) return refuse(400, "Missing system or messages.", cors);
    if (body.messages.length > CONFIG.maxMessages) return refuse(400, "That conversation is longer than the interviewer accepts.", cors);
    if (textSize(body) > CONFIG.maxChars) return refuse(400, "That request is too large.", cors);
    const imgs = body.messages.flatMap((m) => imagesOf(m.content));
    if (imgs.length > 2 || imgs.some((b) => String(b.source.data).length > 400000)) return refuse(400, "That whiteboard image is too large.", cors);
    body.max_tokens = Math.min(Number(body.max_tokens) || 600, CONFIG.maxTokensCap);

    const day = DAY();
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";

    // Admins skip the site-wide budget and have their own much larger allowance, so practice never stops
    // because visitors used the day's budget. Cloudflare's own free daily AI allowance still applies to everyone.
    const admin = await isAdmin(request, env);
    if (admin) {
      if (!(await bump(env.IV, `adm-chat:${day}`, CONFIG.adminPerDay)))
        return refuse(429, "Admin daily allowance used up.", cors);
    } else {
      if (!(await bump(env.IV, `site:${day}`, CONFIG.sitePerDay)))
        return refuse(429, "The free interviewer has used up today's budget. Switch to self-guided in settings, or add your own key to carry on now.", cors);
      if (!(await bump(env.IV, `ip:${ip}:${day}`, CONFIG.perVisitorPerDay)))
        return refuse(429, "You have used today's free interviews. Come back tomorrow, run self-guided, or add your own key.", cors);
    }

    const useWorkersAI = CONFIG.backend === "workers-ai";
    const useGemini = CONFIG.backend === "gemini" && env.GEMINI_API_KEY;
    if (CONFIG.backend === "gemini" && !env.GEMINI_API_KEY) return refuse(500, "Missing GEMINI_API_KEY secret on the worker. Run: npx wrangler secret put GEMINI_API_KEY", cors);
    if (!useWorkersAI && !useGemini && !env.ANTHROPIC_API_KEY) return refuse(500, "Missing ANTHROPIC_API_KEY secret on the worker. Run: npx wrangler secret put ANTHROPIC_API_KEY", cors);
    let out;
    try {
      out = useWorkersAI ? await callWorkersAI(env, body) : useGemini ? await callGemini(env, body) : await callAnthropic(env, body);
    } catch (e) {
      console.log("Fetch failed", String(e));
      return refuse(502, "The AI service could not be reached: " + String(e).slice(0, 120), cors);
    }
    if (out.status === 429) return refuse(429, "The free AI allowance for today has been used up. It resets at 04:00 UAE time; until then, use self-guided mode.", cors);
    if (out.status !== 200) {
      // Surface the real reason so problems can be diagnosed from the page.
      let reason = "";
      try { const e = JSON.parse(out.text); reason = (e.error && (e.error.message || e.error.type)) || e.message || ""; } catch { reason = out.text.slice(0, 160); }
      console.log("Upstream error", out.status, out.text.slice(0, 500));
      return refuse(502, `The AI service returned an error (${out.status})${reason ? ": " + reason : ""}.`, cors);
    }

    return new Response(out.text, {
      status: 200,
      headers: { ...cors, "content-type": "application/json" },
    });
  }
}
