import {arrangeLabs,classicalLabs,replacementLabs} from './catalog.mjs'

const alphabet='ABCDEFGH'
const percent=p=>Number((p*100).toFixed(2))+'%'
export function selections(n,r,repeat=false){
 const groups=new Map()
 function extend(prefix){
   if(prefix.length===r){
     const key=[...prefix].sort().join('')
     if(!groups.has(key))groups.set(key,[])
     groups.get(key).push(prefix)
     return
   }
   for(const id of alphabet.slice(0,n))if(repeat||!prefix.includes(id))extend(prefix+id)
 }
 extend('')
 return [...groups].map(([key,paths])=>({key,paths}))
}
export function pairModel(bad=2,w=1){
 return selections(4,2).map(({key,paths})=>{
   const defects=[...key].filter(id=>alphabet.indexOf(id)<bad).length
   const mass=paths.reduce((s,path)=>s+(path[0]==='A'?w:1),0)
   return {key,paths,defects,mass,p:mass/(3*(w+3))}
 })
}
// Count ordered draws, keeping the multiplicity when order is discarded.
export function drawsWithRule(replace,bad=2){
 const groups=selections(4,2,replace)
 const paths=groups.flatMap(g=>g.paths)
 const counts=[0,0,0]
 for(const path of paths){
   const hits=[...path].filter(id=>alphabet.indexOf(id)<bad).length
   counts[hits]++
 }
 return {groups,paths,counts,total:paths.length}
}
const factorial=n=>n<2?1:n*factorial(n-1)
const tags=(items,highlight=()=>true)=>`<div style="display:flex;flex-wrap:wrap;gap:6px;margin:14px 0">${items.map(id=>`<span style="font:15px var(--mono);padding:7px 10px;border-radius:6px;${highlight(id)?'background:#10634e;color:white':'background:#faf8f2;color:#59685e'}">${id||'空序列'}</span>`).join('')}</div>`
export function selectionCourses({toggle,plot,actions,button}){
 function arrange(q,n){
   if(n===1){
     const groups=selections(4,2),g=groups[q.index]
     return `<p>从 A、B、C、D 中挑两件不同样品。</p>
     ${toggle(q,'mode',['区分顺序','只看成员'])}
     ${tags(q.mode?groups.map(x=>x.key):groups.flatMap(x=>x.paths).sort(),id=>g.paths.includes(id))}
     <strong>${q.mode?'6 组 · 两个角色合并':'12 种 · 区分第一件和第二件'}</strong>
     <p>选择一组，追踪它对应的记录。</p>
     ${toggle(q,'index',groups.map(x=>x.key))}
     <p>${g.paths.join('、')} 都对应同一组选材。交换次序后，${q.mode?'成员不变。':'角色对调，产生新记录。'}</p>`
   }
   if(n===2){
     const all=selections(q.n,q.r),size=factorial(q.r),total=all.length*size
     const i=q.index%all.length,g=all[i]
     return `<small>从 ${alphabet.slice(0,q.n)} 中选 ${q.r} 个，不允许重复。</small>
     <p>排列数　${Array.from({length:q.r},(_,j)=>q.n-j).join(' × ')||'空积'} = ${total}</p>
     <p>每组次序　${q.r}! = ${size}</p>
     <strong>组合数　${total} ÷ ${size} = ${all.length}</strong>
     ${actions(button('index:'+((i+all.length-1)%all.length),'上一组')+button('index:'+((i+1)%all.length),'下一组'))}
     <small>第 ${i+1} / ${all.length} 组 · ${g.key||'空集'} 的全部次序</small>
     ${tags(g.paths)}
     <small>${q.r===0?'不取任何元素也有一种方案，0! = 1。':'用同一组成员排列，成员不变，位置改变。'}</small>`
   }
   const gs=selections(3,2,!!q.repeat)
   return `<p>从 A、B、C 三个编号中依次填两个位置。</p>
   ${toggle(q,'repeat',['禁止重复','允许重复'])}
   ${tags(gs.flatMap(g=>g.paths).sort(),s=>s[0]!==s[1])}
   <p>有序记录 ${q.repeat?'3 × 3 = 9':'3 × 2 = 6'} 条</p>
   <strong>忽略次序后有 ${gs.length} 组</strong>
   <p>${gs.map(g=>g.key+' × '+g.paths.length).join('　')}</p>
   <small>${q.repeat?'浅色的 AA、BB、CC 交换后不变，各只有一种次序。其余各有两种，不能统一除以 2。':'每组包含两个不同编号，各有两种次序。'}</small>`
 }
 function classical(q,n){
   const rows=pairModel(q.bad,q.w)
   if(n===1){
     const hit=d=>[d>=1,d===1,d===2][q.target]
     const ids=rows.flatMap(x=>q.mode?[x.key]:x.paths).sort()
     const selected=rows.filter(x=>hit(x.defects)).flatMap(x=>x.paths)
     const count=ids.filter(id=>selected.includes(id)).length
     return `<p>A、B 有缺陷，C、D 合格。每次从剩余样品中等可能抽一件，共抽两件。</p>
     ${toggle(q,'target',['至少一件缺陷','恰好一件','两件都有'])}
     ${toggle(q,'mode',['有序记录','无序选组'])}
     ${tags(ids,id=>selected.includes(id))}
     <strong>绿色为有利结果　${count} / ${ids.length} = ${percent(count/ids.length)}</strong>
     <p>${q.mode?'每组由两条等可能路径组成，概率均为 2/12。':'每条路径的概率均为 (1/4) × (1/3) = 1/12。'}</p>`
   }
   if(n===2)return `<small>缺陷编号为 ${alphabet.slice(0,q.bad)||'无'}。六个无序对等可能。</small>
     ${[0,1,2].map(d=>{
       const ids=rows.filter(x=>x.defects===d).map(x=>x.key)
       return plot(d+' 件缺陷',ids.length/6,d===1)+`<small>${ids.length} / 6　${ids.join('、')||'无对应编号对'}</small>`
     }).join('')}
     <p>每类的概率由它包含的编号对数量决定。</p>`
   const p=rows.filter(x=>x.key.includes('A')).reduce((s,x)=>s+x.p,0)
   return `<p>首抽权重 A∶B∶C∶D = ${q.w}∶1∶1∶1。第二次在剩余三件中均匀抽取。</p>
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;text-align:center">
   ${rows.map(x=>`<div style="padding:8px 0;border-radius:7px;${x.key.includes('A')?'background:#10634e;color:white':'background:#faf8f2'}"><strong>${x.key}</strong><br>${x.mass}/${3*(q.w+3)}</div>`).join('')}</div>
   ${plot('含 A 概率',p)}${plot('按组数比',.5,true)}
   <p>${q.w===1?'六组等可能，3/6 可以直接用。':'六组不再等可能。含 A 的三组须按概率相加。'}</p>
   <small>AB 对应 A→B 和 B→A 两条路径，概率相加为 (${q.w} + 1) / ${3*(q.w+3)}。</small>`
 }
 function replacement(q,n){
   const {groups,paths,total}=drawsWithRule(q.rule===1,q.bad)
   const rules=toggle(q,'rule',['不放回','放回'])
   if(n===1){
     const ids=[...'ABCD'],first=ids[q.first]
     const allowed=paths.filter(path=>path[0]===first)
     return `${rules}<p>第一次抽到哪一件？</p>${toggle(q,'first',ids)}
     <small>行表示第一次，列表示第二次。绿色为当前可选路径。</small>
     <div style="display:grid;grid-template-columns:2em repeat(4,1fr);gap:5px;text-align:center;align-items:center;font:15px var(--mono);margin:12px 0">
     <span></span>${ids.map(id=>`<b>${id}</b>`).join('')}
     ${ids.map(a=>`<b>${a}</b>`+ids.map(b=>{
       const id=a+b,valid=paths.includes(id)
       const color=!valid?'color:#9d592e;background:#f3e1d2':a===first?'background:#10634e;color:white':'background:#faf8f2'
       return `<span style="border-radius:6px;padding:9px 0;${color}">${valid?id:'×'}</span>`
     }).join('')).join('')}</div>
     <strong>共 ${total} 条等可能路径，每条概率 1/${total}</strong>
     <p>已知首抽为 ${first}，第二次可选 ${allowed.map(x=>x[1]).join('、')}，各占 1/${allowed.length}。</p>
     <small>${q.rule?'对角线表示两次抽到同一件。':'对角线上的 × 表示不能重复抽到同一件。'}</small>`
   }
   if(n===2){
     const all=selections(4,2,true)
     const group=groups.find(g=>g.key===all[q.pick].key)||groups[0]
     return `${rules}<p>忽略先后，保留重复编号。点击一组查看它包含的路径。</p>
     <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:14px 0">
     ${groups.map(g=>{
       const selected=g.key===group.key
       return `<button data-series="pick:${all.findIndex(x=>x.key===g.key)}" aria-pressed="${selected}" style="padding:7px 0;border-radius:7px;${selected?'background:#10634e;color:white':'background:#faf8f2'}"><strong>${g.key}</strong><br>${g.paths.length}/${total}</button>`
     }).join('')}</div>
     <strong>${group.key} 来自 ${group.paths.join('、')}，概率为 ${percent(group.paths.length/total)}</strong>
     <p>${q.rule?'10 组中，4 组同号各有 1 条路径，6 组异号各有 2 条。不能按 10 组平分。':'6 组各有 2 条路径，每组概率都是 2/12。'}</p>`
   }
   const result=rule=>{
     const {total,counts}=drawsWithRule(rule,q.bad)
     const hit=[total-counts[0],counts[1],counts[2]][q.target]
     return {hit,total,p:hit/total}
   }
   const a=result(false),b=result(true)
   return `<p>缺陷编号　${alphabet.slice(0,q.bad)||'无'}　·　两次都检测，按命中次数统计。</p>
   ${toggle(q,'target',['至少一次','恰好一次','两次都中'])}
   ${plot('不放回',a.p)}${plot('放回',b.p,true)}
   <p>不放回　${a.hit} / ${a.total}　　放回　${b.hit} / ${b.total}</p>
   <strong>${a.p===b.p?'两种规则概率相同。':(a.p>b.p?'不放回':'放回')+'高 '+Number((100*Math.abs(a.p-b.p)).toFixed(2))+' 个百分点。'}</strong>
   <p>${['不放回能覆盖两件不同的样品。','只统计一好一坏的两种次序。','放回时，同一件缺陷品可被抽中两次。'][q.target]}</p>`
 }
 return {
   replacement:['放回与不放回抽样',replacementLabs,replacement,[{rule:0,first:0},{rule:1,pick:1},{bad:2,target:0}],
    [[],[],[['bad','缺陷件数',0,4]]]],
   arrange:['排列与组合',arrangeLabs,arrange,[{mode:0,index:0},{n:5,r:3,index:0},{repeat:0}],
    [[],[['n','总数 n',4,8],['r','选取 r',0,4]],[]]],
   classical:['古典概型',classicalLabs,classical,[{mode:0,target:0},{bad:2},{w:3}],
    [[],[['bad','缺陷件数',0,4]],[['w','A 的权重',1,5]]]]
 }
}
