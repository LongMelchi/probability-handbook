import {samples,cdf,stats} from './math.mjs'

export const volts=[5.12,4.89,5.03,4.96,5.08]
export const sizes=[10,100,1000,10000]
const streams=new Map()
// Transform a separate normal stream to uniform phases. Prefixes are nested.
export function capture({a=0,b=0,s=0},n,seed=1){
 if(!Number.isInteger(n)||n<1||n>10000)throw new RangeError('样本数应在 1 到 10000 之间')
 if(!streams.has(seed)){
  const phases=samples(61000+2*seed,10000).map(x=>2*Math.PI*cdf(x))
  const noise=samples(61001+2*seed,10000)
  if(streams.size>=6)streams.delete(streams.keys().next().value)
  streams.set(seed,{phases,noise})
 }
 const {phases,noise}=streams.get(seed)
 const xs=Array.from({length:n},(_,i)=>b+a*Math.sin(phases[i])+s*noise[i])
 return {xs,phases:phases.slice(0,n)}
}

export function moments(xs){
 const n=xs.length
 if(!n)throw new RangeError('至少需要一个观测')
 const {mean:b}=stats(xs)
 let v=0,h=0,raw=0,peak=0
 for(const x of xs){
  const d=(x-b)**2
  raw+=x*x
  peak=Math.max(peak,Math.abs(x))
  v+=d
  h+=d*d
 }
 v/=n
 h/=n
 raw/=n
 return {n,b,v,h,raw,peak,rms:Math.sqrt(raw),a:Math.sqrt(2*v),s:Math.sqrt(v),k:h-3*v*v}
}

export function theoretical({a,b,s}){
 const v=a*a/2+s*s,k=-3*a**4/8
 return {b,raw:v+b*b,v,k,h:3*v*v+k}
}

// Solve only on A >= 0, sigma >= 0. Tolerate round-off at exact boundaries.
export function separate({v,h}){
 const k=h-3*v*v,eps=64*Number.EPSILON*Math.max(h,v*v)
 if(k>eps)return {ok:false,reason:'四阶累积量为正，振幅的四次方将为负。'}
 const power=Math.sqrt(Math.max(0,-2*k/3))
 if(power-v>64*Number.EPSILON*v)return {ok:false,reason:'估计的信号功率超过总方差，噪声方差将为负。'}
 return {ok:true,a:Math.sqrt(2*power),s:Math.sqrt(Math.max(0,v-power))}
}

export function system(kind,id){
 const [x,y,z]=samples(85000+id,3).map(v=>cdf(v))
 const a=Math.round(10+30*x)/10,b=Math.round(-15+30*y)/10
 if(kind==='dc')return {b:Math.round(20+50*y)/10,a:0,s:.15}
 if(kind==='sine')return {a,b:0,s:0}
 return {a,b,s:kind==='pair'?0:Math.round(4+10*z)/10}
}

export function repeated(n,count=1000){
 const z=samples(78009,n*count)
 return Array.from({length:count},(_,i)=>{
  const {mean,variance}=stats(z.slice(i*n,(i+1)*n))
  return {mean,variance}
 })
}
