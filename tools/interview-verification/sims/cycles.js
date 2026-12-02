// Independent Monte Carlo verifier for problem "cycles".
const fs = require('fs');
const path = require('path');
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'specs', 'cycles.json'), 'utf8'));
const claimed = {}; for (const c of spec.claims) claimed[c.id] = c.claimedValue;

const SEED = 20261202;
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(SEED);

// uniform random permutation sigma of {0..n-1} (element i+1 <-> index i), Fisher-Yates
function randPerm(p, n) {
  for (let i = 0; i < n; i++) p[i] = i;
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = p[i]; p[i] = p[j]; p[j] = t;
  }
}
// cycle id per element and cycle lengths by following i -> sigma(i) -> ...
function cycles(p, n, cid, lens) {
  for (let i = 0; i < n; i++) cid[i] = -1;
  let c = 0;
  for (let i = 0; i < n; i++) {
    if (cid[i] !== -1) continue;
    let j = i, len = 0;
    do { cid[j] = c; len++; j = p[j]; } while (j !== i);
    lens[c++] = len;
  }
  return c;
}

const results = [];
function pushMean(id, N, sum, sumsq) {
  const m = sum / N, v = sumsq / N - m * m;
  const se = Math.sqrt(v / N);
  const cv = claimed[id];
  const relErr = Math.abs(m - cv) / Math.abs(cv);
  results.push({ claimId: id, trials: N, estimate: m, se, claimed: cv, relErr, pass: relErr <= 0.005 });
}

// ---- n = 4 ----
{
  const n = 4, N = 4e6, p = new Int32Array(n), cid = new Int32Array(n), lens = new Int32Array(n);
  let nofix = 0, single = 0;
  for (let t = 0; t < N; t++) {
    randPerm(p, n);
    const c = cycles(p, n, cid, lens);
    let fp = false; for (let k = 0; k < c; k++) if (lens[k] === 1) fp = true;
    if (!fp) nofix++;
    if (c === 1 && lens[0] === 4) single++;
  }
  pushMean('a_nofixed', N, nofix, nofix);
  pushMean('a_single', N, single, single);
}

// ---- n = 10 ----
{
  const n = 10, N = 1e7, p = new Int32Array(n), cid = new Int32Array(n), lens = new Int32Array(n);
  let L4 = 0, sL = 0, sL2 = 0, s3 = 0, s32 = 0, sN = 0, sN2 = 0, sN3 = 0, sN4 = 0, has7 = 0, allLe5 = 0, same = 0, noFix = 0;
  for (let t = 0; t < N; t++) {
    randPerm(p, n);
    const c = cycles(p, n, cid, lens);
    const L = lens[cid[0]];
    if (L === 4) L4++;
    sL += L; sL2 += L * L;
    let n3 = 0, h7 = false, maxL = 0, fp = false;
    for (let k = 0; k < c; k++) {
      const l = lens[k];
      if (l === 3) n3++;
      if (l === 7) h7 = true;
      if (l === 1) fp = true;
      if (l > maxL) maxL = l;
    }
    s3 += n3; s32 += n3 * n3;
    sN += c; sN2 += c * c; sN3 += c * c * c; sN4 += c * c * c * c;
    if (h7) has7++;
    if (maxL <= 5) allLe5++;
    if (cid[0] === cid[1]) same++;
    if (!fp) noFix++;
  }
  pushMean('b_L4', N, L4, L4);
  pushMean('b_EL', N, sL, sL2);
  pushMean('c_3cyc', N, s3, s32);
  pushMean('c_ncyc', N, sN, sN2);
  pushMean('d_7cyc', N, has7, has7);
  pushMean('e_all', N, allLe5, allLe5);
  pushMean('dp1_same', N, same, same);
  pushMean('dp2_derange', N, noFix, noFix);
  // variance of N with delta-method SE: se ~ sqrt((mu4c - var^2)/N)
  const m1 = sN / N, m2 = sN2 / N, m3 = sN3 / N, m4 = sN4 / N;
  const v = (m2 - m1 * m1) * N / (N - 1);
  const mu4 = m4 - 4 * m1 * m3 + 6 * m1 * m1 * m2 - 3 * m1 ** 4;
  const se = Math.sqrt((mu4 - v * v) / N);
  const cv = claimed['dp4_var'], relErr = Math.abs(v - cv) / Math.abs(cv);
  results.push({ claimId: 'dp4_var', trials: N, estimate: v, se, claimed: cv, relErr, pass: relErr <= 0.005 });
}

// ---- n = 100 ----
{
  const n = 100, N = 4e6, p = new Int32Array(n), cid = new Int32Array(n), lens = new Int32Array(n);
  let ok = 0;
  for (let t = 0; t < N; t++) {
    randPerm(p, n);
    const c = cycles(p, n, cid, lens);
    let maxL = 0; for (let k = 0; k < c; k++) if (lens[k] > maxL) maxL = lens[k];
    if (maxL <= 50) ok++;
  }
  pushMean('dp3_100', N, ok, ok);
}

const order = spec.claims.map(c => c.id);
results.sort((a, b) => order.indexOf(a.claimId) - order.indexOf(b.claimId));
console.log(JSON.stringify({ id: 'cycles', seed: SEED, results, ambiguities: [] }));
