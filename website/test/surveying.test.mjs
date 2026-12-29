import test from 'node:test'
import assert from 'node:assert/strict'
import {chiCDF,chiPDF,tCDF,tPDF,fCDF,fPDF,quantile,draws,errors,rotate,plane} from '../surveying-math.mjs'
const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)

test('5.2 一维区间、二维圆与三维球的覆盖概率',()=>{
 near(chiCDF(4,1),.9544997361)
 near(chiCDF(4,2),1-Math.exp(-2))
 near(chiCDF(4,3),.7385358701)
 near(Math.sqrt(quantile(x=>chiCDF(x,2),.95)),2.447746831)
 near(quantile(x=>chiCDF(x,9),.95),16.9189776,1e-6)
 near(chiPDF(2,2),Math.exp(-1)/2)
})
test('5.2 旋转保持距离，离差向量位于约束平面',()=>{
 for(const p of [[1,2,3],[-3,2,0],[0,0,0]]){
  near(Math.hypot(...rotate(p,79,-23)),Math.hypot(...p))
  near(plane(...p).reduce((a,b)=>a+b),0)
 }
})
test('5.2 t 的对称性、厚尾与双侧分位点',()=>{
 near(tCDF(1,1),.75);near(tPDF(0,1),1/Math.PI)
 near(quantile(x=>tCDF(x,3),.975),3.182446305,1e-7)
 for(const n of [1,2,3,10,30,60])for(const x of [.1,.5,1,2,5]){
  near(tCDF(-x,n)+tCDF(x,n),1)
  near(2*tCDF(-x,n),1-fCDF(x*x,1,n))
 }
})
test('5.2 F 分布交换自由度与密度核验',()=>{
 for(const m of [1,2,7,12])for(const n of [1,3,10,30])for(const x of [.1,.9,1,3]){
  near(fCDF(x,m,n),1-fCDF(1/x,n,m))
  const h=1e-5
  near((fCDF(x+h,m,n)-fCDF(x-h,m,n))/(2*h),fPDF(x,m,n),1e-6)
 }
 near(fCDF(3,2,2),.75)
 near(quantile(x=>fCDF(x,4,8),.95),3.83785335,1e-6)
})
test('5.2 同批构造、错误共享与尺度还原',()=>{
 const rows=draws(4,3)
 assert.ok(rows.some(r=>Math.abs(r.t)>Math.sqrt(3)))
 for(const r of rows){
  near(r.t**2,r.z**2/(r.v/3))
  near(r.f*4/3,r.u/r.v)
  assert.ok(Math.abs(r.bad)<=Math.sqrt(3)+1e-10)
 }
 for(let mode=0;mode<4;mode++){
  const a=errors(mode)
  assert.ok(a.length>100)
  for(const p of a)near(p.fixed,p.x0**2+p.y0**2)
 }
})
