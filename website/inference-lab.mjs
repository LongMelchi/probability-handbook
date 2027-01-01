import {series} from './inference.mjs'
import {independenceModels} from './independence-lab.mjs'
import {jointModels} from './joint-lab.mjs'
import {givenModels} from './given-lab.mjs'
import {bivariateModels} from './bivariate-lab.mjs'
import {robotModels} from './robot-lab.mjs'
import {convergenceModels} from './convergence-lab.mjs'
import {cltModels} from './clt-lab.mjs'
import {samplingModels} from './sampling-lab.mjs'
import {surveyingModels} from './surveying-lab.mjs'
import {machiningModels} from './machining-lab.mjs'
import {gofModels} from './gof-lab.mjs'
import {radioModels} from './radio-lab.mjs'
import {imuModels} from './imu-lab.mjs'
import {testingModels} from './testing-lab.mjs'
import {intervalModels} from './interval-lab.mjs'
import {criteriaModels} from './criteria-lab.mjs'
import {mleModels} from './mle-lab.mjs'
import {momentModels} from './moment-lab.mjs'
import {transformModels} from './transform-lab.mjs'
import {featureModels} from './features-lab.mjs'
import {commonModels} from './common-lab.mjs'
import {distributionModels} from './distribution-lab.mjs'

const pct=p=>p==null?'未定义':Number((100*p).toFixed(3))+'%'
const number=x=>Number(x.toFixed(3))
const green='#10634e',orange='#b94c19'
const svg=(body,alt,h=205)=>`<svg viewBox="0 0 364 ${h}" role="img" aria-label="${alt}" style="display:block;width:100%;max-height:32vh;margin:12px auto;font:14px var(--mono);fill:#24493d">${body}</svg>`
const label=(x,y,s,color=green)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}">${s}</text>`
const line=(x,y,u,v,c=green)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="2"/>`
const table=(head,rows)=>`<table style="border-collapse:collapse;width:100%;font-size:14px;margin:14px 0">${[head,...rows].map((row,i)=>{
 const tag=i?'td':'th'
 return '<tr>'+row.map(x=>`<${tag} style="padding:7px 1px;text-align:center;border-bottom:1px solid #cdd7cb;background:${i?'transparent':'#d9e7dc'}">${x}</${tag}>`).join('')+'</tr>'
}).join('')}</table>`
const mix=(a,b)=>`<div style="display:flex;height:18px;border-radius:4px;overflow:hidden;background:#d9dfd4;margin:14px 0" aria-hidden="true"><div style="flex:${a};background:${green}"></div><div style="flex:${b};background:${orange}"></div></div>`
const outcome=(message,hint)=>`<p><strong>${message}</strong></p><small>${hint}</small>`

export function paths(a,b,c){
 return [1-a,a*(1-b),a*b*(1-c),a*b*c]
}
export function groups(mode){
 const ids=Array.from({length:12},(_,i)=>i+1)
 const rules=[
   [i=>i<=9,i=>i%2===0],
   [i=>i<=9,i=>i>9],
   [i=>i%2===1,i=>i%2===0],
   [i=>i<=9&&i%2===1,i=>i<=9&&i%2===0,i=>i>9&&i%2===1,i=>i>9&&i%2===0]
 ][mode]
 const lists=rules.map(fn=>ids.filter(fn))
 const count=i=>lists.filter(g=>g.includes(i)).length
 return {lists,missing:ids.filter(i=>!count(i)),duplicates:ids.filter(i=>count(i)>1)}
}
export function source(share,a,b){
 const first=(1-share)*a,second=share*b,total=first+second
 return {first,second,total,posterior:total?second/total:null}
}
export function alerts(rate,sensitivity,falseRate){
 const {first,second,posterior}=source(rate,falseRate,sensitivity)
 return {tp:second*10000,fp:first*10000,miss:rate*(1-sensitivity)*10000,tn:(1-rate)*(1-falseRate)*10000,posterior}
}
export const revise=(prior,yes,no)=>source(prior,no,yes).posterior
export function history(prior,tests){
 const trail=[prior]
 for(const [yes,no] of tests){
   const last=trail.at(-1)
   trail.push(last===null?null:revise(last,yes,no))
 }
 return trail
}

function tree(a,b,c){
 const rates=[a,b,c]
 const nodes=['请求','识码','验证','开门']
 let body=''
 for(let i=0;i<4;i++){
   const x=34+i*98
   body+=`<rect x="${x-28}" y="40" width="56" height="32" rx="7" fill="#d2e6da"/>`+label(x,61,nodes[i])
   if(i===3)break
   body+=line(x+28,56,x+70,56)+label(x+49,29,pct(rates[i]))+
    line(x,72,x+28,113,orange)+label(x+30,136,'失败',orange)+label(x+30,157,pct(1-rates[i]),orange)
 }
 return svg(body,'向右为成功，向下为失败。每条边表示到达该节点后的条件概率。',168)
}
function curve(values,marker,alt){
 const point=(p,i)=>[36+298*i/(values.length-1),155-132*p]
 const [x,y]=point(values[marker],marker)
 return svg(line(36,23,36,155)+line(36,155,334,155)+label(17,28,'1')+label(16,160,'0')+
   label(36,179,'0%')+label(333,179,'100%')+label(185,179,alt)+
   `<polyline points="${values.map((p,i)=>point(p,i).join(',')).join(' ')}" stroke="${green}" stroke-width="2.5" fill="none"/>`+
   line(x,155,x,y,orange)+`<circle cx="${x}" cy="${y}" r="5" fill="${orange}"/>`,alt+'与后验概率的关系',190)
}
export function inferenceCourses({toggle,plot}){
 const pc=(key,title,max=100)=>[key,title+' %',0,max]
 const base={share:20,a:1,b:6},share=pc('share','B 占比')
 const rates=[share,pc('a','A 缺陷率',10),pc('b','B 缺陷率',10)]
 const stages={scan:90,auth:80,door:95}
 const steps=[pc('scan','识码'),pc('auth','验证'),pc('door','开门')]
 const model={
  ...independenceModels({toggle,plot,pc,pct,table,outcome,svg,line,label,green,orange}),
  ...jointModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...givenModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...bivariateModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...robotModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...convergenceModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...cltModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...samplingModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...surveyingModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...machiningModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...gofModels({toggle,table,outcome,svg,line,label,green,orange,pct}),
  ...radioModels({toggle,table,outcome,svg,line,label,green,orange,pct}),
  ...imuModels({toggle,table,outcome,svg,line,label,green,orange,pct}),
  ...testingModels({toggle,table,outcome,svg,line,label,green,orange,pct}),
  ...intervalModels({toggle,table,outcome,svg,line,label,green,orange,pct}),
  ...criteriaModels({toggle,table,outcome,svg,line,label,green,orange}),
  ...mleModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...momentModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...transformModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...featureModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...commonModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  ...distributionModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}),
  product:[(q,n)=>{
   const p=[q.scan/100,q.auth/100,q.door/100],v=paths(...p)
   if(n===1)return tree(...p)+outcome('全部成功　'+pct(v[3]),'绿色向右为成功，橙色向下为失败。各百分比是到达该步骤后的通过率或失败率。')
   if(n===2)return ['识码失败','验证失败','开门失败','全部成功'].map((label,i)=>plot(label,v[i],i!==3)).join('')+
     outcome('总失败率　'+pct(1-v[3]),'每次请求只在首次失败处计数。各条路径的概率合计为 100%。')
   const gain=p.map((_,i)=>paths(...p.map((r,j)=>i===j?Math.min(1,r+q.gain/100):r))[3]-v[3])
   return table(['改造项','新成功率','增加百分点'],gain.map((g,i)=>[['识码','验证','开门'][i],pct(v[3]+g),number(g*100)]))+
     outcome('原成功率　'+pct(v[3]),'每次只改善一个环节，提升量按百分点计，单步通过率最高为 100%。')
  },[stages,stages,{gain:5,...stages}],[steps,steps,[['gain','提升量',0,20]]]],
  partition:[(q,n)=>{
   if(n===2){
     const h=q.hour
     const edge=[1,2,0][q.mode],names=['只归晚班','两班都算','两班都不算']
     const left=h*60+(edge===2?1:0),right=1440-h*60-(edge===0?1:0)
     return toggle(q,'mode',names)+mix(left,right)+table(['交接分钟','早班','晚班'],[[h+':00',left,right]])+
       outcome('合计 '+(left+right)+' 分钟　·　'+['漏记','有效划分','重复'][edge],'每天有 1,440 个整分钟读数。绿色为早班，橙色为晚班。')
   }
   const mode=n===1?q.mode:[1,2,3][q.mode]
   const {lists,duplicates,missing}=groups(mode)
   const labels=[['A 线','夜班'],['A 线','B 线'],['日班','夜班'],['A 日','A 夜','B 日','B 夜']][mode]
   return toggle(q,'mode',n===1?['A 线与夜班','按产线','按班次']:['按产线','按班次','交叉分组'])+
    table(['组别','编号','件数'],lists.map((ids,i)=>[labels[i],ids.join(' '),ids.length]))+
    outcome(duplicates.length||missing.length?'重复 '+duplicates.join('、')+'　漏记 '+missing.join('、'):'有效划分 · 12 件各出现一次','1 至 9 号来自 A 线，其余来自 B 线。奇数为日班，偶数为夜班。')
  },[{mode:0},{hour:12,mode:0},{mode:2}],[[],[['hour','交接小时',1,23]],[]]],
  total:[(q,n)=>{
   const s=q.share/100,a=q.a/100,b=q.b/100
   const {first,second,total}=source(s,a,b)
   if(n===2)return plot('随机抽产品',total)+plot('先等选产线',(a+b)/2,true)+outcome('差距　'+number(Math.abs(total-(a+b)/2)*100)+' 个百分点','先等选产线时，两条线权重各半。改变 B 占比，观察哪种抽法受影响。')
   if(n===3)return plot('改善 A 线',first/2+second)+plot('改善 B 线',first+second/2,true)+outcome('原缺陷率　'+pct(total),'分别把一条线的缺陷率减半。条形越短，改造后的总缺陷率越低。')
   return mix(1-s,s)+table(['来源','产量','缺陷率','缺陷数'],[['A 线',10000-q.share*100,pct(a),number(first*10000)],['B 线',q.share*100,pct(b),number(second*10000)]])+
    outcome('总缺陷率　'+pct(total),'绿色为 A 线产量，橙色为 B 线产量。两线缺陷数相加，再除以 10,000。')
  },[base,base,base],[rates,[['share','B 占比 %',1,99]],rates]],
  bayes:[(q,n)=>{
   const s=q.share/100,a=q.a/100,b=q.b/100
   if(n===3)return curve(Array.from({length:101},(_,i)=>source(i/100,a,b).posterior),q.share,'B 线产量占比')+
    outcome('缺陷中 B 线占 '+pct(source(s,a,b).posterior),'两线缺陷率固定为 1% 和 6%。B 占比超过 1/7 时，B 贡献的缺陷更多。')
   const good=n===2&&q.mode===1
   const {first,second,total,posterior}=source(s,good?1-a:a,good?1-b:b)
   return (n===2?toggle(q,'mode',['发现缺陷','检验合格']):'')+
    table(['来源','先验','似然','符合件数'],[['A',pct(1-s),pct(good?1-a:a),number(first*10000)],['B',pct(s),pct(good?1-b:b),number(second*10000)]])+
    mix(first,second)+outcome('B 线后验　'+pct(posterior),total?'在符合观测的 '+number(total*10000)+' 件中重新计算来源占比。绿色为 A，橙色为 B。':'观测概率为零，无法用比值更新。')
  },[base,{...base,mode:0},base],[rates,rates,[share]]],
  falsealarm:[(q,n)=>{
   const f=q.rate/100
   const [s,r]=n===3?[[.98,.05],[.9,.02],[.7,.005]][q.mode]:[q.s/100,q.r/100]
   const {tp,fp,miss,tn,posterior}=alerts(f,s,r)
   if(n===2)return curve(Array.from({length:101},(_,i)=>alerts(i/100,s,r).posterior),q.rate,'故障基准率')+
     plot('检出率',s)+outcome('告警后故障　'+pct(posterior),'模型参数固定为检出率 90%、误报率 2%。横轴改变故障占比。')
   return (n===3?toggle(q,'mode',['宽松','标准','严格']):'')+
    table(['模拟万台','告警','未告警'],[['故障',number(tp),number(miss)],['正常',number(fp),number(tn)]])+
    mix(tp,fp)+outcome('告警后故障　'+pct(posterior),'设定检出率 '+pct(s)+'，误报率 '+pct(r)+'。'+(posterior===null?'没有告警，分母为零。':'绿色为真告警，橙色为误报。表内为期望台数。'))
  },[{rate:1,s:90,r:2},{rate:1,s:90,r:2},{rate:1,mode:1}],
    [[pc('rate','故障率'),pc('s','检出率'),pc('r','误报率',20)],[pc('rate','故障率')],[pc('rate','故障率')]]],
  update:[(q,n)=>{
   const positive=[.8,.2],negative=[.2,.8]
   let controls,tests,names,hint
   if(n===1){
     const keys=['one','two','three']
     controls=keys.map((k,i)=>toggle(q,k,['第'+(i+1)+'次异常','第'+(i+1)+'次正常'])).join('')
     names=keys.map(k=>q[k]?'正常':'异常')
     tests=keys.map(k=>q[k]?negative:positive)
     hint='假定给定设备状态后各次独立。异常在故障组和正常组内分别占 80% 和 20%。'
   }else if(n===2){
     controls=toggle(q,'mode',['独立复测','关联复测','日志副本'])
     tests=[positive,[positive,[.9,.6],[1,1]][q.mode]]
     names=['异常','再异常']
     hint='已知首次异常，第二条异常在故障组和正常组中的条件概率为 '+tests[1].map(pct).join('、')+'。'
   }else{
     controls=toggle(q,'mode',['异常后正常','正常后异常'])
     tests=q.mode?[negative,positive]:[positive,negative]
     names=q.mode?['正常','异常']:['异常','正常']
     hint='给定状态后独立，两个似然比 4 与 1/4 抵消。中间结论不同，最终概率相同。'
   }
   const trail=history(q.prior/100,tests)
   return controls+trail.map((v,i)=>plot(i?i+' · '+names[i-1]:'先验',v,i===tests.length)).join('')+
    outcome('最终故障概率　'+pct(trail.at(-1)),hint)
  },[{prior:10,one:0,two:0,three:1},{prior:10,mode:0},{prior:10,mode:0}],
    Array.from({length:3},()=>[pc('prior','先验')])]
 }
 return Object.fromEntries(series.map(({key,title,labs})=>[key,[title,labs,...model[key]]]))
}
