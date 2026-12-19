const SEED = 20261202;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const rng = mulberry32(SEED);
const spec = require('../specs/stopsum.json');
const claimed = {}; for (const c of spec.claims) claimed[c.id] = c.claimedValue;
// simulate one run: discrete die with d faces; strict=true: stop when roll <= previous; strict=false: stop when roll < previous
function runDie(d, stopOnEqual){ let prev = Math.floor(rng()*d)+1; let n=1, sum=prev;
  for(;;){ const x=Math.floor(rng()*d)+1; n++; sum+=x; if (stopOnEqual ? x<=prev : x<prev) return [n,sum]; prev=x; } }
function runCont(){ let prev=rng(), n=1; for(;;){ const x=rng(); n++; if (x<prev) return n; prev=x; } }
function acc(){return {n:0,s:0,s2:0,add(v){this.n++;this.s+=v;this.s2+=v*v;},mean(){return this.s/this.n;},se(){const m=this.mean();return Math.sqrt((this.s2/this.n-m*m)/(this.n-1));}};}
const A={a1:acc(),a2:acc(),b1:acc(),b2:acc(),d1:acc(),dp2:acc(),e1:acc(),e2:acc(),dp1:acc(),dp3:acc(),dp4:acc()};
const N6=12e6;
for(let i=0;i<N6;i++){const [n,s]=runDie(6,true);A.a1.add(n===2?1:0);A.a2.add(n===3?1:0);A.b1.add(n>2?1:0);A.b2.add(n>3?1:0);A.d1.add(n);A.dp2.add(s);}
const NO=4e6;
for(let i=0;i<NO;i++){A.e1.add(runDie(2,true)[0]);A.e2.add(runDie(12,true)[0]);A.dp1.add(runDie(6,false)[0]);const n=runCont();A.dp3.add(n);A.dp4.add(n%2===0?1:0);}
const results=Object.keys(A).map(k=>{const est=A[k].mean(),v=claimed[k],re=Math.abs(est-v)/Math.abs(v);return {claimId:k,trials:A[k].n,estimate:est,se:A[k].se(),claimed:v,relErr:re,pass:re<=0.005};});
console.log(JSON.stringify({id:"stopsum",seed:SEED,results,ambiguities:["deeper3 says 'stop at the first roll smaller than the one before'; for continuous uniforms ties have probability 0, so strict/non-strict readings coincide."]}));
