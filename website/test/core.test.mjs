import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pdf,cdf,prob,samples,stats,bins} from '../math.mjs'
import {catalog,topics,readingLinks,files} from '../catalog.mjs'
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
  const temp={section:'1.2',title:'试验条目',url:'#test',files:[files[2],files[0]]}
  const c=catalog(src,[...topics,temp])
  assert.equal(c.chapters.length,8);assert.equal(c.chapters.flatMap(x=>x.parts).length,28)
  assert.deepEqual(c.chapters[0].parts[1].topics[0].files,temp.files)
  assert.deepEqual(readingLinks(c.chapters[0].parts[1].topics[0]).map(x=>x.url),['#doc/3','#doc/1'])
  assert.equal(c.search('互斥')[0].url,'#events')
  assert.equal(readingLinks(c.chapters[0].parts[0].topics[0])[0].url,'#eventdoc/1')
  assert.equal(c.search('试验条目')[0].url,'#test')
  assert.ok(c.search('正态分布').some(x=>x.url==='#normal'))
})
