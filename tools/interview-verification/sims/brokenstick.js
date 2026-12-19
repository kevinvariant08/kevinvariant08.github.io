const fs=require('fs'),path=require('path');
const spec=JSON.parse(fs.readFileSync(path.join(__dirname,'..','specs','brokenstick.json'),'utf8'));
const SEED=20261202;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// two 32-bit draws -> 53-bit-ish uniform
const r32=mulberry32(SEED);
const rnd=()=>{const hi=Math.floor(r32()*2097152),lo=r32();return (hi+lo)/2097152;}; // 21+32 bits
function acc(){return{n:0,s:0,s2:0,add(x){this.n++;this.s+=x;this.s2+=x*x;},res(){const m=this.s/this.n;const v=this.s2/this.n-m*m;return{trials:this.n,estimate:m,se:Math.sqrt(Math.max(v,0)/this.n)};}};}
const A={};for(const c of spec.claims)A[c.id]=acc();
const isTri=(a,b,c)=>a<b+c&&b<a+c&&c<a+b;
// Main experiment
const N1=20000000;
for(let i=0;i<N1;i++){
  const U=rnd(),V=rnd();
  const X=Math.min(U,V),Y=Math.abs(U-V),Z=1-Math.max(U,V);
  A.a1.add(X>0.5?1:0);
  A.a2.add((X>0.5||Y>0.5||Z>0.5)?1:0);
  const t=isTri(X,Y,Z);
  A.b.add(t?1:0);
  const obX=X*X>Y*Y+Z*Z,obY=Y*Y>X*X+Z*Z,obZ=Z*Z>X*X+Y*Y;
  const obt=obX||obY||obZ;
  A.c.add(t&&obX?1:0);
  A.d.add(t&&obt?1:0);
  if(t){A.e1.add(obt?1:0);
    const right=(X*X===Y*Y+Z*Z)||(Y*Y===X*X+Z*Z)||(Z*Z===X*X+Y*Y);
    A.e2.add(!obt&&!right?1:0);}
  const s=[X,Y,Z].sort((p,q)=>p-q);
  A.dp1.add(s[2]);A.dp2.add(s[1]);
}
const N3=3000000;
for(let i=0;i<N3;i++){
  const c=[rnd(),rnd(),rnd()].sort((p,q)=>p-q);
  const p=[c[0],c[1]-c[0],c[2]-c[1],1-c[2]];
  const m=Math.max(...p);A.dp3.add(m<1-m?1:0);
}
const N4=3000000;
for(let i=0;i<N4;i++){
  const u=rnd();const a=u,b=1-u;
  let pieces;
  if(a>=b){const w=rnd()*a;pieces=[w,a-w,b];}else{const w=rnd()*b;pieces=[a,w,b-w];}
  A.dp4.add(isTri(...pieces)?1:0);
}
const results=spec.claims.map(c=>{const r=A[c.id].res();const relErr=Math.abs(r.estimate-c.claimedValue)/Math.abs(c.claimedValue);return{claimId:c.id,trials:r.trials,estimate:r.estimate,se:r.se,claimed:c.claimedValue,relErr,relSE:r.se/Math.abs(r.estimate),pass:relErr<=0.005};});
console.log(JSON.stringify({id:spec.id,seed:SEED,results,ambiguities:["Right-angled triangles (probability 0 event) counted as neither obtuse nor acute; measure-zero, no effect.","deeper4: tie U=1/2 (measure zero) breaks the left piece."]}));
