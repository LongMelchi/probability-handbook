import {samples,cdf} from './math.mjs'

export const sum=a=>a.reduce((s,x)=>s+x,0)
const term=(k,p)=>k===0?0:k*Math.log(p)
export const binary=(k,n,p)=>term(k,p)+term(n-k,1-p)
export const rateLog=(k,t,r)=>term(k,r)-t*r
export const relative=(log,best)=>Math.exp(Math.min(0,log-best))
export const lives=[4,6,8,12,20] // hundreds of hours
export function life(xs=lives,cut=Infinity){
 const t=sum(xs.map(x=>Math.min(cut,x))),k=xs.filter(x=>x<=cut).length
 return {k,t,r:k/t}
}
export function scan(xs){
 const peak=Math.max(...xs),mom=2*sum(xs)/xs.length
 return {peak,mom,ratio:t=>t<peak?0:(peak/t)**xs.length}
}
export function fit(x,y){
 const gain=sum(x.map((v,i)=>v*y[i]))/sum(x.map(v=>v*v))
 const loss=g=>sum(y.map((v,i)=>(v-g*x[i])**2))
 const variance=loss(gain)/y.length
 const log=(g,v)=>-(y.length*Math.log(v)+loss(g)/v)/2
 return {gain,variance,loss,log}
}

export function varianceStudy(n,count=1000){
 const z=samples(625,n*count)
 const ss=Array.from({length:count},(_,i)=>{
  const batch=z.slice(i*n,(i+1)*n),mean=sum(batch)/n
  return sum(batch.map(x=>(x-mean)**2))
 })
 return [n,n-1].map(d=>{
  const xs=ss.map(s=>s/d),m=sum(xs)/count
  const variance=sum(xs.map(x=>(x-m)**2))/count
  return {xs,bias:m-1,variance,mse:variance+(m-1)**2}
 })
}

// Invert the Poisson CDF using common uniforms for the exposure comparison.
export function photons(mu,seed){
 const edges=[Math.exp(-mu)]
 let p=edges[0]
 for(let k=1;k<100&&edges.at(-1)<1;k++){
  p*=mu/k
  edges.push(edges.at(-1)+p)
 }
 return samples(seed,256).map(x=>{
  const u=cdf(x),i=edges.findIndex(e=>u<=e)
  return i<0?edges.length:i
 })
}
