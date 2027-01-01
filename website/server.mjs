import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {outlineJSON} from './outline.mjs'
import {files as readings} from './catalog.mjs'
import {series,materialsFor} from './inference.mjs'

const root=fileURLToPath(new URL('.',import.meta.url))
const materials=join(root,'../docs/第 02 章 随机变量及其分布/2.2 常见概率分布计算/正态分布')
const events=join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/随机事件与事件关系')
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.m':'text/plain','.md':'text/plain'}
const files=new Set('index.html mark.svg style.css app.mjs study.mjs handbook.mjs atlas.mjs atlas-formulas.mjs atlas.css lesson.mjs art.mjs math.mjs catalog.mjs lab.mjs plots.mjs events.mjs event-model.mjs'.split(' '))
const inferenceFiles=new Map(series.flatMap(lesson=>materialsFor(lesson,readings).map(file=>
  [lesson.key+'/'+file,join(root,'../docs/',lesson.directory,lesson.title,file)])))
function resolvePath(key){
  if(inferenceFiles.has(key))return inferenceFiles.get(key)
  if(['inference.mjs','inference-lessons.mjs','inference-lab.mjs','independence-lab.mjs','independence-lessons.mjs','distribution-lab.mjs','distribution-lessons.mjs','common-lab.mjs','common-lessons.mjs','features-lab.mjs','features-lessons.mjs','transform-lab.mjs','transform-lessons.mjs','joint-lab.mjs','joint-lessons.mjs','given-lab.mjs','given-lessons.mjs','bivariate-lab.mjs','bivariate-lessons.mjs','robot-lab.mjs','robot-lessons.mjs','convergence-lab.mjs','convergence-lessons.mjs','clt-lab.mjs','clt-lessons.mjs','sampling-lab.mjs','sampling-lessons.mjs','surveying-lab.mjs','surveying-lessons.mjs','surveying-math.mjs','machining-lab.mjs','machining-lessons.mjs','machining-math.mjs','moment-lab.mjs','moment-lessons.mjs','moment-math.mjs','mle-math.mjs','mle-lessons.mjs','mle-lab.mjs','criteria-math.mjs','criteria-lessons.mjs','criteria-lab.mjs','interval-math.mjs','interval-lessons.mjs','interval-lab.mjs','testing-math.mjs','testing-lessons.mjs','testing-lab.mjs','imu-math.mjs','imu-lessons.mjs','imu-lab.mjs','radio-math.mjs','radio-lessons.mjs','radio-lab.mjs','gof-math.mjs','gof-lessons.mjs','gof-lab.mjs'].includes(key))return join(root,key)
  if(['relation.mjs','relation-lab.mjs'].includes(key))return join(root,key)
  if(['operation.mjs','operation-lab.mjs'].includes(key))return join(root,key)
  if(['laws.mjs','laws-lab.mjs'].includes(key))return join(root,key)
  if(['foundation-lab.mjs','frequency.mjs','axioms.mjs'].includes(key))return join(root,key)
  if(['event-series.mjs','properties.mjs','inclusion.mjs','continuity.mjs','quality.mjs','counting.mjs','arrange.mjs','classical.mjs','replacement.mjs','geometry.mjs','montecarlo.mjs','area-lab.mjs','time-lab.mjs','boundary.mjs','sync.mjs','conditional.mjs','conditional-lab.mjs','selection-lab.mjs'].includes(key))return join(root,key)
  if(/^relation\/(0[1-6]_[^/\\:]+\.md|matlab\/relation_(sets|coverage)\.m|images\/relation\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/事件之间的关系/',key.slice(9))
  if(/^operation\/(0[1-6]_[^/\\:]+\.md|matlab\/operation_(sets|overlap)\.m|images\/operation\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/事件的运算/',key.slice(10))
  if(/^laws\/(0[1-6]_[^/\\:]+\.md|matlab\/laws_(verify|alarm)\.m|images\/laws\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/事件的运算律/',key.slice(5))
  if(/^frequency\/(0[1-6]_[^/\\:]+\.md|matlab\/frequency_(paths|drift)\.m|images\/frequency\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/频率与概率/',key.slice(10))
  if(/^axioms\/(0[1-6]_[^/\\:]+\.md|matlab\/axioms_(weights|series)\.m|images\/axioms\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/概率的公理化定义/',key.slice(7))
  if(/^properties\/(0[1-6]_[^/\\:]+\.md|matlab\/properties_(subsets|difference)\.m|images\/properties\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/概率的基本性质/',key.slice(11))
  if(/^inclusion\/(0[1-6]_[^/\\:]+\.md|matlab\/inclusion_(pairs|triples)\.m|images\/inclusion\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/概率加法公式与容斥原理/',key.slice(10))
  if(/^continuity\/(0[1-6]_[^/\\:]+\.md|matlab\/continuity_(limits|alternating)\.m|images\/continuity\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/事件列与概率连续性/',key.slice(11))
  if(/^quality\/(0[1-6]_[^/\\:]+\.md|matlab\/quality_(roster|audit)\.m|images\/quality\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/多项质检中的计数/',key.slice(8))
  if(/^counting\/(0[1-6]_[^/\\:]+\.md|matlab\/counting_(pairs|audit)\.m|images\/counting\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/分类与分步计数原理/',key.slice(9))
  if(/^arrange\/(0[1-6]_[^/\\:]+\.md|matlab\/arrange_(groups|repeat)\.m|images\/arrange\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/排列与组合/',key.slice(8))
  if(/^classical\/(0[1-6]_[^/\\:]+\.md|matlab\/classical_(events|weights)\.m|images\/classical\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/古典概型/',key.slice(10))
  if(/^replacement\/(0[1-6]_[^/\\:]+\.md|matlab\/replacement_(pairs|detection)\.m|images\/replacement\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/放回与不放回抽样/',key.slice(12))
  if(/^geometry\/(0[1-6]_[^/\\:]+\.md|matlab\/geometry_(landing|pasta)\.m|images\/geometry\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/几何概型/',key.slice(9))
  if(/^montecarlo\/(0[1-6]_[^/\\:]+\.md|matlab\/montecarlo_(regions|meteor)\.m|images\/montecarlo\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/蒙特卡洛方法/',key.slice(11))
  if(/^boundary\/(0[1-6]_[^/\\:]+\.md|matlab\/boundary_(clock|circle)\.m|images\/boundary\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/零概率事件与边界/',key.slice(9))
  if(/^sync\/(0[1-6]_[^/\\:]+\.md|matlab\/sync_(band|ticks)\.m|images\/sync\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/两路信号的时间配对/',key.slice(5))
  if(/^conditional\/(0[1-6]_[^/\\:]+\.md|matlab\/conditional_(wifi|washer)\.m|images\/conditional\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.3 全概率与贝叶斯法/条件概率/',key.slice(12))
  if(['subset.mjs','subset-lab.mjs'].includes(key))return join(root,key)
  if(/^subset\/(0[1-6]_[^/\\:]+\.md|matlab\/event_(membership|hits)\.m|images\/subset\.svg)$/.test(key))
    return join(root,'../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/随机事件的概念/',key.slice(7))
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
