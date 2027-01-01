import {chiPDF} from './surveying-math.mjs'
import {sum,link,faults,production,fit,faultFit,independence,draw,simulate} from './gof-math.mjs'
const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const f=x=>Number(x.toFixed(4)),pv=x=>x<.00001?'&lt; 0.00001':Number(x.toFixed(6))
const names=['按时','迟到','未到']
const bins=k=>seq(k+1,i=>i===k?i+'+':String(i))
const move=['d','转为未到',0,20]
const scenario=d=>fit([970,20-d,10+d],link)
const color='#47669e'
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="1"/>'
const path=(pts,c)=>'<polyline stroke-width="2" stroke="'+c+'" fill="none" points="'+pts.map(p=>p.map(f).join(',')).join(' ')+'"/>'
const seed=q=>'<div class="actions"><button data-series="seed:'+(q.seed+1)+'">换一轮仿真</button></div>'
export function gofModels({toggle,table,outcome,svg,label,line,green,orange,pct}){
 const records=q=>toggle(q,'mode',['记录 A','记录 B'])
 function bars(v,titles,parts=false){
  const a=parts?v.parts:v.obs,b=parts?[]:v.expected
  const peak=Math.max(1,...a,...b),w=340/a.length,Y=y=>145-101*y/peak
  return svg(label(182,16,parts?'各组对 Q 的贡献':'绿色为观测 · 橙色为期望')+
   a.map((x,i)=>{
    const c=12+(i+.5)*w,width=Math.min(26,w*.32)
    return rect(c-width,Y(x),parts?2*width:width,145-Y(x),parts&&x===peak?orange:green)+
     (parts?'':rect(c,Y(b[i]),width,145-Y(b[i]),orange))+
     label(c,165,titles[i])+label(c,Y(Math.max(x,b[i]||0))-6,parts?+x.toFixed(2):x)
   }).join('')+line(12,145,352,145),parts?'卡方分组贡献':'各类观测与期望频数',175)
 }
 const cells=(v,labels)=>table(['类别','观测','期望','贡献'],labels.map((s,i)=>[s,v.obs[i],f(v.expected[i]),f(v.parts[i])]))
 const verdict=v=>outcome('Q = '+f(v.q)+'，自由度 '+v.df+'，p '+(v.p<.00001?'':'= ')+pv(v.p),
  v.sparse?'有期望数低于 5，近似值仅作对照。请检查分组或模拟校准。':'右尾临界值 '+f(v.cut)+'，'+(v.reject?'拒绝':'不拒绝')+'原假设。')
 function distribution(v,stats=[]){
  const xmax=Math.max(14,v.cut+3),X=x=>16+x*332/xmax,Y=y=>150-y*205
  let g=label(182,16,'χ²('+v.df+') · '+(stats.length?'绿色为模拟频率密度':'橙色为拒绝域'))
  if(stats.length){
   const bins=Array(28).fill(0),step=xmax/28
   for(const x of stats)if(x<xmax)bins[Math.floor(x/step)]++
   g+=bins.map((b,i)=>rect(X(i*step),Y(b/stats.length/step),10,150-Y(b/stats.length/step),green)).join('')
  }else{
   g+=seq(120,i=>{const x=v.cut+(xmax-v.cut)*i/120,y=Y(chiPDF(x,v.df));return rect(X(x),y,2,150-y,orange)}).join('')
  }
  return svg(g+path(seq(181,i=>[X(xmax*i/180),Y(chiPDF(xmax*i/180,v.df))]),stats.length?orange:green)+
   line(16,150,348,150)+line(X(v.cut),150,X(v.cut),110,orange)+label(X(v.cut),169,f(v.cut),orange)+
   line(X(Math.min(xmax,v.q)),150,X(Math.min(xmax,v.q)),30,color)+label(182,190,'观测 '+f(v.q)+(v.q>xmax?' → 图外':''),color),
   '卡方参考分布、临界点与观测值',198)
 }
 const gofcounts=labs(
  [{d:10,mode:0},[move],q=>{
   const v=scenario(q.d)
   const a=q.mode?fit([970,30],[.97,.03]):v
   return toggle(q,'mode',['三类交付','合并失败'])+bars(a,q.mode?['按时','失败']:names)+
    table(['去向','观测数','模型期望'],a.obs.map((x,i)=>[(q.mode?['按时','失败']:names)[i],x,a.expected[i]]))+
    outcome('按时交付 97%，失败 3%','其中迟到 '+(20-q.d)+' 包，未到 '+(10+q.d)+' 包。合并后看不见内部变化。')
  }],
  [{n:125},[['n','发送总数',10,1500]],q=>
   table(['类别','模型概率','期望数'],names.map((s,i)=>[s,pct(link[i]),f(q.n*link[i])]))+
   outcome('期望总数 '+q.n,'若要求每格期望至少为 5，最小一类占 1%，总数至少需要 500。不要对每格单独取整。')],
  [{n:1000,seed:7401},[['n','每批包数',100,2000]],q=>{
   const v=fit(draw(q.n,q.seed),link)
   return seed(q)+bars(v,names)+table(['分类','观测','期望','偏差'],names.map((s,i)=>[s,v.obs[i],f(v.expected[i]),f(v.obs[i]-v.expected[i])]))+
    outcome('种子 '+q.seed+' · 共 '+q.n+' 包','三格偏差之和为 0。独立的是各次发送，固定总数下的三个计数相互制约。')
  }])
 const gofpearson=labs(
  [{d:10},[move],q=>{
   const v=scenario(q.d)
   return bars(v,names,true)+cells(v,names)+outcome('Q = '+f(v.q),'迟到残差 '+f(v.residual[1])+'，未到残差 '+f(v.residual[2])+'。平方前的正负号记录偏离方向。')
  }],
  [{n:10,a:5},[['n','总数 百包',5,40],['a','显著水平 %',1,10]],q=>{
   const v=fit([97*q.n,q.n,2*q.n],link,0,q.a/100)
   return distribution(v)+verdict(v)+'<p>n = '+100*q.n+'，观测比例 97%、1%、2%，α = '+q.a+'%。</p>'
  }],
  [{d:5,seed:7402},[move],q=>{
   const v=scenario(q.d),s=simulate(v,q.seed)
   return seed(q)+distribution(v,s.stats)+outcome('模拟 p = '+pv(s.p)+'，近似 p '+(v.p<.00001?'':'= ')+pv(v.p),
    '独立模拟 1000 批，'+s.exceed+' 批的 Q 至少达到 '+f(v.q)+'。模拟值用加一修正，种子 '+q.seed+'。')
  }])
 const gofgroups=labs(
  [{k:6},[['k','尾组起点',3,6]],q=>{
   const v=faultFit(faults[0],q.k,1)
   return bars(v,bins(q.k))+cells(v,bins(q.k))+outcome('尾组 ≥ '+q.k+'，最小期望 '+f(Math.min(...v.expected)),
    '固定 λ = 1。'+(v.sparse?'仍有稀疏组，可向左合并。':'每格期望达到 5。保留的类别越少，越难分辨尾内结构。'))
  }],
  [{mode:0,k:4},[['k','尾组起点',3,6]],q=>{
   const v=faultFit(faults[0],q.k,q.mode?null:1)
   return toggle(q,'mode',['外部指定','本表估计'])+cells(v,bins(q.k))+
    '<p>λ = '+f(v.lambda)+'，自由度 '+(q.k+1)+' − 1 − '+q.mode+' = '+v.df+'</p>'+verdict(v)
  }],
  [{mode:0},[],q=>{
   const [k,r]=[[5,1],[5,0],[4,1]][q.mode],field='pick'+q.mode
   return toggle(q,'mode',['任务一','任务二','任务三'])+outcome('合并后 '+k+' 类，'+(r?'用分组表估计 λ':'外部已知 λ'),'期望数充分，选择参考卡方分布的自由度。')+
    toggle(q,field,['2','3','4','5'])+(q[field]==null?'':outcome(q[field]+2===k-1-r?'回答正确':'再检查约束数',k+' − 1 − '+r+' = '+(k-1-r)))
  }])
 const gofpoisson=labs(
  [{mode:0,l:12},[['l','试选 λ × 10',4,20]],q=>{
   const xs=faults[q.mode],best=faultFit(xs),now=faultFit(xs,4,q.l/10)
   const ll=v=>sum(v.obs.map((x,i)=>x*Math.log(v.expected[i]/400)))
   return records(q)+bars(now,bins(4))+table(['参数来源','λ','对数似然¹'],[['试选',q.l/10,f(ll(now))],['分组估计',f(best.lambda),f(ll(best))]])+
    '<small>¹ 省略相同常数。柱图随试选值变化，右尾包含全部四次及以上的小时。</small>'
  }],
  [{mode:1},[],q=>{
   const v=faultFit(faults[q.mode]),j=v.parts.indexOf(Math.max(...v.parts))
   return records(q)+bars(v,bins(4),true)+cells(v,bins(4))+verdict(v)+
    '<p>估计 λ = '+f(v.lambda)+'，贡献最大的是 '+bins(4)[j]+' 次组。α = 5%。</p>'
  }],
  [{mode:0,seed:7404},[],q=>{
   const v=faultFit(faults[q.mode]),s=simulate(v,q.seed,600,true)
   return records(q)+seed(q)+distribution(v,s.stats)+outcome('重拟合 p = '+pv(s.p)+' · '+s.exceed+' / 600 次达到观测值',
    '从拟合模型生成 600 张表，保持 4+ 尾组，每张重新估计 λ。加一修正后最小可报 1/601，种子 '+q.seed+'。')
  }])
 const goftable=labs(
  [{d:10,mode:0},[['d','合格偏移',0,12]],q=>{
   const d=q.d,b=Math.round(.2*d)
   const rows=[[80+d,10-b,10-d+b],[80-d,10+b,10+d-b]],v=independence(rows)
   const data=q.mode?v.expected:v.obs
   return toggle(q,'mode',['观察频数','独立期望'])+table(['产线','合格','返修','报废','合计'],[['甲',...data.slice(0,3),100],['乙',...data.slice(3),100],['合计',...v.C,200]])+
    outcome('观测 Q = '+f(v.q)+'，偏移 '+d+' 件',q.mode?'期望数只由行列合计决定，合计固定时不变。':'保持各行各列合计不变，调节甲线合格数相对 80 的偏移。')
  }],
  [{mode:0},[],q=>{
   const v=independence(q.mode?production.map(row=>[row[0],row[1]+row[2]]):production)
   const labels=q.mode?['甲合','甲差','乙合','乙差']:['甲合','甲修','甲废','乙合','乙修','乙废']
   return toggle(q,'mode',['三档质检','合并不良'])+bars(v,labels,true)+cells(v,labels)+verdict(v)+
    '<p>克拉默 V = '+f(v.V)+'。'+(q.mode?'差代表返修和报废的合计。':'修为返修，废为报废。')+'</p>'
  }],
  [{mode:0},[],q=>{
   const field='answer'+q.mode
   const prompts=['1000 个包的三类交付比例是否符合 97%、2%、1%？','400 个小时的设备故障数是否符合未知率的泊松模型？','200 件产品的产线与三档质检结果是否独立？']
   const hints=['比例事先给定，Q = 15，自由度 2，拒绝该构成。','记录 A 的五类计数需先拟合 λ，自由度 3，未拒绝泊松模型。','期望由行列合计确定，Q = 16.1，自由度 2，检出关联。']
   return toggle(q,'mode',['链路','设备','产线'])+'<p>'+prompts[q.mode]+'</p>'+
    toggle(q,field,['独立性检验','指定比例拟合','估参后拟合'])+
    (q[field]==null?'':outcome(q[field]===[1,2,0][q.mode]?'选对了':'再看期望数从何而来',hints[q.mode]))
  }])
 return {gofcounts,gofpearson,gofgroups,gofpoisson,goftable}
}
