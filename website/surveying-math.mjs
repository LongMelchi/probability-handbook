import {samples} from './math.mjs'

// Cache half-integer shapes. Welch intervals also require fractional degrees of freedom.
const logs=[0,.5*Math.log(Math.PI),0]
function lg(x){
 if(!Number.isInteger(2*x)){
  // Recurrence to x >= 12, then Stirling through x^-9.
  let offset=0
  while(x<12){offset-=Math.log(x);x++}
  const u=1/(x*x)
  return offset+(x-.5)*Math.log(x)-x+.5*Math.log(2*Math.PI)+
    (1/12+u*(-1/360+u*(1/1260+u*(-1/1680+u/1188))))/x
 }
 const i=2*x
 for(let j=logs.length;j<=i;j++)logs.push(logs[j-2]+Math.log((j-2)/2))
 return logs[i]
}
const lb=(a,b)=>lg(a)+lg(b)-lg(a+b)
const clamp=x=>Math.min(1,Math.max(0,x))

export function chiPDF(x,n){
 if(x<0)return 0
 if(!x)return n===1?Infinity:n===2? .5:0
 return Math.exp((n/2-1)*Math.log(x/2)-x/2-lg(n/2))/2
}
export function chiCDF(x,n){
 if(x<=0)return 0
 const t=x/2,a=n/2
 if(t>500)return 1 // controls limit df to 60
 let u=1,s=1
 for(let j=1;j<=1500;j++){
  u*=t/(a+j)
  s+=u
  if(u<1e-16*s)break
 }
 return clamp(s*Math.exp(a*Math.log(t)-t-lg(a+1)))
}

// Regularized incomplete beta, evaluating the shorter tail by continued fraction.
export function beta(x,a,b){
 if(x<=0||x>=1)return clamp(x)
 if(x>(a+1)/(a+b+2))return 1-betaCore(1-x,b,a)
 return betaCore(x,a,b)
}
function betaCore(x,a,b){
 const safe=v=>Math.abs(v)<1e-280?1e-280:v
 let c=1,d=1/safe(1-(a+b)*x/(a+1)),f=d
 for(let j=1;j<=250;j++){
  const k=a+2*j
  let change=1
  for(const term of [j*(b-j)*x/((k-1)*k),-(a+j)*(a+b+j)*x/(k*(k+1))]){
   d=1/safe(1+term*d)
   c=safe(1+term/c)
   change=c*d
   f*=change
  }
  if(Math.abs(change-1)<1e-14)break
 }
 return clamp(f*Math.exp(a*Math.log(x)+b*Math.log1p(-x)-lb(a,b))/a)
}
export const tPDF=(x,n)=>Math.exp(-lb(.5,n/2)-(n+1)/2*Math.log1p(x*x/n))/Math.sqrt(n)
export function tCDF(x,n){
 const p=beta(n/(n+x*x),n/2,.5)/2
 return x<0?p:1-p
}
export function fPDF(x,m,n){
 if(x<0)return 0
 if(!x)return m===1?Infinity:m===2?1:0
 return Math.exp(m/2*Math.log(m/n)+(m/2-1)*Math.log(x)-(m+n)/2*Math.log1p(m*x/n)-lb(m/2,n/2))
}
export const fCDF=(x,m,n)=>x<=0?0:beta(1/(1+n/(m*x)),m/2,n/2)
export function quantile(cdf,p){
 if(!(p>0&&p<1))throw new RangeError('分位概率必须在 0 与 1 之间')
 let lo=-1,hi=1
 while(cdf(lo)>p)lo*=2
 while(cdf(hi)<p)hi*=2
 for(let i=0;i<60;i++){
  const x=(lo+hi)/2
  if(cdf(x)<p)lo=x
  else hi=x
 }
 return hi
}
export const plane=(x,y)=>[x,y,-x-y]
export function rotate([x,y,z],az,el){
 const a=az*Math.PI/180,e=el*Math.PI/180
 const u=x*Math.cos(a)-y*Math.sin(a),v=x*Math.sin(a)+y*Math.cos(a)
 return [u,z*Math.cos(e)-v*Math.sin(e),v*Math.cos(e)+z*Math.sin(e)]
}

// One fixed set of independent columns for live comparisons.
const N=5000
const columns=[]
const column=i=>columns[i]??=samples(4100+i,N)
const cached=new Map()
export function draws(m,n){
 const key=m+'-'+n
 if(cached.has(key))return cached.get(key)
 const rows=Array.from({length:N},(_,i)=>{
  const z=column(0)[i]
  let u=0,v=0,badSum=z*z
  for(let j=1;j<=m;j++)u+=column(j)[i]**2
  for(let j=1;j<=n;j++){
   v+=column(j+30)[i]**2
   if(j<n)badSum+=column(j+30)[i]**2
  }
  return {z,u,v,t:z/Math.sqrt(v/n),f:(u/m)/(v/n),bad:z/Math.sqrt(badSum/n)}
 })
 if(cached.size>=5)cached.delete(cached.keys().next().value)
 cached.set(key,rows)
 return rows
}
export function errors(mode,count=420){
 return Array.from({length:count},(_,i)=>{
  const x0=column(0)[i],y0=column(1)[i],z=column(2)[i]
  const x=mode===3?x0+1:x0
  const y=mode===1?2*y0:mode===2? .8*x0+.6*y0:y0
  const fixed=(mode===3?x-1:x)**2+(mode===1?y/2:mode===2?(y-.8*x)/.6:y)**2
  return {x,y,z,x0,y0,fixed}
 })
}
