import {upper} from './testing-math.mjs'
import {chi} from './interval-math.mjs'
export const sum=xs=>xs.reduce((s,x)=>s+x,0)
export const link=[.97,.02,.01]
export const faults=[[151,144,73,25,5,1,1],[200,100,55,25,12,5,3]]
export const production=[[90,8,2],[70,12,18]]
// Integer-df chi-square survival via the gamma recurrence. Avoid subtracting
// a CDF close to one when the observed deviations are unusually large.
function chiTail(q,df){
 const t=q/2,odd=df%2===1
 let p=odd?2*upper(Math.sqrt(q)):Math.exp(-t)
 let term=odd?2*Math.sqrt(t/Math.PI)*Math.exp(-t):p*t
 for(let j=odd?1:2;j<df;j+=2){
  p+=term
  term*=t/(1+j/2)
 }
 return Math.min(1,p)
}
export function pearson(obs,expected,df,alpha=.05){
 if(!Number.isInteger(df)||df<1||obs.length!==expected.length||!obs.every(x=>Number.isInteger(x)&&x>=0)||
    !expected.every(x=>x>0)||Math.abs(sum(obs)-sum(expected))>1e-7)throw RangeError('检查频数、合计与自由度')
 const residual=obs.map((x,i)=>(x-expected[i])/Math.sqrt(expected[i]))
 const parts=residual.map(x=>x*x),q=sum(parts),sparse=Math.min(...expected)<5
 const p=chiTail(q,df)
 return {obs,expected,parts,residual,q,df,p,sparse,cut:chi(df,1-alpha),reject:p<=alpha}
}
export function fit(obs,probs,r=0,alpha=.05){
 return pearson(obs,probs.map(x=>x*sum(obs)),obs.length-1-r,alpha)
}
export function group(xs,k){
 if(k<1||k>=xs.length)throw RangeError('尾组边界超出记录')
 return [...xs.slice(0,k),sum(xs.slice(k))]
}
// Last cell is P(X >= k), retaining the entire infinite tail.
export function poisson(lambda,k){
 if(!(lambda>0&&Number.isInteger(k)&&k>=1))throw RangeError('检查泊松率与分组')
 const p=[Math.exp(-lambda)]
 for(let j=1;j<k;j++)p.push(p[j-1]*lambda/j)
 let term=p[k-1]*lambda/k,tail=term
 for(let j=k+1;term>tail*1e-15;j++)tail+=term*=lambda/j
 return [...p,tail]
}
// Grouped multinomial score. The derivative of the tail is P(X=k-1).
export function estimate(obs){
 const k=obs.length-1,n=sum(obs),last=obs[k]
 const weight=sum(obs.slice(0,k).map((v,i)=>i*v))
 if(!n||last===n||obs[0]===n)throw RangeError('分组样本没有有限的内部估计')
 let low=0,high=1
 const score=x=>{
  const p=poisson(x,k)
  return weight/x-(n-last)+last*p[k-1]/p[k]
 }
 while(score(high)>0)high*=2
 for(let j=0;j<46;j++){
  const mid=(low+high)/2
  if(score(mid)>0)low=mid
  else high=mid
 }
 return (low+high)/2
}
export function faultFit(data,k=4,known=null){
 const obs=group(data,k),lambda=known??estimate(obs)
 return {...fit(obs,poisson(lambda,k),known===null?1:0),lambda}
}
export function independence(rows){
 const m=rows.length,n=rows[0].length
 if(m<2||n<2||rows.some(r=>r.length!==n))throw RangeError('列联表至少需要两行两列')
 const R=rows.map(sum),C=rows[0].map((_,i)=>sum(rows.map(row=>row[i]))),N=sum(R)
 const expected=R.flatMap(r=>C.map(c=>r*c/N))
 const v=pearson(rows.flat(),expected,(m-1)*(n-1))
 return {...v,R,C,N,V:Math.sqrt(v.q/(N*Math.min(m-1,n-1)))}
}
function random(seed){
 return ()=>{
  seed=(1664525*seed+1013904223)>>>0
  return (seed+.5)/4294967296
 }
}
function sample(n,probs,u){
 const obs=probs.map(()=>0)
 for(let j=0;j<n;j++){
  let p=u(),i=0
  while(i<probs.length-1&&p>=probs[i])p-=probs[i++]
  obs[i]++
 }
 return obs
}
export const draw=(n,seed)=>sample(n,link,random(seed))
export function simulate(v,seed,reps=1000,refit=false){
 const n=sum(v.obs),probs=v.expected.map(x=>x/n),u=random(seed)
 const stats=[]
 let exceed=0
 for(let j=0;j<reps;j++){
  const obs=sample(n,probs,u)
  const E=refit?poisson(estimate(obs),obs.length-1).map(x=>x*n):v.expected
  const q=sum(obs.map((x,i)=>(x-E[i])**2/E[i]))
  stats.push(q)
  if(q+1e-10>=v.q)exceed++
 }
 return {stats,exceed,p:(exceed+1)/(reps+1)}
}
