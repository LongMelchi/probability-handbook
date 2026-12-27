import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {outlineJSON} from './outline.mjs'

const root=fileURLToPath(new URL('.',import.meta.url))
const materials=join(root,'../docs/第 02 章 随机变量及其分布/2.2 常见概率分布计算/正态分布')
const events=join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/随机事件与事件关系')
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.m':'text/plain','.md':'text/plain'}
const files=new Set('index.html mark.svg style.css app.mjs handbook.mjs lesson.mjs art.mjs math.mjs catalog.mjs lab.mjs plots.mjs events.mjs event-model.mjs'.split(' '))
function resolvePath(key){
  if(['space.mjs','space-math.mjs','space-lab.mjs'].includes(key))return join(root,key)
  if(/^space\/(0[1-6]_[^/\\:]+\.md|matlab\/space_(groups|clock)\.m|images\/space\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/样本空间与样本点/',key.slice(6))
  if(['trial.mjs','trial-math.mjs','trial-lab.mjs'].includes(key))return join(root,key)
  if(/^trial\/(0[1-6]_[^/\\:]+\.md|matlab\/trial_(rules|frequency)\.m|images\/trial\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/随机试验/',key.slice(6))
  if(['models.mjs','model-math.mjs','model-lab.mjs'].includes(key))return join(root,key)
  if(/^models\/(0[1-6]_[^/\\:]+\.md|matlab\/(classical_pairs|geometric_overlap)\.m|images\/models\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/古典概型与几何概型',key.slice(7))
  if(key==='syllabus.md') return join(root,'../概率统计知识目录.md')
  if(/^events\/(0[1-6]_[^/\\:]+\.md|matlab\/event_(sampling|sets)\.m|images\/events\.svg)$/.test(key))
    return join(events,key.slice(7))
  if(files.has(key)||/^vendor\/(fonts\/)?[\w.-]+\.(js|css|woff2)$/.test(key)) return join(root,key)
  if(/^resources\/(0[1-6]_[^/\\:]+\.md|matlab\/\w+\.m|images\/\w+\.svg)$/.test(key))
    return join(materials,key.slice(10))
}
const port=Number(process.env.PORT||4173)
const url='http://127.0.0.1:'+port
export const server=createServer(async(req,res)=>{
  try {
    const key=decodeURIComponent(new URL(req.url,url).pathname.slice(1))||'index.html'
    const path=key==='points.json'?key:resolvePath(key)
    if(!path || !['GET','HEAD'].includes(req.method))return res.writeHead(404).end()
    const bytes=key==='points.json'?await outlineJSON():await readFile(path)
    const ext=extname(key)
    res.setHeader('Content-Type',(ext==='.json'?'application/json':types[ext])+(ext==='.woff2'?'':';charset=utf-8'))
    if(ext==='.m') res.setHeader('Content-Disposition','attachment; filename="'+key.split('/').pop()+'"')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
    res.setHeader('Cache-Control','no-cache')
    res.end(bytes)
  } catch { res.writeHead(404).end() }
})
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const open=()=>spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,detached:true,stdio:'ignore'}).unref()
  server.on('error',async err=>{
    if(err.code==='EADDRINUSE' && process.argv.includes('--open')){
      const r=await fetch(url).catch(()=>null)
      if(r?.ok && (await r.text()).includes('概率手册 · 概率论与数理统计')) return open()
    }
    console.error(err.message)
    process.exitCode=1
  })
  server.listen(port,'127.0.0.1',()=>{
    console.log('概率手册  '+url+'  ·  Ctrl+C 停止服务')
    if(process.argv.includes('--open'))open()
  })
}
