// Input values in volts. The sampling experiment draws one record uniformly.
export const volts=[.2,.6,1.1,1.3,1.8,2.1,2.4,2.6,2.9,3.7]
export const code=v=>Math.floor(v) // 0 <= v < 4
const codes=volts.map(code)
const ks=[0,1,2,3]
export const masses=ks.map(k=>codes.filter(c=>c===k).length/codes.length)
export const cumulative=(p,x,left=false)=>p.reduce((s,v,i)=>s+((left?i<x:i<=x)?v:0),0)
export const noisePDF=(x,a=1)=>Math.max(0,a-Math.abs(x))/(a*a)
export const noiseCDF=(x,a=1)=>.5+Math.sign(x)*.5*(1-Math.max(0,1-Math.abs(x)/a)**2)
export const timeCDF=t=>(Math.min(4,Math.max(0,t))/4)**2
export const stamp=ks.map(k=>timeCDF(k+1)-timeCDF(k))
export function clippedCDF(x,c,left=false){
 if(x< -c || (left&&x===-c))return 0
 if(x>c || (!left&&x===c))return 1
 return noiseCDF(x)
}
// Endpoints are (a,b], [a,b], (a,b), [a,b) respectively.
const names=['(a, b]','[a, b]','(a, b)','[a, b)']
export function interval(F,a,b,mode){
 if(a>b)return 0
 return Math.max(0,F(b,mode>=2)-F(a,mode%2===1))
}
const limits=(a,b,mode)=>names[mode].replace('a',a).replace('b',b)
const num=x=>Number(x.toFixed(5))
const grid=(start,end,n=80)=>Array.from({length:n+1},(_,i)=>start+(end-start)*i/n)

export function distributionModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}){
 const point=(x,y,open=false,c=green)=>`<circle cx="${x}" cy="${y}" r="4.6" stroke="${c}" stroke-width="2" fill="${open?'#fffdf7':c}"/>`
 const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}"/>`
 const trace=(coords,color=green,area=false)=>`<polyline points="${coords.map(p=>p.join(',')).join(' ')}" fill="${area?'#c1ded2':'none'}" stroke="${color}" stroke-width="${area?0:2.5}"/>`
 function chart(lo,hi,max,ticks,title,draw){
   const x=t=>40+305*(t-lo)/(hi-lo),y=v=>169-130*v/max
   const axes=line(40,39,40,169,'#9caea4')+line(40,169,345,169,'#9caea4')+
     label(182,18,title)+label(18,44,''+Number(max.toFixed(2)))+label(19,172,lo===-1&&title.startsWith('输入')?'−1':'0')+
     ticks.map(v=>line(x(v),169,x(v),173,'#9caea4')+label(x(v),192,''+num(v))).join('')
   return svg(axes+draw(x,y),title,201)
 }
 function bars(p,active,title='各码概率'){
   return chart(-.5,3.5,1,ks,title,(x,y)=>p.map((v,i)=>{
     const c=active(i)?orange:green
     return rect(x(i)-22,y(v),44,169-y(v),c)+label(x(i),y(v)-7,pct(v),c)
   }).join(''))
 }
 function staircase(p,t,wrong=false){
   return chart(-.7,3.7,1,ks,'累计概率 F(x)',(x,y)=>{
     let s=0,path=line(x(-.7),y(0),x(0),y(0))
     p.forEach((v,k)=>{
       const before=s
       s+=v
       path+=line(x(k),y(s),x(k===3?3.7:k+1),y(s))+point(x(k),y(before),!(wrong&&k===2))+point(x(k),y(s),wrong&&k===2)
     })
     if(t!=null){
       const v=cumulative(p,t)
       path+=line(x(t),y(0),x(t),y(v),orange)+point(x(t),y(v),false,orange)
     }
     return path
   })
 }
 function records(active){
   return svg(volts.map((u,i)=>{
     const x=4+i%5*72,y=4+Math.floor(i/5)*79,yes=active(i)
     return rect(x,y,65,72,yes?'#f4decd':'#dce9df')+
      label(x+32,y+18,'#'+(i+1))+label(x+32,y+40,u+' V')+label(x+32,y+61,'码 '+codes[i],yes?orange:green)
   }).join(''),'每格显示编号、电压和输出码，橙色为所选记录',164)
 }
 function noise(a,height,d){
   const top=Math.max(1,height)
   return chart(-a,a,top,[-a,0,a],'噪声密度 · 1/mV',(x,y)=>{
     const u=Math.min(a,d),v=height*(1-u/a)
     return trace([[x(-u),169],[x(-u),y(v)],[x(0),y(height)],[x(u),y(v)],[x(u),169]],green,true)+
      trace([[40,169],[x(0),y(height)],[345,169]])+
      [-u,u].map(t=>line(x(t),169,x(t),y(v),orange)).join('')
   })
 }
 const quant=[['k','目标码',0,3]],clock=[['t','时刻 ms',0,4]]
 const threshold=[['k','门槛码',0,3]]
 const clip=[['c','限幅 ×0.1',1,10]]
 const probRow=()=>table(['码值',...ks],[['概率',...masses.map(pct)],['累计',...ks.map(i=>pct(cumulative(masses,i)))]])
 const band=(q,a,b,F)=>toggle(q,'mode',names)+outcome('P'+limits(a,b,q.mode)+' = '+pct(interval(F,a,b,q.mode)),
   '上界用 '+(q.mode>=2?'F(b−)':'F(b)')+'，下界减去 '+(q.mode%2?'F(a−)':'F(a)')+'。')
 const model={
  variable:[(q,n)=>{
    if(n===1){
      const i=q.id-1,k=codes[i]
      return records(j=>j===i)+outcome('记录 '+q.id+' · '+volts[i]+' V → 码 '+k,'事件 X ≥ 2 的指示值为 '+Number(k>=2)+'。每个编号被抽中的概率都是 10%。')
    }
    if(n===2){
      const u=q.v/100,k=code(u)
      return chart(0,4,3,[0,1,2,3,4],'输入 V → 输出码',(x,y)=>ks.map(j=>
        line(x(j),y(j),x(j+1),y(j))+point(x(j),y(j))+point(x(j+1),y(j),true)).join('')+
        line(x(u),169,x(u),y(k),orange)+point(x(u),y(k),false,orange))+
        outcome(u.toFixed(2)+' V → 码 '+k,'输入范围 ['+k+', '+(k+1)+') V，实心点包含，空心点排除。')
    }
    const ids=codes.flatMap((c,i)=>c===q.k?[i+1]:[])
    return records(i=>codes[i]===q.k)+outcome('X = '+q.k+' · 编号 '+ids.join('、'),'共 '+ids.length+' 条，事件概率为 '+pct(masses[q.k])+'。')
  },[{id:6},{v:200},{k:2}],[[['id','采样编号',1,10]],[['v','输入 ×10mV',0,399]],quant]],
  pmf:[(q,n)=>{
    if(n===1)return bars(masses,i=>i===q.k)+outcome('码 '+q.k+' · '+pct(masses[q.k]),'共 10 条记录，四个码出现次数依次为 2、3、4、1。')
    if(n===2){
      const p=q.mode?[.2,.3,.6,-.1]:[2,3,4,1].map(v=>v*q.c/100)
      return toggle(q,'mode',['比例权重','负数反例'])+table(['码值',...ks],[['概率',...p.map(pct)]])+
        outcome('总和 '+pct(p.reduce((a,b)=>a+b))+' · '+(q.mode?'存在负数':q.c===10?'合法分布律':'未归一化'),q.mode?'总和等于 1 仍不够。负数反例使用固定表，滑块仅对比例权重有效。':'四项权重为 2c、3c、4c、c。')
    }
    return bars(masses,i=>i>=q.k)+outcome('P(X ≥ '+q.k+') = '+pct(1-cumulative(masses,q.k,true)),'橙色为触发告警的码值。每个可能值只计一次。')
  },[{k:2},{c:10,mode:0},{k:2}],[quant,[['c','系数 c %',0,20]],threshold]],
  density:[(q,n)=>{
    const a=q.a/10,h=n===2?q.h/10:1/a,d=n===3?q.d/100:a
    if(n===1)return noise(a,h,a)+outcome('峰值 '+num(h)+' /mV · 面积 1','支持集为 [−'+a+', '+a+'] mV。改变宽度时高度自动归一化。')
    if(n===2)return noise(a,h,a)+outcome('面积 '+num(a*h)+' · '+(q.h*q.a===100?'合法密度':'未归一化'),'底边长 '+num(2*a)+' mV。底乘高除以二应为 1。')
    const v=noiseCDF(d,a)-noiseCDF(-d,a)
    return noise(a,h,d)+outcome('P(|N| ≤ '+d+') = '+pct(v),'绿色为容差内的概率，两侧超限概率合计 '+pct(1-v)+'。横轴单位为 mV。')
  },[{a:10},{a:10,h:10},{a:10,d:25}],[[['a','半宽 ×0.1',5,20]],[['h','峰高 ×0.1',0,20]],[['d','容差 ×10μV',0,120]]]],
  cdf:[(q,n)=>{
    if(n===3){
      const p=[masses,[.2,.3,-.1,.6],masses,[.2,.3,.4,.05]][q.mode]
      return toggle(q,'mode',['合法','下降','断点错误','总量不足'])+staircase(p,null,q.mode===2)+
       outcome(['通过检查','违背单调性','不满足右连续','右端极限只有 95%'][q.mode],['实心点表示函数取值，右侧平台包含该点。','在 2 处从 0.5 降到了 0.4。','在 2 处取 0.5，右侧却从 0.9 开始。','最后一个平台必须达到 1。'][q.mode])
    }
    const t=n===1?q.t/10:q.k,r=cumulative(masses,t),l=cumulative(masses,t,true)
    return staircase(masses,t)+outcome('F('+t+') = '+pct(r),n===1?'橙点对应 X ≤ '+t+'，越过一个码值才会增加概率。':'左极限 '+pct(l)+'，跳跃量 '+pct(r-l)+'，恰好等于该码概率。')
  },[{t:20},{k:2},{mode:0}],[[['t','门槛 ×0.1',-5,35]],quant,[]]],
  convert:[(q,n)=>{
    if(n===1){
      const r=cumulative(masses,q.k),l=cumulative(masses,q.k,true)
      return staircase(masses,q.k)+probRow()+outcome('还原码 '+q.k+' 的概率　'+pct(r-l),pct(r)+' − '+pct(l)+'。离散分布取跳跃量。')
    }
    if(n===2){
      const t=q.t
      return chart(0,4,.5,[0,1,2,3,4],'触发密度 · 1/ms',(x,y)=>trace([[40,169],[x(t),y(t/8)],[x(t),169]],green,true)+line(40,169,345,39)+line(x(t),169,x(t),y(t/8),orange))+
       outcome('F('+t+') = '+pct(timeCDF(t)),'从 0 积到 '+t+' ms。阴影面积等于截止此时已经触发的概率。')
    }
    const h=q.h/100,slope=(timeCDF(2+h)-timeCDF(2))/h
    return chart(0,4,1,[0,1,2,3,4],'采样时刻分布函数',(x,y)=>trace(grid(0,4).map(t=>[x(t),y(timeCDF(t))]))+
      line(x(1.5),y(.25-.5*slope),x(4),y(.25+2*slope),orange)+[2,2+h].map(t=>point(x(t),y(timeCDF(t)),false,orange)).join(''))+
      outcome('割线斜率 '+Number(slope.toFixed(6))+' /ms','从 2 到 '+num(2+h)+' ms。随 h 缩小，斜率趋近密度 0.25 /ms。')
  },[{k:2},{t:2},{h:100}],[quant,clock,[['h','步长 ×10μs',1,100]]]],
  interval:[(q,n)=>{
    if(n===1)return bars(masses,i=>interval((x,left)=>Number(left?i<x:i<=x),1,2,q.mode)>0)+band(q,1,2,(x,left)=>cumulative(masses,x,left))
    if(n===2)return band(q,1,3,timeCDF)+table(['时间戳',...ks],[['概率',...stamp.map(p=>p*16+'/16')]])+
      outcome('整毫秒记录　'+pct(interval((x,left)=>cumulative(stamp,x,left),1,3,q.mode)),'上方为真实时刻 T，下方为 K = floor(T)。同样的端点约定，连续时刻和整毫秒记录可能不同。')
    const edge=stamp[2],lo=stamp[0]+stamp[1],hi=1-lo
    const weights=[lo,lo+edge,lo],right=[hi,hi,hi-edge]
    return toggle(q,'mode',['只归右窗','两窗都算','两窗都漏'])+
      plot('左窗',weights[q.mode])+plot('右窗',right[q.mode],true)+
      outcome('合计　'+pct(weights[q.mode]+right[q.mode]),'第 2 毫秒读数占 5/16。'+['每条恰好分给一个窗口。','该读数被重复计入。','该读数没有归入任何窗口。'][q.mode])
  },[{mode:0},{mode:0},{mode:0}],[[],[],[]]],
  mixed:[(q,n)=>{
    const c=q.c/10,tail=noiseCDF(-c)
    if(n===1){
      return chart(-1,1,1,[-1,0,1],'输入 x → 输出 y（mV）',(x,y)=>{
        const v=t=>104-65*t
        return rect(40,39,x(-c)-40,130,'#f3dfcf')+rect(x(c),39,345-x(c),130,'#f3dfcf')+
         line(40,104,345,104,'#acb7ac')+trace([[-1,-c],[-c,-c],[c,c],[1,c]].map(([u,t])=>[x(u),v(t)]))
      })+outcome('限幅 ±'+c+' mV · 单侧饱和 '+pct(tail),'橙色区间内不同的输入被映射到同一个端点。')
    }
    if(n===2)return chart(-1.2*c,1.2*c,1,[-c,c],'限幅输出的分布函数',(x,y)=>
      line(40,169,x(-c),169)+trace(grid(-c,c).map(t=>[x(t),y(noiseCDF(t))]))+
      line(x(c),39,345,39)+(tail?point(x(-c),169,true)+point(x(c),y(1-tail),true):'')+point(x(-c),y(tail))+point(x(c),39))+
      outcome('左右跳跃各 '+pct(tail),tail?'中间连续部分占 '+pct(1-2*tail)+'。实心点表示函数取值，空心点表示左极限。':'限幅范围覆盖所有输入，端点不再累积概率，分布函数处处连续。')
    return band(q,-c,c,(x,left)=>clippedCDF(x,c,left))+
     table(['左端','连续部分','右端'],[[pct(tail),pct(1-2*tail),pct(tail)]])
  },[{c:5},{c:5},{c:5,mode:0}],[clip,clip,clip]]
 }
 return model
}
