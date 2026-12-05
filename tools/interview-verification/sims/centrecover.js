'use strict';
const SEED = 20261202;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const rng = mulberry32(SEED);
const TWO_PI = 2*Math.PI;
function circlePt(){const t=rng()*TWO_PI;return [Math.cos(t),Math.sin(t),t];}
function cross(ax,ay,bx,by,px,py){return (bx-ax)*(py-ay)-(by-ay)*(px-ax);}
// strict point-in-triangle by orientation signs
function triContains(a,b,c,px,py){
  const d1=cross(a[0],a[1],b[0],b[1],px,py), d2=cross(b[0],b[1],c[0],c[1],px,py), d3=cross(c[0],c[1],a[0],a[1],px,py);
  return (d1>0&&d2>0&&d3>0)||(d1<0&&d2<0&&d3<0);
}
// convex polygon of points on circle: all are hull vertices; order by angle, check O strictly left of every edge
function polyContainsO(pts){
  const s=pts.slice().sort((u,v)=>u[2]-v[2]);
  for(let i=0;i<s.length;i++){const a=s[i],b=s[(i+1)%s.length];if(!(cross(a[0],a[1],b[0],b[1],0,0)>0))return false;}
  return true;
}
function discPt(){for(;;){const x=2*rng()-1,y=2*rng()-1;if(x*x+y*y<1)return [x,y];}}
function sqPt(){return [2*rng()-1,2*rng()-1];}
function gauss(){let u=rng();while(u===0)u=rng();const v=rng();return Math.sqrt(-2*Math.log(u))*Math.cos(TWO_PI*v);}
function spherePt(){for(;;){const x=gauss(),y=gauss(),z=gauss();const r=Math.hypot(x,y,z);if(r>0)return [x/r,y/r,z/r];}}
function det3(a,b,c){return a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);}
function orient(a,b,c,d){return det3([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]],[d[0]-a[0],d[1]-a[1],d[2]-a[2]]);}
function tetContainsO(p){const O=[0,0,0];const s0=orient(p[0],p[1],p[2],p[3]);
  const s=[orient(O,p[1],p[2],p[3]),orient(p[0],O,p[2],p[3]),orient(p[0],p[1],O,p[3]),orient(p[0],p[1],p[2],O)];
  return s.every(x=>x*s0>0);}
const R=1/Math.SQRT2;
// experiments: each returns array of values (Bernoulli or numeric) per trial
const exps = {
  circle3:()=>{const a=circlePt(),b=circlePt(),c=circlePt();return [triContains(a,b,c,0,0)?1:0, triContains(a,b,c,R,0)?1:0];},
  circle4:()=>[polyContainsO([circlePt(),circlePt(),circlePt(),circlePt()])?1:0],
  circle5:()=>[polyContainsO([circlePt(),circlePt(),circlePt(),circlePt(),circlePt()])?1:0],
  disc:()=>[triContains(discPt(),discPt(),discPt(),0,0)?1:0],
  square:()=>[triContains(sqPt(),sqPt(),sqPt(),0,0)?1:0],
  six:()=>{const p=[];for(let i=0;i<6;i++)p.push(circlePt());let n=0;
    for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<6;k++)if(triContains(p[i],p[j],p[k],0,0))n++;
    return [n];},
  sphere:()=>[tetContainsO([spherePt(),spherePt(),spherePt(),spherePt()])?1:0],
};
function run(name,N){const f=exps[name];const k=f().length;const S=new Float64Array(k),S2=new Float64Array(k);
  // for six also track conditional stats
  let c0=0,cs=0,cs2=0,cn=0;
  for(let t=0;t<N;t++){const v=f();for(let i=0;i<k;i++){S[i]+=v[i];S2[i]+=v[i]*v[i];}
    if(name==='six'){if(v[0]===0)c0++;else{cn++;cs+=v[0];cs2+=v[0]*v[0];}}}
  const out=[];for(let i=0;i<k;i++){const m=S[i]/N;out.push({m,se:Math.sqrt(Math.max(0,S2[i]/N-m*m)/N),N});}
  if(name==='six'){const m0=c0/N;out.push({m:m0,se:Math.sqrt(m0*(1-m0)/N),N});const mc=cs/cn;out.push({m:mc,se:Math.sqrt((cs2/cn-mc*mc)/cn),N:cn});}
  return out;}
const claims=[['a_c3','circle3',0,0.25],['dp3_offset','circle3',1,0.16151005],['c_c4','circle4',0,0.5],['c_c5','circle5',0,0.6875],
 ['d_disc','disc',0,0.25],['d_square','square',0,0.25],['e_EN','six',0,5],['e_P0','six',1,0.1875],['e_cond','six',2,6.153846],['dp1_tetra','sphere',0,0.125]];
const PILOT=1e6, TARGET=0.00125, CAP=2e8;
const res=[];
for(const name of Object.keys(exps)){
  const pilot=run(name,PILOT);
  let need=PILOT;
  claims.filter(c=>c[1]===name).forEach(c=>{const r=pilot[c[2]];const scale=r.N/PILOT;
    const req=Math.pow(r.se*Math.sqrt(r.N)/(TARGET*Math.abs(r.m)),2)/scale;need=Math.max(need,Math.ceil(req*1.1));});
  need=Math.min(CAP,need);
  // final run includes fresh trials, ensure accepted >=1e6
  const fin=run(name,need);
  for(const c of claims.filter(c=>c[1]===name)){const r=fin[c[2]];const rel=Math.abs(r.m-c[3])/Math.abs(c[3]);
    res.push({claimId:c[0],trials:r.N,estimate:r.m,se:r.se,claimed:c[3],relErr:rel,pass:rel<=0.005});}
}
const order=claims.map(c=>c[0]);res.sort((a,b)=>order.indexOf(a.claimId)-order.indexOf(b.claimId));
console.log(JSON.stringify({id:'centrecover',seed:SEED,results:res,ambiguities:[]}));
