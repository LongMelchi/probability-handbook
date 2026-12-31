import {cdf,samples,stats} from './math.mjs'
import {tCDF,chiCDF,fCDF,quantile,beta} from './surveying-math.mjs'
export const z=p=>quantile(cdf,p)
export const t=(df,p)=>quantile(x=>tCDF(x,df),p)
export const chi=(df,p)=>quantile(x=>chiCDF(x,df),p)
export const F=(m,n,p)=>quantile(x=>fCDF(x,m,n),p)
export const around=(center,d)=>[center-d,center+d]
export const contains=([l,u],x)=>l<=x&&x<=u
export function meanCI(x,s,n,level,known=false,predict=false){
 const p=(1+level)/2
 return around(x,(known?z(p):t(n-1,p))*s*Math.sqrt(1/n+Number(predict)))
}
export function varCI(s,n,level){
 const a=(1-level)/2,k=(n-1)*s*s
 return [k/chi(n-1,1-a),k/chi(n-1,a)]
}
export function ratioCI(r,m,n,level){
 const a=(1-level)/2
 return [r/F(m-1,n-1,1-a),r/F(m-1,n-1,a)]
}
export function diffCI(delta,a,b,m,n,level,method){
 const x=a*a/m,y=b*b/n,p=(1+level)/2
 const df=method==='welch'?(x+y)**2/(x*x/(m-1)+y*y/(n-1)):m+n-2
 const se=Math.sqrt(method==='pool'?((m-1)*a*a+(n-1)*b*b)/df*(1/m+1/n):x+y)
 const crit=method==='known'?z(p):t(df,p)
 return {df:method==='known'?null:df,se,crit,ci:around(delta,crit*se)}
}
export function plan(s,d,level){
 if(!(s>0&&d>0))throw RangeError('标准差与半宽须为正')
 const k=z((1+level)/2)*s,n=Math.ceil((k/d)**2)
 return {n,width:k/Math.sqrt(n),prev:n>1?k/Math.sqrt(n-1):null}
}
export const zeroUpper=(n,level)=>-Math.expm1(Math.log1p(-level)/n)
export function proportions(k,n,level){
 if(!Number.isInteger(k)||!Number.isInteger(n)||n<1||k<0||k>n)throw RangeError('需要 0 ≤ k ≤ n 的整数记录')
 const p=k/n,a=(1-level)/2,c=z(1-a),d=1+c*c/n
 const wald=around(p,c*Math.sqrt(p*(1-p)/n))
 const wilson=around((p+c*c/(2*n))/d,c*Math.sqrt(p*(1-p)/n+c*c/(4*n*n))/d)
 if(!k)wilson[0]=0
 if(k===n)wilson[1]=1
 const exact=[k?quantile(x=>beta(x,k,n-k+1),a):0,k===n?1:quantile(x=>beta(x,k+1,n-k),1-a)]
 return {wald,wilson,exact}
}

// Cache the sufficient statistics of paired normal experiments across methods.
let batch
export function coverage(n,level,count,mode,seed){
 if(!batch||batch.n!==n||batch.seed!==seed){
  const xs=samples(seed,10000*n),rows=[]
  for(let j=0;j<10000;j++)rows.push(stats(xs.slice(j*n,(j+1)*n)))
  batch={n,seed,rows}
 }
 const cut=mode==='t'?t(n-1,(1+level)/2):z((1+level)/2)
 const rows=batch.rows.slice(0,count).map(({mean,variance})=>around(mean,cut*(mode==='z'?1:Math.sqrt(variance))/Math.sqrt(n)))
 const hits=rows.filter(ci=>contains(ci,0)).length
 return {last:rows.slice(-24),hits,rate:hits/count}
}
export const times=[12,13,13,14,14,14,15,15,16,17,20,44]
export function bootstrap(xs,level,count=2000,seed=6409){
 const u=samples(seed,count*xs.length).map(x=>Math.min(xs.length-1,Math.floor(cdf(x)*xs.length)))
 const means=Array.from({length:count},(_,j)=>stats(u.slice(j*xs.length,(j+1)*xs.length).map(i=>xs[i])).mean).sort((a,b)=>a-b)
 const at=p=>{
  const i=(count-1)*p,l=Math.floor(i)
  return means[l]+(i-l)*(means[Math.ceil(i)]-means[l])
 }
 return {means,ci:[at((1-level)/2),at((1+level)/2)]}
}
