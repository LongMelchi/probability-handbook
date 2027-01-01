import {samples,stats,pdf,cdf} from './math.mjs'
import {tCDF,tPDF,chiPDF,chiCDF,fCDF,fPDF} from './surveying-math.mjs'
import {z,t,chi,F} from './interval-math.mjs'
import {testMean} from './testing-math.mjs'

// All quantiles use left cumulative probability. Keep numerator df first.
export function law(kind,m,n){
 switch(kind){
  case 0:return {name:'Z',density:x=>pdf(x),cdf:x=>cdf(x),upper:x=>cdf(-x),cut:z}
  case 1:return {name:'t('+m+')',density:x=>tPDF(x,m),cdf:x=>tCDF(x,m),upper:x=>tCDF(-x,m),cut:p=>t(m,p)}
  case 2:return {name:'χ²('+m+')',density:x=>chiPDF(x,m),cdf:x=>chiCDF(x,m),upper:x=>1-chiCDF(x,m),cut:p=>chi(m,p)}
  case 3:return {name:'F('+m+', '+n+')',density:x=>fPDF(x,m,n),cdf:x=>fCDF(x,m,n),upper:x=>x<=0?1:fCDF(1/x,n,m),cut:p=>F(m,n,p)}
  default:throw RangeError('未知分布')
 }
}
export function tails(d,x,alpha,left){
 if(!(alpha>0&&alpha<1&&left>=0&&left<=1))throw RangeError('检查两尾概率')
 const lo=left===0?null:d.cut(alpha*left)
 const hi=left===1?null:d.cut(1-alpha*(1-left))
 const p=Math.min(1,left?d.cdf(x)/left:1,left<1?d.upper(x)/(1-left):1)
 return {d,x,lo,hi,alpha,left,p,reject:p<=alpha}
}
function scaleTest(d,estimate,scale,reference,alpha,side){
 if(!(estimate>0&&reference>0))throw RangeError('方差和参考值须为正数')
 const a=tails(d,estimate*scale/reference,alpha,[1,.5,0][side])
 return {...a,estimate,ci:[a.hi==null?0:estimate*scale/a.hi,a.lo==null?null:estimate*scale/a.lo]}
}
export function varianceTest(s2,df,limit=1,alpha=.05,side=2){
 return scaleTest(law(2,df),s2,df,limit,alpha,side)
}
export function compare(a,b,m,n,ratio=1,alpha=.05,side=1){
 return scaleTest(law(3,m-1,n-1),a/b,1,ratio,alpha,side)
}
export function measure(xs,center=null){
 const {mean,variance}=stats(xs),n=xs.length
 const residual=(n-1)*variance,extra=n*(mean-(center??mean))**2
 const df=center==null?n-1:n
 return {mean,residual,extra,df,s2:(residual+extra)/df}
}
export function integration(xs,b,s,dt=.01){
 let sum=0
 return xs.map((x,i)=>({angle:sum+=dt*x,trend:(i+1)*dt*b,sd:Math.sqrt(i+1)*dt*s}))
}
// k is the ratio of standard deviations, not variances.
export function power(n,k,a=.05){
 const df=n-1
 return 1-chiCDF(chi(df,1-a)/k**2,df)
}
export function plan(k,a,target){
 if(k<=1||power(400,k,a)<target)return null
 let low=2,high=400
 while(low<high){
  const n=Math.floor((low+high)/2)
  if(power(n,k,a)>=target)high=n
  else low=n+1
 }
 return low
}
// Two-group ANOVA on absolute deviations from each group's own location.
export function levene(A,B,median=false){
 const dev=xs=>{
  const sorted=[...xs].sort((x,y)=>x-y),n=xs.length
  const center=median?(sorted[Math.floor(n/2)]+sorted[Math.floor((n-1)/2)])/2:stats(xs).mean
  return stats(xs.map(x=>Math.abs(x-center)))
 }
 const a=dev(A),b=dev(B),m=A.length,n=B.length,df=m+n-2
 const within=(m-1)*a.variance+(n-1)*b.variance
 const w=m*n/(m+n)*(a.mean-b.mean)**2*df/within
 return {w,p:fCDF(1/w,df,1)}
}
// Equal marginal variances. Each repetition starts a new stationary AR(1) record.
export function falseAlarms(n,rho,a,seed=7213,reps=1200){
 const z=samples(seed,n*reps),u=samples(seed+1,n*reps)
 const threshold=chi(n-1,1-a)/(n-1),counts=[0,0,0]
 for(let j=0;j<reps;j++){
  const xs=z.slice(j*n,(j+1)*n)
  const mixture=xs.map((x,i)=>x*(u[j*n+i]>1.64485362695?5:1)/Math.sqrt(2.2))
  const ar=[xs[0]]
  for(let i=1;i<n;i++)ar.push(rho*ar[i-1]+Math.sqrt(1-rho*rho)*xs[i])
  for(const [i,data] of [xs,mixture,ar].entries())if(stats(data).variance>threshold)counts[i]++
 }
 return counts.map(c=>c/reps)
}
export function challenge(seed,n=40){
 const state=(samples(seed+9017,1)[0]>0?1:0)+(samples(seed+21951,1)[0]>0?2:0)
 const b=(state&1) ? .45 : 0,s=(state&2) ? 1.5 : 1
 const xs=samples(seed,n,b,s),{mean,variance}=stats(xs)
 const offset=testMean(mean,0,Math.sqrt(variance/n),n-1,1,.025)
 const noise=varianceTest(variance,n-1,1,.025)
 return {state,b,s,xs,mean,variance,offset,noise,flags:Number(offset.reject)+2*Number(noise.reject)}
}
