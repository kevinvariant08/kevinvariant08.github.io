// Independent Monte Carlo verifier for "montefive" (5-door Monty Hall, K / R / L hosts)
const SEED = 20261202;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const rnd = mulberry32(SEED);
const ri = n => Math.floor(rnd()*n);
// choose k distinct elements uniformly from array (copy) via partial Fisher-Yates
function choose(arr,k){const a=arr.slice();for(let i=0;i<k;i++){const j=i+ri(a.length-i);const t=a[i];a[i]=a[j];a[j]=t;}return a.slice(0,k);}
const OTHERS=[2,3,4,5];
// One round: returns {prize, opened, void, stayWin, switchWin}
function round(host,k){
  const prize=1+ri(5); // uniform
  let opened;
  if(host==='K'){ opened=choose(OTHERS.filter(d=>d!==prize),k); }
  else if(host==='R'){ opened=choose(OTHERS,k); }
  else if(host==='L'){ opened=OTHERS.filter(d=>d!==prize).slice(0,k); } // lowest-numbered goat doors
  const isVoid=opened.includes(prize);
  const remaining=OTHERS.filter(d=>!opened.includes(d));
  const sw=remaining[ri(remaining.length)];
  return {prize,opened,isVoid,stayWin:prize===1,switchWin:sw===prize};
}
function est(s,n){const p=s/n;return [p,Math.sqrt(p*(1-p)/n)];}
const claims={a1:0.2,a2:0.4,b:0.6,c1:0.333333,c2:0.333333,d1:0.5,d2:0.8,e1:0.4,e2:0.333333,dp1:0.4,dp2:0.333333,dp3:0.25};
const out={};
const set23=o=>o.length===2&&o.includes(2)&&o.includes(3);
// K, k=2
{let N=15e6,stay=0,sw=0,acc=0,p4=0;for(let i=0;i<N;i++){const r=round('K',2);if(r.stayWin)stay++;if(r.switchWin)sw++;if(set23(r.opened)){acc++;if(r.prize===4)p4++;}}
 out.a1=[...est(stay,N),N];out.a2=[...est(sw,N),N];out.e1=[...est(p4,acc),acc];}
// R, k=2
{let N=20e6,goats=0,stay=0,sw=0,acc23=0,p4=0;for(let i=0;i<N;i++){const r=round('R',2);if(!r.isVoid){goats++;if(r.stayWin)stay++;if(r.switchWin)sw++;if(set23(r.opened)){acc23++;if(r.prize===4)p4++;}}}
 out.b=[...est(goats,N),N];out.dp1=[...est(N-goats,N),N];out.c1=[...est(stay,goats),goats];out.c2=[...est(sw,goats),goats];out.e2=[...est(p4,acc23),acc23];}
// R, k=3
{let N=5e6,acc=0,stay=0;for(let i=0;i<N;i++){const r=round('R',3);if(!r.isVoid){acc++;if(r.stayWin)stay++;}}out.d1=[...est(stay,acc),acc];}
// K, k=3
{let N=3e6,sw=0;for(let i=0;i<N;i++){const r=round('K',3);if(r.switchWin)sw++;}out.d2=[...est(sw,N),N];}
// L, k=2
{let N=5e6,acc=0,p1=0;for(let i=0;i<N;i++){const r=round('L',2);if(set23(r.opened)){acc++;if(r.prize===1)p1++;}}out.dp2=[...est(p1,acc),acc];}
// coin-chosen host, k=2
{let N=5e6,acc=0,stay=0;for(let i=0;i<N;i++){const h=rnd()<0.5?'K':'R';const r=round(h,2);if(!r.isVoid){acc++;if(r.stayWin)stay++;}}out.dp3=[...est(stay,acc),acc];}
const results=Object.keys(claims).map(id=>{const [x,se,n]=out[id];const v=claims[id];const rel=Math.abs(x-v)/Math.abs(v);return {claimId:id,trials:n,estimate:x,se,claimed:v,relErr:rel,pass:rel<=0.005};});
console.log(JSON.stringify({id:'montefive',seed:SEED,results,ambiguities:[
 "(a)/(d) switching under K at k=2 interpreted as switching to a uniformly random one of the two unopened other doors (as stated).",
 "(e1) conditions on the unordered set of opened doors being {2,3}."]}));
