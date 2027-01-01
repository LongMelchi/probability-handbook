import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {server} from '../server.mjs'
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
const browser=await chromium.launch({executablePath,headless:true})
try{
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const base='http://127.0.0.1:'+server.address().port+'/?atlas=1#map/'
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 p.setDefaultTimeout(5000)
 const click=s=>p.locator(s).first().click()
 const go=async id=>{
  await p.goto(base+id)
  await p.waitForSelector('.at-node.focus[data-point="'+id+'"]')
 }
 const assertPoint=async id=>{
  assert.equal(await p.getAttribute('.at-row[aria-current=true]','data-point'),id)
  assert.ok((await p.innerText('.at-kicker')).startsWith(id))
 }
 await go('6.1.3')
 await assertPoint('6.1.3')
 assert.equal(await p.locator('.at-node.pre').count(),1)
 assert.equal(await p.locator('.at-node.post').count(),2)
 await click('.at-node.pre')
 await assertPoint('6.1.2')
 await p.selectOption('.at-state select','2')
 await p.reload()
 await p.waitForSelector('.at-state select')
 assert.equal(await p.inputValue('.at-state select'),'2')
 await click('[data-filter="2"]')
 assert.equal(await p.locator('.at-row').count(),1)
 await click('[data-action="all"]')
 await p.fill('.at-search input','多参数矩估计')
 await click('.at-row')
 await assertPoint('6.1.3')
 await click('.at-detail .primary')
 await p.waitForSelector('.voltpairView')
 await p.goBack()
 await p.waitForSelector('.at-row[aria-current=true]')
 await assertPoint('6.1.3')
 await click('[data-view="2"]')
 assert.equal(await p.locator('.at-groupnode').count(),7)
 await click('[data-drill="7"]')
 await click('[data-drill="7.4"]')
 await assertPoint('7.4.1')
 assert.equal(await p.locator('.at-detail .primary').count(),1)
 await p.fill('.at-search input','2.1.2')
 await click('.at-row[data-point="2.1.2"]')
 await click('[data-action="fit"]')
 assert.equal(await p.locator('.at-node.post').count(),9)
 await click('[data-action="plus"]')
 await click('[data-action="reset"]')
 await click('.at-chapter[data-branch="6"]')
 await click('.at-row[data-point="6.1.3"]')
 await assertPoint('6.1.3')
 const report=await p.evaluate(async()=>{
  const pts=await (await fetch('points.json')).json()
  const failures=[]
  const next=id=>pts.filter(x=>x.pre.includes(id)).map(x=>x.id)
  for(const point of pts){
   const input=document.querySelector('.at-search input')
   input.value=point.id
   input.dispatchEvent(new Event('input'))
   document.querySelector('.at-row[data-point="'+point.id+'"]').click()
   const nodes=cls=>[...document.querySelectorAll('.at-node.'+cls)].map(e=>e.dataset.point)
   if(nodes('pre').join()!==point.pre.join()||nodes('post').join()!==next(point.id).join())failures.push('edges '+point.id)
   if(!document.querySelector('.at-equation .katex')||document.querySelector('.katex-error'))failures.push('formula '+point.id)
   if(point.status==='独立课'&&(!document.querySelector('.at-detail a[href^="#cases/"]')||!document.querySelector('.at-detail .primary')))failures.push('links '+point.id)
   if([...document.querySelectorAll('.at-node')].some(x=>x.scrollHeight>x.clientHeight+1))failures.push('height '+point.id)
  }
  return {failures,points:pts.length,edges:pts.flatMap(p=>p.pre).length}
 })
 console.log(report)
 assert.deepEqual(report.failures,[])
 for(const width of [1024,390,320]){
  await p.setViewportSize({width,height:820})
  await go('6.1.3')
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(width<940){
   await click('[data-action="menu"]')
   await p.fill('.at-search input','正态分布')
   await click('.at-row[data-point="2.2.8"]')
   await assertPoint('2.2.8')
  }
 }
 assert.deepEqual(errors,[])
 console.log('地图导航、学习状态、依赖关系、公式和窄屏检查通过')
}finally{server.close();await browser.close()}
