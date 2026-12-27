// The input list consists of equally likely elementary outcomes.
// Group weights are counts of the original outcomes, not counts of labels.
function partition(outcomes,record){
 const groups=new Map()
 const labels=outcomes.map(outcome=>{
   const label=record(outcome)
   if(!groups.has(label))groups.set(label,[])
   groups.get(label).push(outcome)
   return label
 })
 return {outcomes,labels,groups}
}

export function itemSpace(failures,mode){
 if(!Number.isInteger(failures)||failures<0||failures>20)throw RangeError('不合格件数应在 0 至 20 之间')
 if(!['id','status'].includes(mode))throw RangeError('记录方式无效')
 return partition(Array.from({length:20},(_,i)=>i+1),id=>
   mode==='id'?String(id).padStart(2,'0'):id<=failures?'不合格':'合格')
}

export function pairSpace(replace,mode){
 const items=['A','B','C','D']
 const pairs=items.flatMap(a=>items.filter(b=>replace||a!==b).map(b=>a+b))
 const maps={
   ordered:pair=>'('+pair[0]+', '+pair[1]+')',
   unordered:pair=>[...pair].sort().join(''),
   count:pair=>String([...pair].filter(x=>x==='A'||x==='B').length)
 }
 if(!Object.hasOwn(maps,mode))throw RangeError('记录方式无效')
 return partition(pairs,maps[mode])
}

export function clockBin(t,step){
 if(!Number.isFinite(t)||t<0||t>=60||![1,5,10].includes(step))throw RangeError('时刻或分辨率无效')
 const left=Math.floor(t/step)*step
 return {left,right:left+step,size:60/step,p:step/60}
}
export function arrivals(seed,n=10000){
 if(!Number.isInteger(seed)||seed<1||seed>99999||!Number.isInteger(n)||n<1||n>10000)throw RangeError('种子或样本量无效')
 return Array.from({length:n},()=>{
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   return seed/4294967296*60
 })
}
