function z(x,m,s){
  if(!(s>0))throw new RangeError('标准差必须为正数')
  return (x-m)/s
}
export function pdf(x,m=0,s=1){
  return Math.exp(-.5*z(x,m,s)**2)/(s*Math.sqrt(2*Math.PI))
}
export function cdf(x,m=0,s=1){
  const t=z(x,m,s)
  if(Math.abs(t)>=8.3)return t>0?1:0
  // Φ(t) = 1/2 + φ(t) (t + t³/3 + t⁵/15 + …)
  let v=t,sum=t
  for(let k=3;k<400;k+=2){
    v*=t*t/k
    if(sum+v===sum)break
    sum+=v
  }
  return Math.max(0,Math.min(1,.5+pdf(t)*sum))
}
export function prob(a,b,m=0,s=1){
  if(a>b)throw new RangeError('左端点不能大于右端点')
  return Math.max(0,cdf(b,m,s)-cdf(a,m,s))
}
// 固定种子的 Mulberry32 和 Box–Muller 变换。追加采样时旧序列不变。
export function samples(seed,n,m=0,s=1){
  if(!Number.isInteger(n)||n<1)throw new RangeError('样本数须为正整数')
  function uniform(){
    let t=seed=(seed+0x6d2b79f5)|0
    t=Math.imul(t^(t>>>15),t|1)
    t^=t+Math.imul(t^(t>>>7),t|61)
    return ((t^(t>>>14))>>>0)/4294967296
  }
  return Array.from({length:n},()=>m+s*Math.sqrt(-2*Math.log(1-uniform()))*Math.cos(2*Math.PI*uniform()))
}
export function stats(data){
  let mean=0,S=0,n=0
  for(const x of data){
    const d=x-mean
    mean+=d/++n
    S+=d*(x-mean)
  }
  return {mean,variance:n===1?null:S/(n-1)}
}
export function bins(data,h){
  const counts=new Map()
  for(const x of data){
    const i=Math.floor(x/h)
    counts.set(i,(counts.get(i)||0)+1)
  }
  return [...counts].map(([i,count])=>({x:i*h,height:count/(data.length*h),count}))
}
