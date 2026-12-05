'use strict';
// Independent Monte Carlo verifier for "cubewalk". Vertices of the d-cube are d-bit integers;
// a step flips one uniformly chosen coordinate (= moves along a uniformly chosen edge).
const SEED = 20261202;
function mulberry32(a){return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};}
const rng = mulberry32(SEED);
const nb = (v, d) => v ^ (1 << Math.floor(rng() * d)); // uniform random neighbour

// Each experiment returns an array of observations (one per claim it serves).
const exps = {
  // (a): walk 3 steps from O (no stopping needed before step 3 since A is at distance 3)
  a: () => { let v = 0; v = nb(v,3); v = nb(v,3); const back2 = v === 0 ? 1 : 0; v = nb(v,3); return [back2, v === 7 ? 1 : 0]; },
  // (b) and deeper2: full walk to A=7; count visits to neighbour (1,0,0)=1 at times 0..T-1
  b: () => { let v = 0, t = 0, vis = 0; while (v !== 7) { if (v === 1) vis++; v = nb(v,3); t++; } return [t, vis]; },
  // (c): from O, does it hit A before returning to O (step >=1)
  c: () => { let v = nb(0,3); while (v !== 0 && v !== 7) v = nb(v,3); return [v === 7 ? 1 : 0]; },
  // (d): never stopped; R = first return time to O
  d: () => { let v = nb(0,3), r = 1; while (v !== 0) { v = nb(v,3); r++; } return [r]; },
  // (e): 4-cube, O=0, A=15
  e: () => { let v = 0, t = 0; while (v !== 15) { v = nb(v,4); t++; } return [t]; },
  // deeper1: stop at N=(1,0,0)=1 or A=7
  dp1: () => { let v = 0; while (v !== 1 && v !== 7) v = nb(v,3); return [v === 7 ? 1 : 0]; },
  // deeper3: sticky O (stay w.p. 1/2, else uniform neighbour)
  dp3: () => { let v = 0, t = 0; while (v !== 7) { if (v === 0) { if (rng() >= 0.5) v = nb(v,3); } else v = nb(v,3); t++; } return [t]; },
};
const claimMap = { c_a1:['a',0], c_a2:['a',1], c_b:['b',0], c_dp2:['b',1], c_c:['c',0], c_d:['d',0], c_e:['e',0], c_dp1:['dp1',0], c_dp3:['dp3',0] };

const fs = require('fs'), path = require('path');
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'specs', 'cubewalk.json'), 'utf8'));
const TARGET = 0.00125, CAP = 2e8, PILOT = 1e6;
const acc = {};
function run(name, n) {
  const k = claimsOf(name).length; const a = acc[name] || (acc[name] = { n: 0, s: new Float64Array(k), q: new Float64Array(k) });
  const f = exps[name];
  for (let i = 0; i < n; i++) { const o = f(); for (let j = 0; j < k; j++) { a.s[j] += o[j]; a.q[j] += o[j]*o[j]; } }
  a.n += n;
}
function claimsOf(name){ return Object.values(claimMap).filter(x => x[0] === name).map(x => x[1]).sort(); }
function stat(name, j){ const a = acc[name]; const m = a.s[j]/a.n; const v = a.q[j]/a.n - m*m; return { m, se: Math.sqrt(Math.max(v,0)/a.n), sd: Math.sqrt(Math.max(v,0)) }; }
for (const name of Object.keys(exps)) {
  run(name, PILOT);
  let need = PILOT;
  for (const j of claimsOf(name)) { const s = stat(name, j); need = Math.max(need, Math.ceil(1.1 * (s.sd / s.m / TARGET) ** 2)); }
  need = Math.min(need, CAP);
  if (need > acc[name].n) run(name, need - acc[name].n);
}
const results = spec.claims.map(c => { const [name, j] = claimMap[c.id]; const s = stat(name, j);
  const relErr = Math.abs(s.m - c.claimedValue) / Math.abs(c.claimedValue);
  return { claimId: c.id, trials: acc[name].n, estimate: s.m, se: s.se, claimed: c.claimedValue, relErr, pass: relErr <= 0.005 }; });
console.log(JSON.stringify({ id: spec.id, seed: SEED, results, ambiguities: [
  "deeper2: 'one particular neighbour of O' is by symmetry any of the three; simulated (1,0,0).",
  "deeper3: a 'stay' step at O counts as one step of T (interpreted as 'stays at O for that step')."
] }));
