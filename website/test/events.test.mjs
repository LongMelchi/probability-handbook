import {test} from 'node:test'
import assert from 'node:assert/strict'
import {products,count,frequencies} from '../event-model.mjs'
test('20 件产品的四个区域与所有组合',()=>{
  for(let k=0;k<=5;k++){
    const batch=products(k)
    assert.equal(batch.filter(p=>p.A).length,8)
    assert.equal(batch.filter(p=>p.B).length,5)
    assert.equal(count(2,k),k)
    assert.equal(count(7,k),13-k)
    assert.equal(count(5,k),13-2*k)
    for(let mask=0;mask<16;mask++)assert.equal(count(mask,k)+count(15^mask,k),20)
  }
  assert.throws(()=>products(-1))
  assert.deepEqual([1,2,4,8].map(m=>count(m)),[6,2,3,9])
})
test('同种子保留样本，补事件的频数相加为试验次数',()=>{
 const run=frequencies(2026,7,10000)
 assert.deepEqual(run.slice(0,20),frequencies(2026,7,20))
 assert.ok(Math.abs(run.at(-1).f-.55)<.02)
 assert.equal(run.at(-1).hits+frequencies(2026,8,10000).at(-1).hits,10000)
})
