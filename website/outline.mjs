import {readFile} from 'node:fs/promises'
import {catalog,levels} from './catalog.mjs'

// Publish only the six columns of the knowledge tables, without local document links.
export function parsePoints(markdown){
  const points=[], seen=new Set()
  let section
  for(const line of markdown.split(/\r?\n/)){
    if(line.startsWith('### '))section=line.match(/^### (\d+\.\d+) /)?.[1]
    if(!line.startsWith('| <a id="k'))continue
    const cells=line.split('|').slice(1,-1).map(s=>s.trim())
    const [key,title,level,refs,goal,status]=cells
    const id=key.replace(/^<a id="k[\d-]+"><\/a>/,'')
    const pre=refs==='—'?[]:refs.split('、').map(ref=>ref.match(/^\[(\d+\.\d+\.\d+)\]\(#k[\d-]+\)$/)?.[1])
    if(cells.length!==6 || !/^\d+\.\d+\.\d+$/.test(id) || !id.startsWith(section+'.') ||
      seen.has(id) || !levels.includes(level) || !['独立课','涉及','待建'].includes(status) ||
      !title || !goal || /[<>]/.test(title+goal) || pre.some(p=>!seen.has(p))){
      throw Error('知识点格式或前置关系有误 '+key)
    }
    seen.add(id)
    points.push({id,title,level,pre,goal,status})
  }
  const expected=markdown.match(/\*\*(\d+) 个知识点\*\*/)?.[1]
  if(!points.length || points.length!==Number(expected))throw Error('知识点数量与目录总数不符')
  return points
}

export async function outlineJSON(){
  const source=await readFile(new URL('../docs/概率论与数理统计完整知识点拆分目录.md',import.meta.url),'utf8')
  const syllabus=await readFile(new URL('../概率统计知识目录.md',import.meta.url),'utf8')
  const points=parsePoints(source)
  const index=catalog(syllabus,undefined,points)
  if(index.chapters.flatMap(c=>c.parts).some(p=>!p.points.length))throw Error('存在空小节')
  return JSON.stringify(points)
}
