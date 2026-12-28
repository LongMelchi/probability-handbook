export const handshake=[120,180,200,240,260,280,300,310,360,420]
export function lampRows(mode){
 return Array.from({length:mode===2?8:4},(_,i)=>{
   const a=(i>>1)&1,b=i&1
   return [a,b,mode===2?i>>2:(a^b)^mode]
 })
}
export function binomial(n,p){
 let choose=1
 return Array.from({length:n+1},(_,j)=>{
   if(j)choose=choose*(n-j+1)/j
   return choose*p**j*(1-p)**(n-j)
 })
}
export function gateway(busy){
 const a=.1+.4*busy,b=.05+.35*busy
 return {a,b,joint:(1-busy)*.1*.05+busy*.5*.4}
}
export function backup(a,b,s=1){
 const parallel=1-(1-a)*(1-b)
 return {parallel,serial:a*b,shared:s*parallel,separate:1-(1-s*a)*(1-s*b)}
}

export function independenceModels({toggle,plot,pc,pct,table,outcome,svg,line,label,green,orange}){
 const four=(a,b,x)=>table(['100 段','B','非 B','合计'],[
   ['A',x,a-x,a],['非 A',b-x,100-a-b+x,100-a],['合计',b,100-b,100]])
 const compare=(a,b,x)=>plot('交集概率',x)+plot('概率乘积',a*b,true)+
   outcome(Math.abs(x-a*b)<1e-10?'满足独立等式':'不满足独立等式','交集与乘积相差 '+Number((100*(x-a*b)).toFixed(3))+' 个百分点。')
 const overlap=[['both','重叠段数',0,20]]
 const inputs=['异或灯','同或灯','独立灯']
 const lampMode=q=>toggle(q,'mode',inputs)
 const threshold=[['limit','时限 ms',100,450]]
 const states=['都成功','仅 A 成功','仅 B 成功','都失败']
 const rates=[pc('a','A 成功率'),pc('b','B 成功率')]
 const board=(parallel,power)=>{
   const box=(x,y,text)=>`<rect x="${x-33}" y="${y-17}" width="66" height="34" rx="6" fill="#d3e7da" stroke="${green}"/>`+label(x,y+5,text)
   const wire=parallel?line(8,65,127,65)+line(127,26,127,104)+line(127,26,302,26)+line(127,104,302,104)+line(302,26,302,104)+line(302,65,356,65):line(8,65,356,65)
   return svg(wire+(power?box(65,65,'电源'):'')+(parallel?box(214,26,'A')+box(214,104,'B'):box(118,65,'A')+box(245,65,'B')),power?'共用电源串接并联支路':parallel?'两条支路任一连通即可':'两段必须同时连通',130)
 }
 const model={
  independent:[(q,n)=>{
   if(n===3){
     const a=q.a/100
     return plot('上传',a)+plot('同时发生',a*.3,true)+outcome('P(B | A)　'+pct(a ? .3 : null),a?'模型按独立关系生成，卡顿概率为 30%。':'交集和乘积均为零，条件概率没有定义。')
   }
   const x=q.both
   if(n===2)return four(20,30,x)+compare(.2,.3,x/100)
   return toggle(q,'mode',['全部','上传时','未上传时'])+four(20,30,x)+
    outcome(['全部 100 段','上传 20 段','未上传 80 段'][q.mode]+' · 卡顿率 '+pct([.3,x/20,(30-x)/80][q.mode]),'A 为上传，B 为卡顿。用所选组内的卡顿段数除以该组总段数。')
  },[{mode:0,both:6},{both:6},{a:20}],[[],overlap,[pc('a','上传占比')]]],
  exclusive:[(q,n)=>{
   if(n===3)return plot('交集概率',0)+plot('概率乘积',q.a*.002,true)+
    outcome(q.a?'互斥，不独立':'互斥且独立','B 占 20%，A 与 B 不能同时出现。')
   const x=n===1?[0,6,12][q.mode]:q.both
   return (n===1?toggle(q,'mode',['送风模式','风扇启动','高风速']):'')+four(30,20,x)+
    outcome((x?'不互斥':'互斥')+'　·　'+(x===6?'独立':'不独立'),'A 是制冷模式，B 是观察标签。乘积恒为 6%，同时出现 '+x+' 段。')
  },[{mode:0},{both:6},{a:30}],[[],overlap,[pc('a','A 占比',80)]]],
  mutual:[(q,n)=>{
   const rows=lampRows(q.mode)
   const frequency=ids=>rows.filter(r=>ids.every(i=>r[i])).length/rows.length
   if(n===1)return lampMode(q)+table(['开关 A','开关 B','灯 C'],rows)+outcome(rows.length+' 个等可能结果','1 表示闭合或灯亮，0 表示断开或灯灭。')
   if(n===2)return lampMode(q)+table(['交集','实际','乘积'],[[0,1],[0,2],[1,2],[0,1,2]].map(ids=>[ids.map(i=>'ABC'[i]).join(''),pct(frequency(ids)),pct(.5**ids.length)]))+
    outcome(q.mode===2?'相互独立':'仅两两独立','任意两项同时为 1 的概率均为 25%，再检查最后一行。')
   const selected=rows.filter(([a,b])=>2*a+b===q.pair)
   return lampMode(q)+toggle(q,'pair',['00','01','10','11'])+
    plot('原灯亮率',.5)+plot('给定输入后',selected.filter(r=>r[2]).length/selected.length,true)+
    outcome('已知 A、B 的状态','切换输入组合，观察给定两个状态后灯亮的概率。')
  },[{mode:0},{mode:0},{mode:0,pair:3}],[[],[],[]]],
  bernoulli:[(q,n)=>{
   const bits=handshake.map(t=>Number(q.mode?t>q.limit:t<=q.limit)),count=bits.reduce((a,b)=>a+b)
   const cells=bits.map((bit,i)=>{
     const x=6+i%5*72,y=8+Math.floor(i/5)*65
     return `<rect x="${x}" y="${y}" width="62" height="56" rx="6" fill="${bit?'#d3e7da':'#f4dece'}" stroke="${q.id===i+1?green:'none'}" stroke-width="3"/>`+label(x+31,y+21,handshake[i]+'')+label(x+31,y+45,bit+'',bit?green:orange)
   }).join('')
   return (n===2?toggle(q,'mode',['达标记 1','超时记 1']):'')+svg(cells,'每格上方为毫秒数，下方为零一编码',140)+
    outcome('P(X = 1)　'+count+' / 10 = '+pct(count/10),n===3?'选中第 '+q.id+' 条，耗时 '+handshake[q.id-1]+' ms，观测值 X = '+bits[q.id-1]+'。':'上排数字为毫秒数，下排为编码。耗时等于时限也算达标。')
  },[{limit:300},{limit:300,mode:0},{limit:300,id:8}],[threshold,threshold,[['id','记录编号',1,10]]]],
  repeated:[(q,n)=>{
   const p=q.p/100
   if(n===3)return plot('独立重试',1-(1-p)**q.n)+plot('整段同状态',p,true)+
    outcome('至少送达一次','每轮的边缘成功率相同。若整段要么全通、要么全断，增加发送次数没有增益。')
   const mass=binomial(q.n,p)
   const active=i=>[i===q.k,i>=q.k,i<=q.k][q.mode]
   const width=330/mass.length
   const bars=mass.map((v,i)=>{
     const x=18+i*width
     return `<rect x="${x+2}" y="${152-v*140}" width="${width-4}" height="${140*v}" fill="${active(i)?green:'#c7cfc6'}"/>`+label(x+width/2,173,''+i)
   }).join('')
   return (n===2?toggle(q,'mode',['恰好','至少','至多']):'')+
    svg(bars+line(16,152,350,152)+label(182,198,'送达次数'),'绿色柱所对应的概率相加',205)+
    outcome(['恰好','至少','至多'][q.mode]+q.k+' 次　'+pct(mass.reduce((s,v,i)=>s+(active(i)?v:0),0)),q.k>q.n?'门槛超出发送次数，按可行结果求和。':'绿色柱对应目标事件。每次独立，成功概率相同。')
  },[{n:5,p:80,k:4,mode:0},{n:5,p:80,k:4,mode:1},{n:5,p:80}],
    [[['n','发送次数',1,12],pc('p','送达率'),['k','目标 k',0,12]],[pc('p','送达率'),['k','目标 k',0,5]],[['n','发送次数',1,12],pc('p','送达率')]]],
  complements:[(q,n)=>{
   const a=q.a/100,b=q.b/100
   const expected=[a*b,a*(1-b),(1-a)*b,(1-a)*(1-b)]
   if(n===2)return toggle(q,'mode',states)+plot('交集',expected[q.mode])+outcome(
     pct(q.mode<2?a:1-a)+' × '+pct(q.mode%2?1-b:b)+' = '+pct(expected[q.mode]),'选择要取补的事件。原始成功率为 90% 和 80%。')
   const d=q.fail/100
   const actual=n===3?[.7+d,.2-d,.1-d,d]:expected
   return table(['写入结果','实际','独立时'],states.map((s,i)=>[s,pct(actual[i]),pct(expected[i])]))+
    outcome('至少一路成功　'+pct(1-actual[3]),n===3?'单路成功率固定为 90%、80%。只有共同失败为 2% 时才独立。':'两路写入相互独立，四项之和为 100%。')
  },[{a:90,b:80},{a:90,b:80,mode:3},{a:90,b:80,fail:6}],[rates,[],[pc('fail','同时失败',10)]]],
  condind:[(q,n)=>{
   if(n===3){
     const keep=q.mode===1
     return toggle(q,'mode',['全部记录','至少一台超时'])+table(['A 超时','B 超时','同时'],keep?[['2/3','2/3','1/3']]:[['1/2','1/2','1/4']])+
      compare(keep?2/3:.5,keep?2/3:.5,keep?1/3:.25)
   }
   const {a,b,joint}=gateway(n===1?[0,1,.2][q.mode]:q.busy/100)
   return (n===1?toggle(q,'mode',['空闲','繁忙','混合']):'')+table(['A 超时','B 超时','同时'],[[pct(a),pct(b),pct(joint)]])+compare(a,b,joint)
  },[{mode:2},{busy:20},{mode:0}],[[],[pc('busy','繁忙占比')],[]]],
  reliability:[(q,n)=>{
   const a=q.a/100,b=q.b/100,s=q.s/100
   const {serial,parallel,shared,separate}=backup(a,b,s)
   if(n===1)return toggle(q,'mode',['串联','并联'])+board(q.mode,false)+
     outcome('系统可靠度　'+pct(q.mode?parallel:serial),q.mode?'至少一条路径可用。两条支路独立。':'两个单元必须都可用。两单元独立。')
   if(n===2)return board(true,true)+plot('共用电源',shared)+plot('各自供电',separate,true)+
     outcome('可靠度差　'+Number(((separate-shared)*100).toFixed(3))+' 个百分点','框图为共用电源方案。各自供电时，两个电源独立且可靠度相同。')
   const r=i=>s*(1-(1-a)**i)
   return plot('共用电源',s)+plot('系统可靠度',r(q.n),true)+outcome('再加一路增益　'+Number(((r(q.n+1)-r(q.n))*100).toFixed(6))+' 个百分点','各支路内部成功率相同，独立于彼此及共用电源。电源失效时全部支路失效。')
  },[{a:90,b:80,mode:0},{a:90,b:80,s:95},{n:2,a:90,s:95}],
    [rates,[...rates,pc('s','电源')],[['n','并联路数',1,8],pc('a','单路'),pc('s','电源')]]]
 }
 return model
}
