import {cdf,pdf,samples,stats} from './math.mjs'
import {tCDF} from './surveying-math.mjs'
import {z,t,around,diffCI} from './interval-math.mjs'

// Compute the small tail directly, even far outside the plotted axis.
export function upper(x){
 if(x<0)return 1-upper(-x)
 if(x<4)return cdf(-x)
 let r=0
 for(let i=48;i>0;i--)r=i/(x+r)
 return pdf(x)/(x+r)
}
export function testMean(x,mu,se,df,side,alpha){
 if(!(se>0&&alpha>0&&alpha<.5&&[0,1,2].includes(side)))throw RangeError('检查标准误、备择方向与显著性水平')
 const value=(x-mu)/se,tail=q=>df==null?upper(q):tCDF(-q,df)
 const p=side===1?2*tail(Math.abs(value)):tail(side===0?-value:value)
 const prob=1-alpha/(side===1?2:1)
 const cut=df==null?z(prob):t(df,prob)
 return {x,mu,se,df,side,alpha,value,p,cut,reject:p<=alpha,ci:around(x,se*cut)}
}
export function twoGroups(d,a,b,m,n,method,alpha=.05,side=1,delta=0){
 const {se,df}=diffCI(d,a,b,m,n,1-alpha,method)
 return testMean(d,delta,se,df,side,alpha)
}
export function detector(A,s,n,h){
 const se=s/Math.sqrt(n)
 return {se,fa:upper(h/se),miss:upper((A-h)/se),power:upper((h-A)/se)}
}
export function powerPlan(d,s,alpha,goal,both=false){
 if(!(d>0&&s>0&&goal>alpha&&goal<1&&alpha>0&&alpha<.5))throw RangeError('功效目标或效应量无效')
 const cut=z(1-alpha/(both?2:1))
 const power=n=>{
  const shift=d*Math.sqrt(n)/s
  return upper(cut-shift)+(both?upper(cut+shift):0)
 }
 let lo=0,hi=Math.max(1,Math.ceil(((cut+z(goal))*s/d)**2))
 while(power(hi)<goal)hi*=2
 while(hi-lo>1){
  const mid=Math.floor((lo+hi)/2)
  if(power(mid)>=goal)hi=mid
  else lo=mid
 }
 return {n:hi,achieved:power(hi),prev:hi>1?power(lo):null}
}
export const family=(m,a)=>-Math.expm1(m*Math.log1p(-a))
let cache
export function looks(k,alpha,seed=7103){
 const B=5000
 if(!cache||cache.seed!==seed){
  // 20 fixed looks, each new block mean scaled to N(0,1).
  const zs=samples(seed,B*20)
  cache={seed,paths:Array.from({length:B},(_,i)=>{
   let s=0
   return zs.slice(i*20,i*20+20).map((x,j)=>Math.abs(s+=x)/Math.sqrt(j+1))
  })}
 }
 const c=z(1-alpha/2),adj=z(1-alpha/(2*k))
 let fixed=0,any=0,corrected=0
 for(const row of cache.paths){
  const max=Math.max(...row.slice(0,k))
  if(row[k-1]>=c)fixed++
  if(max>=c)any++
  if(max>=adj)corrected++
 }
 return {fixed:fixed/B,any:any/B,corrected:corrected/B}
}
export const original=[120,85,210,150,65]
export function pairs(shift=0,gain=0){
 const after=[116,80,204,146,59].map(x=>x-gain)
 const y=original.map((_,i)=>after[(i+shift)%after.length])
 const diff=original.map((x,i)=>x-y[i])
 const {mean,variance}=stats(diff),sx=stats(original),sy=stats(y)
 const r=(sx.variance+sy.variance-variance)/(2*Math.sqrt(sx.variance*sy.variance))
 return {y,diff,mean,sd:Math.sqrt(variance),r,independent:Math.sqrt((sx.variance+sy.variance)/5)}
}
export function tost(x,se,df,margin,alpha){
 const left=testMean(x,-margin,se,df,2,alpha),right=testMean(x,margin,se,df,0,alpha)
 return {ci:left.ci,lower:left.p,upper:right.p,equivalent:left.reject&&right.reject}
}
