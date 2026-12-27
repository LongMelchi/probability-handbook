import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pdf,cdf,prob,samples,stats,bins} from '../math.mjs'
import {catalog,topics,readingLinks,files,trialLabs,spaceLabs,subsetLabs,relationLabs,operationLabs,lawsLabs,frequencyLabs,axiomsLabs,propertiesLabs,inclusionLabs,continuityLabs,qualityLabs,countingLabs,arrangeLabs,classicalLabs,labs,eventLabs,modelLabs} from '../catalog.mjs'
import {relationParts} from '../relation.mjs'
import {operationParts} from '../operation.mjs'
import {lawsParts} from '../laws.mjs'
import {frequencyParts} from '../frequency.mjs'
import {axiomsParts} from '../axioms.mjs'
import {propertiesParts} from '../properties.mjs'
import {inclusionParts} from '../inclusion.mjs'
import {continuityParts} from '../continuity.mjs'
import {qualityParts} from '../quality.mjs'
import {countingParts} from '../counting.mjs'
import {arrangeParts} from '../arrange.mjs'
import {classicalParts} from '../classical.mjs'
import {selections,pairModel} from '../selection-lab.mjs'
test('有序记录、无序分组及重复元素',()=>{
 const fact=n=>n?n*fact(n-1):1
 for(let n=4;n<=8;n++)for(let r=0;r<=4;r++){
   const groups=selections(n,r)
   const paths=groups.flatMap(g=>g.paths)
   assert.equal(new Set(paths).size,fact(n)/fact(n-r))
   assert.equal(groups.length,fact(n)/fact(n-r)/fact(r))
   assert.ok(groups.every(g=>g.paths.length===fact(r)&&g.paths.every(id=>[...id].sort().join('')===g.key)))
 }
 assert.deepEqual(selections(3,2,true).map(g=>g.paths.length),[1,2,2,1,2,1])
})
test('古典概型、缺陷分组和加权首抽',()=>{
 for(let d=0;d<=4;d++)for(let w=1;w<=5;w++){
   const pairs=pairModel(d,w)
   assert.equal(pairs.filter(g=>g.defects===1).length,d*(4-d))
   assert.ok(Math.abs(pairs.reduce((s,g)=>s+g.p,0)-1)<1e-12)
   const p=pairs.filter(g=>g.key.includes('A')).reduce((s,g)=>s+g.p,0)
   assert.ok(Math.abs(p-(w+1)/(w+3))<1e-12)
   assert.equal(new Set(pairs.map(g=>g.p)).size,w===1?1:2)
 }
})
import {configurations,audit} from '../event-series.mjs'
test('兼容配对按行和按列得到相同方案',()=>{
 for(let mask=0;mask<4096;mask++){
   const rows=[mask&15,(mask>>4)&15,mask>>8]
   const ids=configurations(rows).flat()
   const byColumn=[]
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){
     if(mask&(1<<(4*i+j)))byColumn.push('ABC'[i]+(j+1))
   }
   assert.deepEqual(ids,byColumn.sort())
 }
})
test('分组总数、重计和漏计',()=>{
 const example=audit(7,50)
 assert.deepEqual(example.duplicate,['A2'])
 assert.deepEqual(example.missing,['B2'])
 let exact=0,balanced=0
 for(let x=0;x<64;x++)for(let y=0;y<64;y++){
   const {first,second,duplicate,missing}=audit(x,y)
   if(first.length+second.length===6)balanced++
   if(!duplicate.length&&!missing.length)exact++
 }
 assert.deepEqual([balanced,exact],[924,64])
})
import {weight,partition,triple,limitValue} from '../event-series.mjs'
test('带权空间的补集、差集及单调性',()=>{
 for(let a=0;a<16;a++){
   assert.equal(weight(a)+weight(15^a),100)
   for(let b=0;b<16;b++){
     assert.equal(weight(a&~b),weight(a)-weight(a&b))
     if(!(a&~b))assert.ok(weight(a)<=weight(b))
   }
 }
})
test('由四区非负性检验交集界与并集界',()=>{
 for(let a=0;a<=20;a++)for(let b=0;b<=20;b++)for(let k=0;k<=20;k++){
   const {valid,cells,union}=partition(a,b,k)
   assert.equal(valid,cells.every(x=>x>=0))
   if(valid){
     assert.equal(cells.reduce((x,y)=>x+y),20)
     assert.equal(cells[0]+cells[1],a)
     assert.equal(cells[2]+cells[1],b)
     assert.ok(union>=Math.max(a,b)&&union<=Math.min(20,a+b))
   }
 }
})
test('三项容斥与三重交集修正',()=>{
 for(let k=0;k<=7;k++){
   const r=triple(k)
   assert.equal(r.union,20-r.cells[0])
   assert.equal(r.sum-r.deduct,13)
 }
 assert.deepEqual(triple(3).singles,[10,9,9])
 assert.deepEqual(triple(3).pairs,[5,5,5])
})
test('递增、递减与交替事件列',()=>{
 for(let n=1;n<=12;n++){
   assert.equal(1-limitValue(0,n),2**(-n))
   assert.ok(limitValue(1,n)>limitValue(1,n+1))
   assert.equal(limitValue(2,n),n%2===1?0.25:0.75)
   assert.equal(limitValue(3,n),0.5)
 }
})
test('台账可行范围与两个 45%',()=>{
 const possible=[]
 for(let u=0;u<=20;u++)if(partition(8,5,13-u).valid)possible.push(u)
 assert.deepEqual(possible,[8,9,10,11,12,13])
 assert.deepEqual(partition(8,5,2).cells,[6,2,3,9])
 for(let k=0;k<=5;k++)assert.equal(count(5,k)===count(8,k),k===2)
})
import {stream,cumulative,batches,allocation,membership,geometric} from '../foundation-lab.mjs'
test('频率路径、两种边界、跨批次波动与工况变化',()=>{
 const xs=stream(42,200000)
 assert.deepEqual(xs.slice(0,20),stream(42,20))
 for(const p of [0,1])assert.ok(cumulative(xs.slice(0,50),p).every(v=>v===p))
 const f=cumulative(xs.slice(0,2000),.3)
 assert.deepEqual([f[19],f[20],f[1999]],[7/20,7/21,579/2000])
 assert.equal(cumulative(xs.slice(0,1000),.2,500).at(-1),.488)
 for(const [n,m] of [[10,60],[100,5],[1000,0]]){
   const {bins,misses}=batches(xs,n,.3)
   assert.equal(bins.reduce((a,b)=>a+b),200)
   assert.equal(misses,m)
 }
})
test('非负性、规范性、重计与几何尾部',()=>{
 assert.deepEqual(allocation([-10,30,40,40]),{total:100,negative:true})
 assert.equal(allocation([20,20,30,40]).total,110)
 assert.deepEqual(membership([3,6,12]),{times:[1,2,2,1],total:150,union:100})
 for(let i=0;i<4096;i++){
   const [a,b,c]=[i&15,i>>4&15,i>>8]
   const {union,total}=membership([a,b,c])
   assert.equal(total===union,!(a&b||a&c||b&c))
   assert.ok(union<=100&&union<=total)
 }
 for(let n=1;n<=12;n++){
   const {sum,tail}=geometric(n)
   assert.equal(sum+tail,1)
   assert.equal(tail,geometric(n+1).tail*2)
 }
})
import {laws} from '../laws-lab.mjs'
test('逐点验证运算律和错误选项的反例',()=>{
 for(const group of laws)for(const [,left,right,wrong] of group){
   const rows=Array.from({length:8},(_,i)=>[i>>2,i>>1&1,i&1])
   for(const row of rows)assert.equal(!!left[1](...row),!!right[1](...row))
   if(wrong)assert.ok(rows.some(r=>!!left[1](...r)!==!!wrong[1](...r)))
 }
})
import {count} from '../event-model.mjs'

test('事件运算的四区划分与计数',()=>{
  for(let k=0;k<=5;k++){
    assert.deepEqual([7,5,8,13].map(m=>count(m,k)),[13-k,13-2*k,7+k,20-k])
    for(let m=0;m<16;m++)assert.equal(count(m,k)+count(15^m,k),20)
  }
})
import {regions,relationFlags,coverage} from '../relation-lab.mjs'
import {subsetParts} from '../subset.mjs'
import {describeEvent} from '../subset-lab.mjs'
import {spaceParts} from '../space.mjs'
import {itemSpace,pairSpace,clockBin,arrivals} from '../space-math.mjs'
import {trialParts} from '../trial.mjs'
import {rounds,pool,record} from '../trial-math.mjs'
import {lessonPage,modules,normalParts} from '../lesson.mjs'
import {eventParts} from '../events.mjs'
import {modelParts} from '../models.mjs'
import {outlineJSON,parsePoints} from '../outline.mjs'
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} ≠ ${b}`)
test('密度与区间',()=>{
  near(pdf(0),.39894228); near(cdf(0),.5); near(cdf(-1),.15865525)
  near(prob(0,0),0);near(prob(24.5,25.5,25,.5),.68268949)
  near(1-prob(-.5,.5,0,.5),.31731051)
  ;[.68268949,.95449974,.9973002].forEach((p,i)=>near(prob(-1-i,1+i),p))
  assert.throws(()=>cdf(0,0,0))
})
test('样本、单步复现与面积',()=>{
  const x=samples(2026,10000)
  assert.deepEqual(samples(2026,10),x.slice(0,10))
  assert.notDeepEqual(x,samples(2027,10000))
  near(stats(x).mean,0,.035); near(stats(x).variance,1,.05)
  assert.equal(stats([2]).variance,null)
  for(const h of [.1,.25,.4,1])near(bins(x,h).reduce((s,b)=>s+b.height*h,0),1)
})
test('目录、检索和扩充',()=>{
  const src=readFileSync(new URL('../../概率统计知识目录.md',import.meta.url),'utf8')
  const temp={section:'1.3',title:'试验条目',url:'#test',files:[files[2],files[0]]}
  const c=catalog(src,[...topics,temp])
  assert.equal(c.chapters.length,8);assert.equal(c.chapters.flatMap(x=>x.parts).length,28)
  assert.deepEqual(c.chapters[0].parts[2].topics[0].files,temp.files)
  assert.deepEqual(readingLinks(c.chapters[0].parts[2].topics[0]).map(x=>x.url),['#doc/3','#doc/1'])
  assert.equal(c.search('几何概型')[0].url,'#models')
  const section12=c.chapters[0].parts[1].topics
  assert.equal(readingLinks(section12.find(t=>t.url==='#models'))[0].url,'#modeldoc/1')
  assert.equal(readingLinks(section12.find(t=>t.url==='#counting'))[0].url,'#countingdoc/1')
  assert.equal(c.search('互斥')[0].url,'#relation')
  assert.equal(readingLinks(c.chapters[0].parts[0].topics.find(t=>t.url==='#events'))[0].url,'#eventdoc/1')
  assert.equal(c.search('试验条目')[0].url,'#test')
  assert.ok(c.search('正态分布').some(x=>x.url==='#normal'))
})
test('完整目录、前置关系、课程和搜索入口',async()=>{
  const src=readFileSync(new URL('../../概率统计知识目录.md',import.meta.url),'utf8')
  const points=JSON.parse(await outlineJSON())
  const index=catalog(src,topics,points)
  assert.equal(index.byId.size,207)
  assert.deepEqual(['主线','原理','应用','拓展'].map(l=>points.filter(p=>p.level===l).length),[132,23,22,30])
  assert.deepEqual(['独立课','涉及','待建'].map(s=>points.filter(p=>p.status===s).length),[16,18,173])
  assert.equal(index.byId.get('1.1.4').course.url,'#relation')
  assert.equal(index.byId.get('1.1.3').course.url,'#subset')
  assert.equal(index.byId.get('1.1.2').course.url,'#space')
  assert.equal(index.search('样本空间')[0].url,'#space')
  assert.equal(index.byId.get('1.1.1').course.url,'#trial')
  assert.equal(index.search('随机试验')[0].url,'#trial')
  for(const p of index.byId.values()){
    assert.equal(index.search(p.id)[0].url,'#book/'+p.id)
    assert.equal(!!p.course,p.status!=='待建')
    if(p.level==='主线')assert.ok(p.pre.every(k=>index.byId.get(k).level==='主线'))
  }
  assert.equal(index.parts.find(p=>p.id==='2.2').points.length,13)
  assert.equal(index.byId.get('2.2.8').course.url,'#normal')
  assert.equal(index.byId.get('1.2.2').course.url,'#arrange')
  assert.equal(index.byId.get('1.2.3').course.url,'#classical')
  assert.equal(index.byId.get('1.2.4').course.url,'#models/4')
  const source=readFileSync(new URL('../../docs/概率论与数理统计完整知识点拆分目录.md',import.meta.url),'utf8')
  assert.throws(()=>parsePoints(source.replace('| 主线 | — |','| 主线 | [1.1.1](#k1-1-1) |')),/前置/)
})
test('随机试验的候选集合、观测映射和重复模拟',()=>{
  assert.equal(pool(true).length,20)
  assert.equal(pool(false).length,19)
  assert.equal(pool(true).filter(id=>id===7).length,1)
  assert.ok(!pool(false).includes(7))
  assert.equal(pool(true).filter(id=>record(id)==='不合格').length,5)
  near((19/20)**20,.3584859224)
  const data=rounds(2026)
  assert.deepEqual(data.slice(0,20),rounds(2026,20))
  assert.notDeepEqual(data.slice(0,20),rounds(84,20))
  let hits=0
  for(const [i,row] of data.entries()){
    assert.ok(pool(true).includes(row.withReturn))
    assert.ok(pool(false).includes(row.withoutReturn))
    if(row.withReturn===7)hits++
    assert.equal(row.hits,hits)
    assert.equal(row.withoutHits,0)
    near(row.rate,hits/(i+1))
  }
  near(data.at(-1).rate,.05,.01)
  assert.throws(()=>rounds(0));assert.throws(()=>rounds(1,10001))
})
test('样本空间的划分、对角线与计时边界',()=>{
  assert.equal(itemSpace(5,'id').groups.size,20)
  for(const k of [0,1,5,19,20]){
    const groups=itemSpace(k,'status').groups
    assert.equal(groups.size,k===0||k===20?1:2)
    assert.equal(groups.get('不合格')?.length||0,k)
    assert.equal(groups.get('合格')?.length||0,20-k)
  }
  for(const replace of [false,true]){
    const raw=pairSpace(replace,'ordered'),unordered=pairSpace(replace,'unordered')
    assert.equal(raw.groups.size,replace?16:12)
    assert.equal(unordered.groups.size,replace?10:6)
    assert.deepEqual(unordered.groups.get('AC'),['AC','CA'])
    assert.equal(unordered.groups.get('AA')?.length||0,replace?1:0)
    const grouped=pairSpace(replace,'count').groups
    assert.deepEqual(['0','1','2'].map(k=>grouped.get(k).length),replace?[4,8,4]:[2,8,2])
  }
  assert.equal(clockBin(24.9,5).left,20)
  assert.equal(clockBin(25,5).left,25)
  assert.equal(clockBin(59.9,1).right,60)
  assert.equal(clockBin(0,1).left,0)
  assert.throws(()=>clockBin(60,1));assert.throws(()=>clockBin(5,0))
  const sample=arrivals(2026)
  assert.deepEqual(arrivals(2026,100),sample.slice(0,100))
  for(const d of [1,5,10]){
    const {left,right,size,p}=clockBin(23.4,d)
    assert.equal(size,60/d)
    assert.equal(p,d/60)
    const hits=sample.filter(t=>t>=left&&t<right)
    assert.deepEqual(hits,sample.filter(t=>clockBin(t,d).left===left))
    near(hits.length/sample.length,p,.015)
  }
})
test('空集、单点、复合事件和全集',()=>{
  assert.equal(describeEvent([]).type,'不可能事件')
  assert.equal(describeEvent([3,3]).type,'基本事件')
  assert.deepEqual(describeEvent([1,2,3,4,5]),{size:5,type:'复合事件',prob:.25})
  assert.equal(describeEvent(Array.from({length:20},(_,i)=>i+1)).type,'必然事件')
  assert.throws(()=>describeEvent([21]))
})
test('事件关系、空集边界与四区计数',()=>{
  const flags=(a,b)=>relationFlags(regions(a,b).map(x=>x.length))
  assert.deepEqual(flags('123','4567'),[false,false,false,true,false])
  assert.deepEqual(flags('123','45678'),[false,false,false,true,true])
  assert.deepEqual(flags('123','12345'),[true,false,false,false,false])
  assert.deepEqual(flags('',''),[true,true,true,true,false])
  assert.deepEqual(flags('','12345678'),[true,false,false,true,true])
  assert.deepEqual(coverage(12,1),[7,1,11,1])
  assert.throws(()=>coverage(15,2))
  for(let b=0;b<=20;b++)for(let k=Math.max(0,b-12);k<=Math.min(b,8);k++){
    const groups=coverage(b,k)
    assert.equal(groups.reduce((a,x)=>a+x),20)
    assert.equal(relationFlags(groups)[4],b===12&&k===0)
  }
})
test('课程模板、章节锚点、跟随实验与六份配套讲义',async()=>{
  const source=readFileSync(new URL('../../概率统计知识目录.md',import.meta.url),'utf8')
  const index=catalog(source,topics,JSON.parse(await outlineJSON()))
  const samples=new Map([['#arrange',[arrangeParts,arrangeLabs]],['#classical',[classicalParts,classicalLabs]],['#counting',[countingParts,countingLabs]],['#properties',[propertiesParts,propertiesLabs]],['#inclusion',[inclusionParts,inclusionLabs]],['#continuity',[continuityParts,continuityLabs]],['#quality',[qualityParts,qualityLabs]],['#frequency',[frequencyParts,frequencyLabs]],['#axioms',[axiomsParts,axiomsLabs]],['#laws',[lawsParts,lawsLabs]],['#operation',[operationParts,operationLabs]],['#relation',[relationParts,relationLabs]],['#subset',[subsetParts,subsetLabs]],['#space',[spaceParts,spaceLabs]],['#trial',[trialParts,trialLabs]],['#events',[eventParts,eventLabs]],['#models',[modelParts,modelLabs]],['#normal',[normalParts,labs]]])
  assert.equal(modules.length,9)
  for(const topic of topics){
    const [parts,experiments]=samples.get(topic.url)
    const page=lessonPage(topic,parts,index)
    assert.equal(parts.length,modules.length)
    const info=topic.point?index.byId.get(topic.point):topic
    assert.ok(info.goal&&page.includes(info.goal))
    if(topic.point)assert.equal(info.course.url,topic.url)
    for(const id of info.pre)assert.ok(page.includes(`href="#book/${id}"`))
    for(const [i,[title,lab,body]] of parts.entries()){
      assert.ok(title&&body&&experiments[lab-1])
      assert.ok(page.includes(`href="${topic.url}/${i+1}"`))
      assert.ok(page.includes(`id="part${i+1}" data-lab="${lab}"`))
    }
    for(const experiment of experiments)assert.ok(parts[experiment.section-1])
    assert.equal(readingLinks(topic).length,6)
    for(const doc of readingLinks(topic))assert.ok(page.includes(`href="${doc.url}"`),doc.url)
    for(const p of index.byId.values()){
      if(p.course?.url.startsWith(topic.url+'/'))assert.ok(parts[Number(p.course.url.split('/')[1])-1],p.id)
    }
  }
})
