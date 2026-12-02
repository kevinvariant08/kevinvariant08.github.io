'use strict';
const fs = require('fs'), path = require('path');
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'specs', 'seatings.json'), 'utf8'));
const SEED = 20261202;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rng = mulberry32(SEED);

// Simulate N uniformly random seatings of n couples (people 0..2n-1, couple(p)=p>>1).
// round=true: chair 2n-1 adjacent to chair 0. Returns per-trial callback with together[] indicator array.
function run(n, round, N, onTrial) {
  const m = 2 * n, seat = new Int32Array(m), tog = new Uint8Array(n);
  for (let i = 0; i < m; i++) seat[i] = i;
  for (let t = 0; t < N; t++) {
    for (let i = m - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const x = seat[i]; seat[i] = seat[j]; seat[j] = x; }
    tog.fill(0);
    const edges = round ? m : m - 1;
    for (let i = 0; i < edges; i++) {
      const a = seat[i], b = seat[(i + 1) % m];
      if ((a >> 1) === (b >> 1)) tog[a >> 1] = 1;
    }
    let W = 0; for (let c = 0; c < n; c++) W += tog[c];
    onTrial(tog, W);
  }
}
function prop(k, N) { const p = k / N; return { trials: N, estimate: p, se: Math.sqrt(p * (1 - p) / N) }; }
const R = {};
// n=2 round
{ const N = 4e6; let k = 0; run(2, true, N, (t, W) => { if (W === 0) k++; }); R.a1 = prop(k, N); }
// n=3 round
{ const N = 4e6; let k0 = 0, k1 = 0; run(3, true, N, (t, W) => { if (W === 0) k0++; if (W === 1) k1++; }); R.d1 = prop(k0, N); R.dp2 = prop(k1, N); }
// n=4 round
{ const N = 2e7; let k3 = 0, k1 = 0; run(4, true, N, (t, W) => { if (t[0] && t[1] && t[2]) k3++; if (W === 1) k1++; }); R.c1 = prop(k3, N); R.dp4 = prop(k1, N); }
// n=4 row
{ const N = 4e6; let k = 0; run(4, false, N, (t, W) => { if (W === 0) k++; }); R.dp1 = prop(k, N); }
// n=5 round
{ const N = 1.4e7; let g = 0, two = 0, z = 0; run(5, true, N, (t, W) => { if (t[0]) g++; if (t[0] && t[1]) two++; if (W === 0) z++; }); R.b1 = prop(g, N); R.b2 = prop(two, N); R.d2 = prop(z, N); }
// n=10 round
{ const N = 4e6; let z = 0, s = 0, s2 = 0; run(10, true, N, (t, W) => { if (W === 0) z++; s += W; s2 += W * W; });
  R.e1 = prop(z, N); const mean = s / N, v = s2 / N - mean * mean; R.e2 = { trials: N, estimate: mean, se: Math.sqrt(v / N) }; }
const results = spec.claims.map(c => { const r = R[c.id]; const relErr = Math.abs(r.estimate - c.claimedValue) / Math.abs(c.claimedValue);
  return { claimId: c.id, trials: r.trials, estimate: r.estimate, se: r.se, claimed: c.claimedValue, relErr, pass: relErr <= 0.005 }; });
console.log(JSON.stringify({ id: spec.id, seed: SEED, results, ambiguities: [] }));
