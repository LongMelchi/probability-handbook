import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pdf,cdf,prob,samples,stats,bins} from '../math.mjs'
import {catalog,topics,readingLinks,files,trialLabs,spaceLabs,labs,eventLabs,modelLabs} from '../catalog.mjs'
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
  assert.equal(readingLinks(c.chapters[0].parts[1].topics[0])[0].url,'#modeldoc/1')
  assert.equal(c.search('互斥')[0].url,'#events')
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
  assert.deepEqual(['独立课','涉及','待建'].map(s=>points.filter(p=>p.status===s).length),[3,29,175])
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
  assert.equal(index.byId.get('1.2.3').course.url,'#models/3')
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
test('课程模板、章节锚点、跟随实验与六份配套讲义',async()=>{
  const source=readFileSync(new URL('../../概率统计知识目录.md',import.meta.url),'utf8')
  const index=catalog(source,topics,JSON.parse(await outlineJSON()))
  const samples=new Map([['#space',[spaceParts,spaceLabs]],['#trial',[trialParts,trialLabs]],['#events',[eventParts,eventLabs]],['#models',[modelParts,modelLabs]],['#normal',[normalParts,labs]]])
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
