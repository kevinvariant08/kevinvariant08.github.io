// Independent Monte Carlo verifier for problem "afterswap". Simulates the process literally.
'use strict';
const SEED = 20261202;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const rnd = mulberry32(SEED);
const ri = n => Math.floor(rnd()*n);
const N = 20000000;
// colour: 1 = red, 0 = blue
const A0 = [1,1,1,0], B0 = [1,0,0,0];
const col = new Int8Array(4), inc = new Int8Array(4);
const acc = { r2:0, sumR:0, sumR2:0,
  first:0, firstSecond:0,            // b
  both:0, bothInc:0, bothR4:0,       // c
  firstInc:0,                         // d (first draw only)
  three:0, threeInc:0,               // e
  wo:0, woInc:0,                      // deeper1
  cBoth:0, cBothSwap:0 };             // deeper3
for (let t=0;t<N;t++){
  // exchange
  const i = ri(4), j = ri(4);
  for (let k=0;k<4;k++){ col[k]=A0[k]; inc[k]=0; }
  const incomingRed = B0[j];
  col[i] = B0[j]; inc[i] = 1;            // outgoing A0[i] goes to B, incoming B0[j] goes to A
  const R = col[0]+col[1]+col[2]+col[3];
  if (R===2) acc.r2++; acc.sumR+=R; acc.sumR2+=R*R;
  // three draws with replacement from A
  const d1 = col[ri(4)], d2 = col[ri(4)], d3 = col[ri(4)];
  if (d1){ acc.first++; if (incomingRed) acc.firstInc++; if (d2) acc.firstSecond++; }
  if (d1&&d2){ acc.both++; if (incomingRed) acc.bothInc++; if (R===4) acc.bothR4++; }
  if (d1&&d2&&d3){ acc.three++; if (incomingRed) acc.threeInc++; }
  // deeper1: two draws without replacement (independent draws on same post-swap bag)
  const p = ri(4); let q = ri(3); if (q>=p) q++;
  if (col[p]&&col[q]){ acc.wo++; if (incomingRed) acc.woInc++; }
  // deeper3: independent coin-version experiment
  const heads = rnd()<0.5;
  let cc0,cc1,cc2,cc3;
  if (heads){ const a=ri(4), b=ri(4); const c=[1,1,1,0]; c[a]=B0[b]; cc0=c; }
  else { cc0=[1,1,1,0]; }
  if (cc0[ri(4)] && cc0[ri(4)]){ acc.cBoth++; if (heads) acc.cBothSwap++; }
}
const res=[]; const spec=JSON.parse(require('fs').readFileSync(__dirname+'/../specs/afterswap.json','utf8'));
const claimed={}; for(const c of spec.claims) claimed[c.id]=c.claimedValue;
function prop(id,k,n){const x=k/n;push(id,n,x,Math.sqrt(x*(1-x)/n));}
function push(id,n,x,se){const v=claimed[id];const relErr=Math.abs(x-v)/Math.abs(v);res.push({claimId:id,trials:n,estimate:x,se,claimed:v,relErr,pass:relErr<=0.005});}
prop('c_a1',acc.r2,N);
{const m=acc.sumR/N, varR=acc.sumR2/N-m*m; push('c_a2',N,m,Math.sqrt(varR/N));}
prop('c_b1',acc.both,N);
prop('c_b2',acc.firstSecond,acc.first);
prop('c_c1',acc.bothInc,acc.both);
prop('c_c2',acc.bothR4,acc.both);
prop('c_d',acc.firstInc,acc.first);
prop('c_e1',acc.three,N);
prop('c_e2',acc.threeInc,acc.three);
prop('c_dp1',acc.woInc,acc.wo);
prop('c_dp3',acc.cBothSwap,acc.cBoth);
console.log(JSON.stringify({id:'afterswap',seed:SEED,results:res,ambiguities:[
 "deeper3: 'exchange' interpreted as the same random one-for-one swap as the main setup, performed only on heads.",
 "c_d: uses the first draw of the with-replacement sequence; identical in law to a single draw."]}));
