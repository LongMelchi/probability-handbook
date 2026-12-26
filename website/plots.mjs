import {pdf,cdf,bins} from './math.mjs'

const green='#10634e',orange='#bc541b'
const round=x=>+x.toFixed(2)
const line=(x,y,u,v,color='#b7c3b7',dashed=false)=>`<path d="M${x} ${y} L${u} ${v}" stroke="${color}" ${dashed?'stroke-dasharray="4 4"':''}/>`
const label=(x,y,t,align='middle',color='#43594d')=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${align}">${t}</text>`
const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="5.5" fill="${orange}" stroke="#faf8f2" stroke-width="2"/>`
function curve(a,b,X,Y,fun){
 return Array.from({length:221},(_,i)=>{
   const x=a+(b-a)*i/220
   return round(X(x))+' '+round(Y(fun(x)))
 }).join(' ')
}
export function plot(n,state,data,a,b){
 const {m,s,h,x}=state
 const bars=n===1?bins(data,h):[]
 let radius=[2,3,4].includes(n)?6:3.8*s
 if(n===1)radius=Math.max(radius,...bars.flatMap(v=>[Math.abs(v.x-m),Math.abs(v.x+h-m)]))
 if(n===7)radius=Math.max(3.8*s,Math.abs(m)+b+.15)
 if(n===5)radius=Math.max(radius,Math.abs(m-a)*1.2,Math.abs(m-b)*1.2)
 const center=[2,3,4].includes(n)?0:m
 const lo=center-radius,hi=center+radius
 const double=[4,5].includes(n),H=double?300:n===7?300:222
 const max=Math.max(.42*(n===2?1:0),pdf(m,m,s),...bars.map(v=>v.height))*1.1
 const px=v=>48+478*(v-lo)/(hi-lo)
 function axes(base,height,limit,type){
   const yy=v=>base-height*v/limit
   const fx=type==='cdf'?t=>cdf(t,m,s):t=>pdf(t,m,s)
   let g=''
   for(let j=1;j<=2;j++){
     const y=base-height*j/2
     g+=line(48,y,526,y,'#cbd2c7',true)+label(40,y+4,round(limit*j/2),'end')
   }
   g+=line(48,base-height-4,48,base)+line(48,base,526,base)
   for(let j=0;j<=6;j++){
     const t=lo+(hi-lo)*j/6,u=px(t)
     g+=line(u,base,u,base+5)+label(u,base+20,round(type==='z'?(t-m)/s:t))
   }
   const z=type==='z'
   const yPdf=v=>yy(z?v*s:v)
   if(n===1){
     g+=bars.map(v=>`<rect x="${px(v.x)}" y="${yy(v.height)}" width="${px(v.x+h)-px(v.x)}" height="${base-yy(v.height)}" fill="#d88751" opacity=".56" stroke="#faf8f2"/>`).join('')
   }else if(n!==2&&type!=='cdf'){
     const shade=(p,q)=>`<path d="M${px(p)} ${base} L${curve(p,q,px,yPdf,fx)} L${px(q)} ${base}Z" fill="${orange}" fill-opacity=".22"/>`
     g+=n===7?shade(lo,a)+shade(b,hi):shade(n===4?lo:a,b)
   }
   g+=`<path d="M${curve(lo,hi,px,yPdf,fx)}" fill="none" stroke="${green}" stroke-width="2.5"/>`
   const boundaries=n===1?[]:n===2?[m]:n===4?[x]:[a,b]
   for(const t of boundaries){
     const u=px(t),v=yPdf(fx(t))
     if(type==='cdf')g+=line(48,v,u,v,orange,true)
     g+=line(u,v,u,base,orange,true)+dot(u,v)
   }
   const symbol=type==='cdf'?'F(x)':z?'φ(z)':n===7?'f(e)':'f(x)'
   return g+label(54,base-height+15,symbol,'start',green)
 }
 let drawing=axes(double?115:185,double?100:165,max,'pdf')
 if(n===4)drawing+=axes(266,100,1,'cdf')
 if(n===5)drawing+=axes(266,100,max*s,'z')
 if(n===7){
   const tail=data.slice(-30)
   const extent=Math.max(3*s,...tail.map(v=>Math.abs(v-m)))
   const points=tail.map((v,i)=>[52+i*470/29,267-(v-m)*24/extent])
   drawing+=label(48,228,'最近 '+tail.length+' 次测量 · 最新读数 '+(25+tail.at(-1)).toFixed(2)+' ℃','start')
   drawing+=line(48,267,526,267,'#cbd2c7',true)
   drawing+=`<polyline points="${points.join(' ')}" fill="none" stroke="${green}" stroke-width="1.5"/>`
   drawing+=points.map(([u,v],i)=>`<circle cx="${u}" cy="${v}" r="2.8" fill="${Math.abs(tail[i])>b?orange:green}"/>`).join('')
 }
 const legends=[null,['理论密度','样本频率密度'],['正态密度','均值'],['概率密度','区间面积'],['密度 / 分布函数','累计概率'],['原尺度 / 标准尺度','相同概率'],['概率密度','覆盖范围'],['误差密度 · 横轴 ℃','超限区域']]
 const svg=`<svg class="${n===3||n===4?'drag':''}" role="img" aria-label="${legends[n].join('与')}" viewBox="0 0 556 ${H}" font-family="Jet,Microsoft YaHei,sans-serif" font-size="13">${drawing}</svg>
 <div class="legend">${legends[n].map(l=>`<span>${l}</span>`).join('')}</div>`
 return {svg,toX:point=>lo+(point-48)*(hi-lo)/478}
}
