import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {files,trialScripts,spaceScripts,subsetScripts,relationScripts,operationScripts,lawsScripts,frequencyScripts,axiomsScripts,propertiesScripts,inclusionScripts,continuityScripts,qualityScripts,countingScripts,arrangeScripts,classicalScripts,replacementScripts,geometryScripts,montecarloScripts,boundaryScripts,syncScripts,conditionalScripts,scripts,eventScripts,modelScripts} from './catalog.mjs'
import {series,materialsFor} from './inference.mjs'
import {outlineJSON} from './outline.mjs'

const root=fileURLToPath(new URL('.',import.meta.url))
const out=join(root,process.argv.includes('--preview')?'preview':'dist')
const course='../docs/第 02 章 随机变量及其分布/2.2 常见概率分布计算/正态分布'
const bundle=new Map([['.nojekyll','']])
async function include(path,dest=path){
  const data=await readFile(join(root,path))
  if(path.endsWith('.mjs')||path==='index.html'){
    bundle.set(dest.replace(/\.mjs$/,'.js'),data.toString().replaceAll('.mjs','.js'))
  }else bundle.set(dest,data)
}
for(const file of ['index.html','style.css','mark.svg','app.mjs','lesson.mjs','art.mjs','catalog.mjs','lab.mjs','math.mjs','plots.mjs']){
  await include(file)
}
await include('../概率统计知识目录.md','syllabus.md')
await include('handbook.mjs')
await include('study.mjs')
await include('atlas.mjs')
await include('atlas-formulas.mjs')
await include('atlas.css')
await include('relation.mjs')
await include('relation-lab.mjs')
await include('operation.mjs')
await include('operation-lab.mjs')
await include('laws.mjs')
await include('laws-lab.mjs')
await include('foundation-lab.mjs')
await include('event-series.mjs')
await include('frequency.mjs')
await include('axioms.mjs')
await include('properties.mjs')
await include('inclusion.mjs')
await include('continuity.mjs')
await include('quality.mjs')
await include('counting.mjs')
await include('arrange.mjs')
await include('classical.mjs')
await include('replacement.mjs')
await include('geometry.mjs')
await include('montecarlo.mjs')
await include('area-lab.mjs')
await include('time-lab.mjs')
await include('boundary.mjs')
await include('sync.mjs')
await include('conditional.mjs')
for(const name of ['inference.mjs','inference-lessons.mjs','inference-lab.mjs','independence-lab.mjs','independence-lessons.mjs','distribution-lab.mjs','distribution-lessons.mjs','common-lab.mjs','common-lessons.mjs','features-lab.mjs','features-lessons.mjs','transform-lab.mjs','transform-lessons.mjs','joint-lab.mjs','joint-lessons.mjs','given-lab.mjs','given-lessons.mjs','bivariate-lab.mjs','bivariate-lessons.mjs','robot-lab.mjs','robot-lessons.mjs','convergence-lab.mjs','convergence-lessons.mjs','clt-lab.mjs','clt-lessons.mjs','sampling-lab.mjs','sampling-lessons.mjs','surveying-lab.mjs','surveying-lessons.mjs','surveying-math.mjs','machining-lab.mjs','machining-lessons.mjs','machining-math.mjs','moment-lab.mjs','moment-lessons.mjs','moment-math.mjs','mle-math.mjs','mle-lessons.mjs','mle-lab.mjs','criteria-math.mjs','criteria-lessons.mjs','criteria-lab.mjs','interval-math.mjs','interval-lessons.mjs','interval-lab.mjs','testing-math.mjs','testing-lessons.mjs','testing-lab.mjs','imu-math.mjs','imu-lessons.mjs','imu-lab.mjs','radio-math.mjs','radio-lessons.mjs','radio-lab.mjs','gof-math.mjs','gof-lessons.mjs','gof-lab.mjs'])await include(name)
for(const lesson of series){
  for(const file of materialsFor(lesson,files)){
    await include('../docs/'+lesson.directory+'/'+lesson.title+'/'+file,lesson.key+'/'+file)
  }
}
await include('conditional-lab.mjs')
await include('selection-lab.mjs')
for(const file of [...files,...relationScripts.map(s=>'matlab/'+s),'images/relation.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/事件之间的关系/'+file,'relation/'+file)
}
for(const file of [...files,...operationScripts.map(s=>'matlab/'+s),'images/operation.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/事件的运算/'+file,'operation/'+file)
}
for(const file of [...files,...lawsScripts.map(s=>'matlab/'+s),'images/laws.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/事件的运算律/'+file,'laws/'+file)
}
for(const file of [...files,...frequencyScripts.map(s=>'matlab/'+s),'images/frequency.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/频率与概率/'+file,'frequency/'+file)
}
for(const file of [...files,...axiomsScripts.map(s=>'matlab/'+s),'images/axioms.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/概率的公理化定义/'+file,'axioms/'+file)
}
for(const file of [...files,...propertiesScripts.map(s=>'matlab/'+s),'images/properties.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/概率的基本性质/'+file,'properties/'+file)
}
for(const file of [...files,...inclusionScripts.map(s=>'matlab/'+s),'images/inclusion.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/概率加法公式与容斥原理/'+file,'inclusion/'+file)
}
for(const file of [...files,...continuityScripts.map(s=>'matlab/'+s),'images/continuity.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/事件列与概率连续性/'+file,'continuity/'+file)
}
for(const file of [...files,...qualityScripts.map(s=>'matlab/'+s),'images/quality.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/多项质检中的计数/'+file,'quality/'+file)
}
for(const file of [...files,...countingScripts.map(s=>'matlab/'+s),'images/counting.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/分类与分步计数原理/'+file,'counting/'+file)
}
for(const file of [...files,...arrangeScripts.map(s=>'matlab/'+s),'images/arrange.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/排列与组合/'+file,'arrange/'+file)
}
for(const file of [...files,...classicalScripts.map(s=>'matlab/'+s),'images/classical.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/古典概型/'+file,'classical/'+file)
}
for(const file of [...files,...replacementScripts.map(s=>'matlab/'+s),'images/replacement.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/放回与不放回抽样/'+file,'replacement/'+file)
}
for(const file of [...files,...geometryScripts.map(s=>'matlab/'+s),'images/geometry.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/几何概型/'+file,'geometry/'+file)
}
for(const file of [...files,...montecarloScripts.map(s=>'matlab/'+s),'images/montecarlo.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/蒙特卡洛方法/'+file,'montecarlo/'+file)
}
for(const file of [...files,...boundaryScripts.map(s=>'matlab/'+s),'images/boundary.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/零概率事件与边界/'+file,'boundary/'+file)
}
for(const file of [...files,...syncScripts.map(s=>'matlab/'+s),'images/sync.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/两路信号的时间配对/'+file,'sync/'+file)
}
for(const file of [...files,...conditionalScripts.map(s=>'matlab/'+s),'images/conditional.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.3 全概率与贝叶斯法/条件概率/'+file,'conditional/'+file)
}
await include('subset.mjs')
await include('subset-lab.mjs')
for(const file of [...files,...subsetScripts.map(s=>'matlab/'+s),'images/subset.svg']){
  await include('../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/随机事件的概念/'+file,'subset/'+file)
}
for(const name of ['space.mjs','space-math.mjs','space-lab.mjs'])await include(name)
const space='../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/样本空间与样本点/'
for(const file of [...files,...spaceScripts.map(s=>'matlab/'+s),'images/space.svg']){
  await include(space+file,'space/'+file)
}
for(const name of ['trial.mjs','trial-math.mjs','trial-lab.mjs'])await include(name)
const trial='../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/随机试验/'
for(const file of [...files,...trialScripts.map(s=>'matlab/'+s),'images/trial.svg']){
  await include(trial+file,'trial/'+file)
}
bundle.set('points.json',await outlineJSON())
await include('events.mjs')
for(const name of ['models.mjs','model-math.mjs','model-lab.mjs'])await include(name)
const models='../docs/第 01 章 随机事件与概率/1.2 古典与几何概型法/古典概型与几何概型'
for(const file of [...files,...modelScripts.map(s=>'matlab/'+s),'images/models.svg']){
  await include(models+'/'+file,'models/'+file)
}
await include('event-model.mjs')
const events='../docs/第 01 章 随机事件与概率/1.1 事件关系概率计算/随机事件与事件关系'
for(const file of [...files,...eventScripts.map(s=>'matlab/'+s),'images/events.svg']){
  await include(events+'/'+file,'events/'+file)
}
for(const file of files)await include(course+'/'+file,'resources/'+file)
for(const file of scripts)await include(course+'/matlab/'+file,'resources/matlab/'+file)
for(const name of ['density','error','probability','sampling']){
  const file='images/normal_'+name+'.svg'
  await include(course+'/'+file,'resources/'+file)
}
for(const file of ['auto-render.min.js','katex.min.css','katex.min.js','marked.min.js','mono.woff2','KATEX-LICENSE.txt','MARKED-LICENSE.md','MONO-LICENSE.txt']){
  await include('vendor/'+file)
}
for(const font of await readdir(join(root,'vendor/fonts'))){
  if(/^KaTeX_\w+-\w+\.woff2$/.test(font))await include('vendor/fonts/'+font)
}
// Never publish a stale file or an unexpected extra file from an earlier build.
async function check(dir,prefix=''){
  for(const file of await readdir(dir,{withFileTypes:true})){
    if(!prefix && file.name==='.git' && file.isDirectory())continue
    const key=prefix+file.name
    if(file.isDirectory())await check(join(dir,file.name),key+'/')
    else if(!file.isFile()||!bundle.has(key))throw Error('请检查发布目录中的额外文件 '+key)
  }
}
await mkdir(out,{recursive:true})
await check(out)
for(const [file,bytes] of bundle){
  const path=join(out,file)
  await mkdir(dirname(path),{recursive:true})
  await writeFile(path,bytes)
}
console.log('GitHub Pages 发布文件数',bundle.size)
