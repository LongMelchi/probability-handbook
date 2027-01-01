import {stats} from './math.mjs'
import {z} from './interval-math.mjs'
import {upper,testMean} from './testing-math.mjs'

export const spread=p=>p*(1-p)
export const twoSided=(left,right)=>Math.min(1,2*Math.min(left,right))
const tail=(side,l,r)=>side===1?twoSided(l,r):side===0?l:r
function random(seed){
 // Reproducible uniform draws strictly between 0 and 1.
 return ()=>{
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return (seed+.5)/4294967296
 }
}
function gaussian(u){
 return Math.sqrt(-2*Math.log(u()))*Math.cos(2*Math.PI*u())
}
// All five reference models have mean 20 ms. Normal is an idealized baseline.
function delay(u,kind){
 switch(kind){
  case 0:return 20+3*gaussian(u)
  case 1:return 10+20*u()
  case 2:return 10-10*Math.log(u())
  case 3:return 10+10*Math.exp(1.3*gaussian(u)-1.3**2/2)
  case 4:return 17+4*u()+(u()<.01?100:0)
  default:throw RangeError('请选择时延模型')
 }
}
export function delayStudy(n,kind,seed=7301,reps=1000){
 const u=random(seed),means=[],scores=[],raw=[],cut=z(.95)
 let alarms=0
 for(let i=0;i<reps;i++){
  let mean=0,ss=0
  for(let j=1;j<=n;j++){
   const x=delay(u,kind),d=x-mean
   if(raw.length<1500)raw.push(x)
   mean+=d/j
   ss+=d*(x-mean)
  }
  const score=(mean-20)/Math.sqrt(ss/(n*(n-1)))
  means.push(mean);scores.push(score)
  if(score>=cut)alarms++
 }
 return {means,scores,raw,alarms,rate:alarms/reps,sd:Math.sqrt(stats(means).variance)}
}
export const delayTest=(mean,s,n,side=2,alpha=.05)=>testMean(mean,20,s/Math.sqrt(n),null,side,alpha)

// Evaluate inclusive tails on the count scale. Sum the smaller tail directly.
// Only small counts are needed, even when n reaches one million.
export function countLaw(n,p,k,poisson=false){
 if(!(Number.isInteger(n)&&Number.isInteger(k)&&n>0&&k>=0&&k<=n&&p>0&&p<1))throw RangeError('检查计数与基准比例')
 const mean=n*p,ratio=j=>poisson?mean/(j+1):(n-j)*p/((j+1)*(1-p))
 let log=poisson?-mean:n*Math.log1p(-p)
 for(let j=0;j<k;j++)log+=Math.log(ratio(j))
 const mass=Math.exp(log)
 let term=mass,sum=mass
 if(k>mean){
  for(let j=k;poisson||j<n;j++){
   term*=ratio(j);sum+=term
   if(term<=sum*1e-16)break
  }
  return {mass,right:Math.min(1,sum),left:Math.min(1,1-sum+mass)}
 }
 for(let j=k-1;j>=0;j--){
  term/=ratio(j);sum+=term
  if(term<=sum*1e-16)break
 }
 return {mass,left:Math.min(1,sum),right:Math.min(1,1-sum+mass)}
}
export function oneRate(n,k,p,side=2,alpha=.05){
 const exact=countLaw(n,p,k),poisson=countLaw(n,p,k,true)
 const sd=Math.sqrt(n*spread(p)),score=testMean(k/n,p,sd/n,null,side,alpha)
 return {...score,expected:n*p,adequate:Math.min(n*p,n*(1-p))>=10,
  exact:tail(side,exact.left,exact.right),poisson:tail(side,poisson.left,poisson.right),
  corrected:tail(side,k===n?1:upper((n*p-k-.5)/sd),k===0?1:upper((k-.5-n*p)/sd))}
}
export function independent(m,x,n,y,side=2,alpha=.05){
 if(![m,n,x,y].every(Number.isInteger)||m<1||n<1||x<0||x>m||y<0||y>n)throw RangeError('检查两组总数与丢包数')
 const a=x/m,b=y/n,pooled=(x+y)/(m+n),diff=a-b
 const se=Math.sqrt(spread(pooled)*(1/m+1/n))
 const free=Math.sqrt(spread(a)/m+spread(b)/n),half=z(1-alpha/2)*free
 const adequate=Math.min(m,n)*Math.min(pooled,1-pooled)>=10
 const score=se?testMean(diff,0,se,null,side,alpha):null
 return {a,b,pooled,diff,se,free,score,adequate,interval:[diff-half,diff+half]}
}
export function paired(x,y,both){
 if(both<0||both>Math.min(x,y))throw RangeError('共同丢失数越界')
 const a=x-both,b=y-both
 const p=a+b?Math.min(1,2*countLaw(a+b,.5,Math.min(a,b)).left):1
 return {a,b,p}
}
// Balanced independent samples, one-sided improvement in loss rate.
export function design(a,b,alpha=.05,goal=.9){
 if(!(a>b&&b>0&&a<1&&alpha>0&&alpha<.5&&goal>.5&&goal<1))throw RangeError('检查目标与两组丢包率')
 const diff=a-b,v0=Math.sqrt(2*spread((a+b)/2)),v1=Math.sqrt(spread(a)+spread(b))
 const threshold=z(1-alpha)*v0
 const power=n=>upper((threshold-Math.sqrt(n)*diff)/v1)
 return {power,n:Math.ceil(((threshold+z(goal)*v1)/diff)**2)}
}
// Draw an exact binomial count by inverse CDF on a recurrence-built support.
// The relative weights start at the mode, so P(X=0) need not be representable.
function sampler(n,p,u){
 const mode=Math.floor((n+1)*p),r=p/(1-p)
 const left=[],right=[]
 for(let j=mode,w=1;j>0&&w>1e-17;j--)left.push(w*=j/((n-j+1)*r))
 for(let j=mode,w=1;j<n&&w>1e-17;j++)right.push(w*=(n-j)*r/(j+1))
 const weights=[...left.reverse(),1,...right]
 let sum=0
 const cdf=weights.map(x=>sum+=x)
 return ()=>{
  const target=u()*sum
  let l=0,h=cdf.length-1
  while(l<h){
   const j=(l+h)>>1
   if(cdf[j]<target)l=j+1
   else h=j
  }
  return mode-left.length+l
 }
}
export function trial(n,a,b,alpha,seed=7343,reps=2000){
 const u=random(seed),A=sampler(n,a,u),B=sampler(n,b,u),cut=z(1-alpha)
 let hits=0
 for(let j=0;j<reps;j++){
  const x=A(),y=B(),den=Math.sqrt(2*n*spread((x+y)/(2*n)))
  if(den>0&&x-y>=cut*den)hits++
 }
 return {hits,rate:hits/reps}
}
export function burst(groups,lost,width){
 const naive=oneRate(groups*width,lost*width,.01)
 const actual=oneRate(groups,lost,.01)
 return {naive,actual,ratio:Math.sqrt(width)}
}
