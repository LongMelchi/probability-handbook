import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pairSpace,bandArea,points,inBand} from '../model-math.mjs'
test('三种等可能记录与四个目标事件',()=>{
 for(const [mode,total,hits] of [[0,45,[24,21,3,21]],[1,90,[48,42,6,42]],[2,100,[51,42,9,49]]]){
   for(const [t,h] of hits.entries()){
     const r=pairSpace(mode,t)
     assert.equal(r.total,total)
     assert.equal(r.hits,h)
     assert.equal(new Set(r.outcomes.map(p=>p.a+','+p.b)).size,total)
     assert.equal(r.outcomes.filter(p=>p.a===p.b).length,mode===2?10:0)
     if(mode===0)assert.ok(r.outcomes.every(p=>p.a<p.b))
   }
 }
})
test('面积、补集和容差边界',()=>{
 assert.equal(bandArea(0),0)
 assert.equal(bandArea(60),3600)
 assert.equal(bandArea(10)/3600,11/36)
 assert.equal(bandArea(30),2700)
 assert.equal(inBand(30,40,10),true)
 assert.equal(inBand(40,29,10),false)
 assert.throws(()=>bandArea(-1))
 assert.throws(()=>bandArea(61))
})
test('固定种子与落点频率',()=>{
 const a=points(2026)
 assert.deepEqual(a.slice(0,10),points(2026,10))
 assert.ok(a.every(p=>p.every(x=>x>=0&&x<60)))
 const hits=a.filter(([x,y])=>inBand(x,y,10)).length
 assert.ok(Math.abs(hits/10000-11/36)<.02)
})
