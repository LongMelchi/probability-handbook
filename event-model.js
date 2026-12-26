// Four disjoint regions, one bit each: only A, both, only B, neither.
export const regionNames=['仅 A','A 与 B','仅 B','均不属于']
export const ops=[
 [3,'A','外观有缺陷'],[6,'B','尺寸超差'],[7,'A∪B','至少一项不合格'],
 [2,'A∩B','两项都不合格'],[1,'A−B','只有外观不合格'],[4,'B−A','只有尺寸不合格'],
 [12,'Aᶜ','外观合格'],[9,'Bᶜ','尺寸合格'],[5,'A△B','恰好一项不合格'],
 [8,'(A∪B)ᶜ','两项均合格'],[15,'Ω','必然事件'],[0,'∅','不可能事件']
]
export function products(k=2){
 if(!Number.isInteger(k)||k<0||k>5)throw new RangeError('交集件数须为 0 到 5 的整数')
 return Array.from({length:20},(_,i)=>{
   const id=i+1,A=id<=8,B=id>=9-k&&id<=13-k
   return {id,A,B,bit:A?(B?2:1):(B?4:8)}
 })
}
export function count(mask,k=2){
 return products(k).filter(x=>x.bit&mask).length
}
export function frequencies(seed,mask,n){
 const batch=products()
 let hits=0
 const points=[]
 for(let i=1;i<=n;i++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   const sample=batch[Math.floor(seed/4294967296*20)]
   if(sample.bit&mask)hits++
   points.push({id:sample.id,hits,f:hits/i})
 }
 return points
}
