import {cdf,samples,stats} from './math.mjs'

export const N=10000
export const avg=a=>a.reduce((s,x)=>s+x,0)/a.length
export const se=(s,n)=>s/Math.sqrt(n)
export const yieldRate=(mu,s)=>cdf(30,mu,s)-cdf(-30,mu,s)
export function summarize(xs){
 const {mean,variance:v}=stats(xs),n=xs.length
 return {n,mean,q:v*(n-1),v}
}

// Each column is a fixed stream across trials. Increasing n preserves previous pieces.
const streams=new Map()
function column(j,machine,mode){
 const id=1000*machine+10*j+mode
 if(!streams.has(id)){
  const seed=530000+1000*machine+2*j
  const z=samples(seed,N)
  let xs=z
  if(mode===1)xs=z.map(x=>Math.sqrt(12)*(cdf(x)-.5))
  if(mode===2)xs=z.map(x=>-Math.log(Math.max(Number.MIN_VALUE,cdf(x)))-1)
  if(mode===3){
   const sign=samples(seed+1,N)
   xs=z.map((x,i)=>(sign[i]<0?-.9:.9)+Math.sqrt(.19)*x)
  }
  streams.set(id,Float64Array.from(xs))
 }
 return streams.get(id)
}

export function pieces(n,i,mode=0,machine=0,mu=0,s=10){
 return Array.from({length:n},(_,j)=>mu+s*column(j,machine,mode)[i])
}

const cache=new Map()
export function batches(n,mode=0,machine=0){
 const key=[n,mode,machine].join('/')
 if(cache.has(key))return cache.get(key)
 const cols=Array.from({length:n},(_,j)=>column(j,machine,mode))
 const rows=Array.from({length:N},(_,i)=>{
  let mean=0,q=0
  for(let j=0;j<n;j++){
   const x=cols[j][i],d=x-mean
   mean+=d/(j+1)
   q+=d*(x-mean)
  }
  const v=q/(n-1),z=mean*Math.sqrt(n)
  return {mean,v,q,z,t:z/Math.sqrt(v)}
 })
 if(cache.size>=6)cache.delete(cache.keys().next().value)
 cache.set(key,rows)
 return rows
}

export function pair(a,b,m,n,sa,sb){
 const va=a.v*sa**2,vb=b.v*sb**2,df=m+n-2
 const pool=((m-1)*va+(n-1)*vb)/df
 const diff=sa*a.mean-sb*b.mean
 const error=Math.sqrt(pool*(1/m+1/n))
 return {va,vb,pool,df,diff,error,t:diff/error,ratio:va/vb,f:(va/vb)/(sa/sb)**2}
}

export function correlation(rows){
 const mx=avg(rows.map(r=>r.mean)),my=avg(rows.map(r=>r.v))
 let xy=0,xx=0,yy=0
 for(const {mean,v} of rows){
  const x=mean-mx,y=v-my
  xy+=x*y
  xx+=x*x
  yy+=y*y
 }
 return xy/Math.sqrt(xx*yy)
}
