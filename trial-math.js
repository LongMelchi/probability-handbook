export const ids=Array.from({length:20},(_,i)=>i+1)
export const first=7
export const remaining=ids.filter(id=>id!==first)
export const pool=replace=>replace?ids:remaining
export const record=id=>id<=5?'不合格':'合格'

// Each round starts afresh with the same first draw. Using the same uniform
// number for the two rules makes the comparison reproducible across views.
export function rounds(seed,size=10000){
  if(!Number.isInteger(seed)||seed<1||seed>99999)throw RangeError('种子应为 1 至 99999 之间的整数')
  if(!Number.isInteger(size)||size<1||size>10000)throw RangeError('轮数应为 1 至 10000 之间的整数')
  let hits=0,withoutHits=0
  return Array.from({length:size},(_,i)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const u=seed/4294967296
    const withReturn=ids[Math.floor(u*ids.length)]
    const withoutReturn=remaining[Math.floor(u*remaining.length)]
    if(withReturn===first)hits++
    if(withoutReturn===first)withoutHits++
    return {withReturn,withoutReturn,hits,withoutHits,rate:hits/(i+1)}
  })
}
