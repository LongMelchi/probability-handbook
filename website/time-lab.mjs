import {boundaryLabs,syncLabs} from './catalog.mjs'

const green='#10634e',orange='#b94c19',pale='#d2e9dc'
const pct=p=>Number((p*100).toFixed(5))+'%'
const svg=(w,h,label,body)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" style="display:block;width:100%;max-height:33vh;margin:12px auto;font:15px var(--mono);fill:#264941">${body}</svg>`
const label=(x,y,s,color=green)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle">${s}</text>`
const line=(x,y,u,v,color,width=2)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${color}" stroke-width="${width}"/>`
const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
export const gate=(cut,ticks)=>({strict:cut/60,inclusive:(cut+Number(ticks))/60})
export const band=d=>1-((60-d)/60)**2
export const sliceAt=(x,d)=>[Math.max(0,x-d),Math.min(60,x+d)]
export function tickPairs(d){
 const inclusive=3600-(60-d)*(59-d)
 const edge=d===0?60:2*(60-d)
 return {strict:inclusive-edge,edge,inclusive}
}
export function lattice(r){
 const cells=[]
 for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++){
   cells.push({x,y,side:Math.sign(x*x+y*y-r*r)})
 }
 return {cells,inside:cells.filter(c=>c.side<0).length,edge:cells.filter(c=>!c.side).length}
}

function clock(q){
 const {cut,mode}=q,x=24+5*cut
 const marks=mode?Array.from({length:60},(_,j)=>dot(24+5*j,80,j===cut?3.5:2.1,j===cut?orange:j<cut?green:'#a4afa3')).join(''):
   line(24,80,324,80,'#cbd4cb',5)+line(24,80,x,80,green,5)+dot(x,80,4,orange)
 const penguin=`<g transform="translate(${x} 40)"><ellipse rx="16" ry="23" fill="#203f3b"/><ellipse cy="6" rx="12" ry="15" fill="#fffdf7"/>
 ${dot(-5,-9,2,'white')}${dot(5,-9,2,'white')}<path d="M-5 -5H5L0 1Z M-14 24Q-10 15 -3 24Z M3 24Q10 15 14 24Z" fill="${orange}"/></g>`
 return svg(348,113,'企鹅恰好在门槛上，橙色表示等号对应的位置',penguin+marks+label(24,105,0)+label(324,105,mode?'59 s':'60 s'))
}
function resolution(digits){
 const step=10**(-digits),start=(30).toFixed(digits),end=(30+step).toFixed(digits)
 const scale=svg(352,118,'绿色为屏幕显示指定读数的真实时间范围，每增加一位精度，区间缩小十倍',
   Array.from({length:4},(_,i)=>label(36,22+28*i,10**(3-i)+' ms',i===digits?orange:green)+
     line(86,17+28*i,336,17+28*i,'#d6dcd1',7)+line(86,17+28*i,86+250*10**(-i),17+28*i,i===digits?orange:green,9)).join(''))
 return `<p>显示 ${start} 秒　·　向下截取</p>${scale}
 <strong>真实时刻 ∈ [${start}, ${end}) 秒</strong>
 <p>区间长度 ${step} 秒　·　概率 ${pct(step/60)}</p>
 <small>每行都以 30 秒为起点，总长代表 1 秒。橙色为当前精度。再细的有限精度仍会保留一小段时间。</small>`
}
function moon({r,mode}){
 const {cells,inside,edge}=lattice(r)
 const strict=mode?inside/121:Math.PI*(r/10)**2,inclusive=mode?(inside+edge)/121:strict
 const layer=mode?cells.map(c=>dot(110+18*c.x,110-18*c.y,c.side===0?5:3.4,[green,orange,'#b6bdb3'][c.side+1])).join(''):''
 return svg(340,220,'月面接收区及橙色圆周',`<rect x="20" y="20" width="180" height="180" fill="#fffdf7" stroke="#8aa598"/>
 <circle cx="110" cy="110" r="${18*r}" fill="${pale}" stroke="${orange}" stroke-width="1.5"/>${r?'':dot(110,110,2,orange)}${layer}`+
   label(272,62,'严格在内')+label(272,87,mode?inside+' 点':pct(strict))+label(272,137,'恰好压线',orange)+label(272,162,mode?edge+' 点':'0%',orange))+
   `<strong>计入边界　${mode?(inside+edge)+' / 121　':''}${pct(inclusive)}</strong>
   <p>等号增加的概率　${pct(mode?edge/121:0)}</p>
   <small>${mode?'横纵坐标各从 −5 到 5 的 11 个整数独立等可能抽取。':'边长 10 米的正方形内按面积均匀落下，橙线本身面积为零。'}</small>`
}

// Put the origin at the lower left. The complement consists of two triangles.
function cat(x,coat){
 return `<g transform="translate(${x} 24)">
  <path d="M-14 -3L-13 -15 -5 -9Q0 -11 5 -9L13 -15 14 -3Q18 13 0 13Q-18 13 -14 -3" fill="${coat}"/>
  <path d="M-9 6Q-8 1 0 -2Q8 1 9 6Q0 16 -9 6" fill="#fffaf0"/>
  ${dot(-6,-2,1.6,'#fff') + dot(6,-2,1.6,'#fff') + dot(0,4,1.7,'#704533')}
 </g>`
}
function windowPlot({a,b,d},slice){
 const x=30+3*a,y=194-3*b,t=3*d
 const [lo,hi]=sliceAt(a,d),ok=Math.abs(a-b)<=d
 const legend=slice?label(284,60,'B 可到达')+label(284,89,'['+lo+', '+hi+']')+label(284,138,'有效时长')+label(284,166,(hi-lo)+' 秒'):
   cat(ok?267:250,'#c66324')+cat(ok?301:318,'#25483e')+
   label(284,60,'时间差')+label(284,89,Math.abs(a-b)+' 秒')+label(284,139,ok?'成功同框':'错过合照',ok?green:orange)
 const v=slice?line(x,194,x,14,'#9cb4aa')+line(x,194-3*lo,x,194-3*hi,orange,5)+dot(x,194-3*lo,3,orange)+dot(x,194-3*hi,3,orange):
   line(x,194,x,y,'#829689')+line(30,y,x,y,'#829689')+dot(x,y,6,'white')+dot(x,y,4.5,ok?green:orange)
 return svg(350,222,'横轴为 A，纵轴为 B。绿色对角带代表可以配对的时间组合',
   `<rect x="30" y="14" width="180" height="180" fill="#f4dece" stroke="#a39180"/>
   <path d="M30 194v-${t}L${210-t} 14H210v${t}L${30+t} 194Z" fill="${pale}" stroke="${green}" stroke-width="1.4"/>`+
   v+legend+label(17,21,60)+label(16,110,'B')+label(20,211,0)+label(120,214,'A')+label(210,214,60))
}
function tickPlot(d){
 const paths=['','','']
 for(let x=0;x<60;x++)for(let y=0;y<60;y++){
   paths[Math.sign(Math.abs(x-y)-d)+1]+='M'+(4*x+2)+' '+(238-4*y)+'h.1'
 }
 return svg(348,208,'3600 对整秒记录，绿色为严格命中，橙色为恰好压线',
   `<g transform="translate(14 8) scale(.8)">${paths.map((p,i)=>`<path d="${p}" stroke="${[green,orange,'#c2cabc'][i]}" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`+
   label(277,63,'严格命中')+label(277,87,'差 < '+d)+label(277,130,'恰好压线',orange)+label(277,154,'差 = '+d,orange))
}
export function timeCourses({toggle,plot}){
 function boundary(q,n){
   if(n===2)return toggle(q,'digits',['1 秒','0.1 秒','0.01 秒','0.001 秒'])+resolution(q.digits)
   if(n===3)return toggle(q,'mode',['连续落点','整米格点'])+moon(q)
   const {strict,inclusive}=gate(q.cut,q.mode)
   return toggle(q,'mode',['真实时刻','整秒读数'])+clock(q)+
     plot('早于 '+q.cut,strict)+plot('不晚于 '+q.cut,inclusive,true)+
     `<strong>等号增加　${q.mode?'1 / 60 ≈ 1.667%':'0%'}</strong>
     <p>${q.mode?'屏幕显示 '+q.cut+' 秒，包含真实时刻 ['+q.cut+', '+(q.cut+1)+') 内的所有到达。':'恰在第 '+q.cut+' 秒到达的企鹅，只有“不晚于”才放行。这个时刻没有长度。'}</p>`
 }
 function sync(q,n){
   const {a,d}=q
   if(n===1)return windowPlot(q,false)+
    `<strong>同框概率　${pct(band(d))}</strong>
    <p>错过的面积比　${(60-d)**2} / 3600</p>
    <small>移动两只猫只改变本次是否同框。调整容差才会改变绿色区域。坐标单位为秒。</small>`
   if(n===2){
     const [lo,hi]=sliceAt(a,d)
     return windowPlot(q,true)+
      `<strong>固定 A 在第 ${a} 秒，配对概率 ${pct((hi-lo)/60)}</strong>
      <p>左端截去 ${lo-a+d} 秒　·　右端截去 ${a+d-hi} 秒</p>
      <small>橙色竖线为当前可用区间。A 也均匀随机时，所有位置平均可用 ${Number((60*band(d)).toFixed(3))} 秒。</small>`
   }
   const {strict,edge,inclusive}=tickPairs(d)
   return tickPlot(d)+`<strong>严格命中 ${strict} 对　·　压线 ${edge} 对</strong>
    <p>计入边界　${inclusive} / 3600 = ${pct(inclusive/3600)}</p>
    <p>不计边界　${pct(strict/3600)}　·　连续模型 ${pct(band(d))}</p>
    <small>每轴从 0 到 59 秒，各对等可能。容差为零时只有一条主对角线。</small>`
 }
 const tolerance=['d','容差 (秒)',0,60],arrival=['a','猫 A (秒)',0,60]
 return {
  boundary:['零概率事件与边界',boundaryLabs,boundary,[{cut:30,mode:0},{digits:0},{r:5,mode:1}],
    [[['cut','关门 (秒)',1,59]],[],[['r','半径 (米)',0,5]]]],
  sync:['两路信号的时间配对',syncLabs,sync,[{a:25,b:35,d:10},{a:2,d:10},{d:10}],
    [[arrival,['b','猫 B (秒)',0,60],tolerance],[arrival,tolerance],[tolerance]]]
 }
}
