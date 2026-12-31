import {samples,cdf} from './math.mjs'

const sum=xs=>xs.reduce((s,v)=>s+v,0)
export function score(bias,variance){
 const mse=variance+bias*bias
 return {bias,variance,mse,rmse:Math.sqrt(mse)}
}
export function empirical(xs,target){
 const m=sum(xs)/xs.length
 return score(m-target,sum(xs.map(x=>(x-m)**2))/xs.length)
}
export function period(n,t=20){
 const b=-t/(n+1),v=t*t*n/((n+1)**2*(n+2))
 return [score(b,v),score(0,t*t/(n*(n+2))),score(0,t*t/(3*n)),score(0,t*t/3)]
}
export function fusion(a,b,w,rho=0){
 const cov=a*b*rho
 const variance=x=>x*x*a*a+(1-x)**2*b*b+2*x*(1-x)*cov
 const best=(b*b-cov)/(a*a+b*b-2*cov)
 return {best,min:variance(best),equal:variance(.5),v:variance(w)}
}
export const miss=(n,e,t=20)=>(1-e/t)**n
export function shrink(a,v,c){
 return score((c-1)*a,c*c*v)
}
export function noise(n,d,v=1){
 return score(((n-1)/d-1)*v,2*(n-1)*v*v/(d*d))
}
// Pilots alternate between amplitudes a and 2a. The fitted gain is one.
export function pilot(n,a,v){
 const energy=a*a*(n+3*Math.floor(n/2))
 const info=energy/v
 return {energy,info,limit:1/info,snr:10*Math.log10(info/n),
   plain:v*(n-.75*Math.floor(n/2))/(n*n*a*a)}
}

// A row is one independent batch. All estimators use the same row.
// Generate in blocks so playback never regenerates the first observations.
let cache
export function draws(kind,n,seed,count){
 if(!cache||cache.kind!==kind||cache.seed!==seed||cache.n!==n)
   cache={kind,n,seed,rows:[]}
 const rows=cache.rows
 while(rows.length<count){
  const size=kind==='mic'?2:n
  const zs=samples(seed+rows.length*1009,size*100)
  for(let j=0;j<100;j++){
   const z=zs.slice(j*size,(j+1)*size)
   if(kind==='scan'){
    const u=z.map(x=>20*cdf(x)),m=Math.max(...u)
    rows.push([m,m*(n+1)/n,2*sum(u)/n,2*u[0]])
   }else if(kind==='dark'){
    const m=sum(z)/n
    rows.push(sum(z.map(x=>(x-m)**2)))
   }else if(kind==='pilot'){
    rows.push([sum(z.map((x,i)=>x*(1+i%2))),sum(z.map((x,i)=>x/(1+i%2)))])
   }else if(kind==='mic')rows.push(z)
   else rows.push(sum(z)/n)
  }
 }
 return rows.slice(0,count)
}

export function compare(kind,q){
 const {n,seed,count}=q,rows=draws(kind,n,seed,count)
 const make=(target,names,theory,values)=>({target,names,theory,values,stats:values.map(x=>empirical(x,target))})
 switch(kind){
  case 'scan':{
   const order=q.mode===0?[0,1,2]:[0,3],all=period(n)
   return make(20,order.map(i=>['最大值','修正','两倍均值','两倍首项'][i]),order.map(i=>all[i]),order.map(i=>rows.map(x=>x[i])))
  }
  case 'mic':{
   const {best,equal,min}=fusion(1,q.b,.5)
   return make(10,['等权','最优权'],[score(0,equal),score(0,min)],[.5,best].map(w=>rows.map(([x,y])=>10+w*x+(1-w)*q.b*y)))
  }
  case 'weak':{
   const cs=[1,q.c/100]
   return make(q.a,['原始','收缩'],cs.map(c=>shrink(q.a,16/n,c)),cs.map(c=>rows.map(x=>c*(q.a+4*x))))
  }
  case 'dark':{
   const ds=[n-1,n,n+1]
   return make(1,['n−1','n','n+1'],ds.map(d=>noise(n,d)),ds.map(d=>rows.map(x=>x/d)))
  }
  case 'pilot':{
   const {energy,limit,plain}=pilot(n,1,q.v)
   return make(1,['匹配','逐点平均'],[score(0,limit),score(0,plain)],[
    rows.map(([x])=>1+Math.sqrt(q.v)*x/energy),rows.map(([,y])=>1+Math.sqrt(q.v)*y/n)])
  }
  default:throw Error('未知实验')
 }
}
