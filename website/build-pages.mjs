import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {files,trialScripts,spaceScripts,scripts,eventScripts,modelScripts} from './catalog.mjs'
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
