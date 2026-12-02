// Independent MC verifier for ringswap. Plain node, seeded mulberry32.
const SEED = 20261202;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const rng = mulberry32(SEED);
const spec = JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'..','specs','ringswap.json'),'utf8'));
const claimed = {}; for (const c of spec.claims) claimed[c.id] = c.claimedValue;

// General ring: nb bags, s balls each, slots bag*s+slot hold ball ids; balls < nBlack are black.
function move(st, nb, s){
  const pick = new Array(nb), out = new Array(nb);
  for (let b=0;b<nb;b++){ pick[b]=b*s+Math.floor(rng()*s); out[b]=st[pick[b]]; }
  for (let b=0;b<nb;b++){ const from=(b-1+nb)%nb; st[pick[b]]=out[from]; } // bag b receives previous bag's chosen ball
}
function countBlack(st,bag,s,nBlack){ let c=0; for(let i=0;i<s;i++) if(st[bag*s+i]<nBlack) c++; return c; }
function bagOf(st,ball,s){ for(let i=0;i<st.length;i++) if(st[i]===ball) return Math.floor(i/s); }

const results=[];
function meanRes(id,n,sum,sumsq){ const m=sum/n, v=sumsq/n-m*m; return push(id,n,m,Math.sqrt(v/n)); }
function propRes(id,n,k){ const p=k/n; return push(id,n,p,Math.sqrt(p*(1-p)/n)); }
function push(id,n,est,se){ const v=claimed[id]; const relErr=Math.abs(est-v)/Math.abs(v); results.push({claimId:id,trials:n,estimate:est,se,claimed:v,relErr,pass:relErr<=0.005}); }

// Experiment 1: 3 bags x 3 balls, 40 moves, labelled balls.
{
  const N=8e6; const s=3, nb=3;
  let x2eq2=0,x2s=0,x2ss=0,x2_3=0,x2_4=0,b0C=0,x3s=0,x3ss=0,z3s=0,z3ss=0,x4s=0,x4ss=0,x6s=0,x6ss=0,x40eq2=0,x40eq1=0;
  const cnt2=[0,0,0,0];
  const st=new Int8Array(9);
  for(let t=0;t<N;t++){
    for(let i=0;i<9;i++) st[i]=i; // balls 0,1,2 in A (black)
    for(let n=1;n<=40;n++){
      move(st,nb,s);
      if(n===2){ const x=countBlack(st,0,s,3); cnt2[x]++; if(x===2)x2eq2++; x2s+=x; x2ss+=x*x; if(bagOf(st,0,s)===2) b0C++; }
      else if(n===3){ const x=countBlack(st,0,s,3), z=countBlack(st,2,s,3); x3s+=x;x3ss+=x*x;z3s+=z;z3ss+=z*z; }
      else if(n===4){ const x=countBlack(st,0,s,3); x4s+=x;x4ss+=x*x; }
      else if(n===6){ const x=countBlack(st,0,s,3); x6s+=x;x6ss+=x*x; }
    }
    const x=countBlack(st,0,s,3); if(x===2)x40eq2++; if(x===1)x40eq1++;
  }
  propRes('ring_a1',N,x2eq2); meanRes('ring_a2',N,x2s,x2ss); propRes('ring_b1',N,b0C);
  meanRes('ring_c1',N,x3s,x3ss); meanRes('ring_c2',N,z3s,z3ss); meanRes('ring_d1',N,x6s,x6ss); meanRes('ring_d2',N,x4s,x4ss);
  propRes('ring_e1',N,x40eq2); propRes('ring_e2',N,x40eq1);
  // Var(X2): sample variance, SE via (m4 - s^4)/N
  const p=cnt2.map(c=>c/N); const m=p.reduce((a,q,k)=>a+q*k,0);
  const v=p.reduce((a,q,k)=>a+q*(k-m)**2,0), m4=p.reduce((a,q,k)=>a+q*(k-m)**4,0);
  push('ring_dp3',N,v*N/(N-1),Math.sqrt((m4-v*v)/N));
}
// Experiment 2: return time to X=3 from the start (one excursion per trial).
{
  const N=2e6; const st=new Int8Array(9); let sum=0,sumsq=0;
  for(let t=0;t<N;t++){
    for(let i=0;i<9;i++) st[i]=i;
    let n=0; do { move(st,3,3); n++; } while(countBlack(st,0,3,3)!==3);
    sum+=n; sumsq+=n*n;
  }
  meanRes('ring_dp1',N,sum,sumsq);
}
// Experiment 3: 4 bags x 2 balls, black balls 0,1 in A, X4.
{
  const N=1e7; const st=new Int8Array(8); let sum=0,sumsq=0;
  for(let t=0;t<N;t++){
    for(let i=0;i<8;i++) st[i]=i;
    for(let n=0;n<4;n++) move(st,4,2);
    const x=countBlack(st,0,2,2); sum+=x; sumsq+=x*x;
  }
  meanRes('ring_dp2',N,sum,sumsq);
}
const order=spec.claims.map(c=>c.id); results.sort((a,b)=>order.indexOf(a.claimId)-order.indexOf(b.claimId));
console.log(JSON.stringify({id:'ringswap',seed:SEED,results,ambiguities:[
 "deeper1: T counted as smallest n>=1 with X_n=3 starting from X_0=3 (each trial = one excursion); the comparison with labelled-arrangement return time is not a numeric claim and was not simulated."
]}));
