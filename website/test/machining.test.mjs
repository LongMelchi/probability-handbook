import test from 'node:test'
import assert from 'node:assert/strict'
import {N,avg,se,yieldRate,pieces,summarize,batches,pair,correlation} from '../machining-math.mjs'
import {tCDF,fCDF} from '../surveying-math.mjs'
const near=(a,b,d=1e-8)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b)
test('5.3 转轴公差与标准误',()=>{
 near(yieldRate(0,10),.99730020394)
 near(se(10,100),1)
 near(se(10,10)/se(10,100),Math.sqrt(10))
 assert.deepEqual(pieces(10,8),pieces(100,8).slice(0,10))
})
test('5.3 同一批的离差、正交分解与 t',()=>{
 for(let mode=0;mode<4;mode++)for(const n of [2,3,10,30]){
  const rows=batches(n,mode)
  assert.equal(rows.length,N)
  for(const i of [0,13,9999]){
   const a=pieces(n,i,mode),r=summarize(a)
   near(r.mean,10*rows[i].mean)
   near(r.v,100*rows[i].v)
   near(r.q+n*r.mean**2,a.reduce((s,x)=>s+x*x,0))
   near(rows[i].t,r.mean/se(Math.sqrt(r.v),n))
  }
  near(avg(rows.map(r=>r.v)),1,.09)
  near(avg(rows.map(r=>r.z**2)),1,.09)
 }
})
test('5.3 正态、对称但依赖、偏态三种情形',()=>{
 const u=batches(2,1)
 near(correlation(batches(5)),0,.05)
 near(correlation(u),0,.05)
 assert.ok(correlation(batches(3,2))>.5)
 for(const r of u)assert.ok(Math.abs(r.mean)+Math.sqrt(r.v/2)<=Math.sqrt(3)+1e-8)
})
test('5.3 两样本合并与 F 倒数',()=>{
 const a=batches(5),b=batches(12,0,1)
 const rows=a.map((r,i)=>pair(r,b[i],5,12,10,10))
 near(avg(rows.map(p=>p.pool)),100,1.5)
 near(avg(rows.map(p=>+(Math.abs(p.t)>2))),2*tCDF(-2,15),.012)
 near(avg(rows.map(p=>+(p.f>2))),1-fCDF(2,4,11),.015)
 const p=pair(a[0],b[0],5,12,10,20)
 near(p.f,rows[0].f)
 near(p.f*pair(b[0],a[0],12,5,20,10).f,1)
 near(p.ratio,p.f/4)
 near(p.pool,(4*p.va+11*p.vb)/15)
})
