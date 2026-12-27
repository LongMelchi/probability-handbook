// Each point in a given mode has equal probability. Replacement requires ordered draws.
export const modes=['无序 · 不放回','有序 · 不放回','有序 · 有放回']
export const targets=['至少一件不合格','恰好一件不合格','两件都不合格','两件都合格']
export function pairSpace(mode=0,target=0){
 if(!modes[mode]||!targets[target])throw new RangeError('无效的抽样方式或事件')
 const outcomes=[]
 for(let a=1;a<=10;a++)for(let b=1;b<=10;b++){
   if((mode===0&&a>=b)||(mode===1&&a===b))continue
   const bad=Number(a<=3)+Number(b<=3)
   outcomes.push({a,b,bad,hit:[bad>0,bad===1,bad===2,bad===0][target]})
 }
 const hits=outcomes.filter(p=>p.hit).length
 return {outcomes,hits,total:outcomes.length,prob:hits/outcomes.length}
}
export const duration=60
export function bandArea(d){
 if(!(d>=0&&d<=duration))throw new RangeError('容差须在 0 至 60 秒之间')
 return duration**2-(duration-d)**2
}
export const inBand=(x,y,d)=>Math.abs(x-y)<=d

// A fixed sequence lets us change the tolerance without changing the observations.
export function points(seed,n=10000){
 let s=seed>>>0
 function next(){
   s=(Math.imul(1664525,s)+1013904223)>>>0
   return duration*s/4294967296
 }
 return Array.from({length:n},()=>[next(),next()])
}
