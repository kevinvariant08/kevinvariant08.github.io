// Independent Monte Carlo verifier for "cardswap"
const SEED = 20261202;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const rnd = mulberry32(SEED);
const spec = {a1:0.6,a2:2,b1:0.4,c1:0.3,d1:1.25,d2:1.0625,e1:0.4,e2:0.333333333,e3:0.5,dp1:2.301541025,dp2:1.864,dp3:120};
const results=[];
function push(id,N,est,se,claimed){const rel=Math.abs(est-claimed)/Math.abs(claimed);results.push({claimId:id,trials:N,estimate:est,se:se,claimed:claimed,relErr:rel,pass:rel<=0.005});}
function propStat(id,N,cnt,claimed){const p=cnt/N;push(id,N,p,Math.sqrt(p*(1-p)/N),claimed);}
function meanStat(id,N,s,s2,claimed){const m=s/N;const v=(s2/N-m*m)*N/(N-1);push(id,N,m,Math.sqrt(v/N),claimed);}
// distinct uniform pair among m positions
function stepDistinct(arr,m){const i=Math.floor(rnd()*m);let j=Math.floor(rnd()*(m-1));if(j>=i)j++;const t=arr[i];arr[i]=arr[j];arr[j]=t;}
function fixed(arr,m){let f=0;for(let k=0;k<m;k++)if(arr[k]===k)f++;return f;}

// Main 5-card experiment: 21 steps, record at 2,3,4,6,20,21
{
  const N=20000000; const a=new Int8Array(5);
  let a1=0,s2=0,q2=0,b1=0,c1=0,s4=0,q4=0,s6=0,q6=0,e1=0,e2=0,e3=0;
  for(let t=0;t<N;t++){
    for(let k=0;k<5;k++)a[k]=k;
    for(let n=1;n<=21;n++){
      stepDistinct(a,5);
      if(n===2){const f=fixed(a,5);if(f===2)a1++;s2+=f;q2+=f*f;if(a[0]===0)b1++;}
      else if(n===3){if(a[0]===0)c1++;}
      else if(n===4){const f=fixed(a,5);s4+=f;q4+=f*f;}
      else if(n===6){const f=fixed(a,5);s6+=f;q6+=f*f;}
      else if(n===20){if(fixed(a,5)===0)e1++;}
      else if(n===21){const f=fixed(a,5);if(f===0)e2++;if(f===1)e3++;}
    }
  }
  propStat("card_a1",N,a1,spec.a1);meanStat("card_a2",N,s2,q2,spec.a2);propStat("card_b1",N,b1,spec.b1);
  propStat("card_c1",N,c1,spec.c1);meanStat("card_d1",N,s4,q4,spec.d1);meanStat("card_d2",N,s6,q6,spec.d2);
  propStat("card_e1",N,e1,spec.e1);propStat("card_e2",N,e2,spec.e2);propStat("card_e3",N,e3,spec.e3);
}
// deeper1: 8 cards, 5 steps
{
  const N=10000000,m=8;const a=new Int8Array(m);let s=0,q=0;
  for(let t=0;t<N;t++){for(let k=0;k<m;k++)a[k]=k;for(let n=0;n<5;n++)stepDistinct(a,m);const f=fixed(a,m);s+=f;q+=f*f;}
  meanStat("card_dp1",N,s,q,spec.dp1);
}
// deeper2: 5 cards, independent positions (may coincide), 3 steps
{
  const N=10000000,m=5;const a=new Int8Array(m);let s=0,q=0;
  for(let t=0;t<N;t++){for(let k=0;k<m;k++)a[k]=k;
    for(let n=0;n<3;n++){const i=Math.floor(rnd()*m),j=Math.floor(rnd()*m);const x=a[i];a[i]=a[j];a[j]=x;}
    const f=fixed(a,m);s+=f;q+=f*f;}
  meanStat("card_dp2",N,s,q,spec.dp2);
}
// deeper3: return time to identity; one trial = one excursion from identity
{
  const N=3000000,m=5;const a=new Int8Array(m);for(let k=0;k<m;k++)a[k]=k;let s=0,q=0;
  for(let t=0;t<N;t++){let T=0;do{stepDistinct(a,m);T++;}while(fixed(a,m)!==5);s+=T;q+=T*T;}
  meanStat("card_dp3",N,s,q,spec.dp3);
}
console.log(JSON.stringify({id:"cardswap",seed:SEED,results:results,ambiguities:[]}));
