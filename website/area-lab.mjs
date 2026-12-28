import {geometryLabs,montecarloLabs} from './catalog.mjs'

const pct=v=>Number((100*v).toFixed(3))+'%'
export const landing=r=>Math.PI*(r/100)**2
export const clearance=(d,k)=>(1-2*d/100)**k
export function pieces(x,y,length=100){
 const sides=[Math.min(x,y),Math.abs(x-y),length-Math.max(x,y)]
 return {sides,ok:Math.max(...sides)<length/2}
}
export const regions=[
 {name:'接收圆',p:Math.PI/4,hit:(x,y)=>(x-.5)**2+(y-.5)**2<=.25},
 {name:'菱形',p:.5,hit:(x,y)=>Math.abs(x-.5)+Math.abs(y-.5)<=.5},
 {name:'意面',p:.25,hit:(x,y)=>pieces(x,y,1).ok}
]
// The MATLAB script uses the same LCG and (x,y) draw order.
export function points(seed,n){
 const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 return Array.from({length:n},()=>[next(),next()])
}
export function trace(sample,hit){
 let count=0
 return sample.map(([x,y],i)=>(count+=Number(hit(x,y)))/(i+1))
}
const svg=(width,height,title,content)=>`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}" style="display:block;width:100%;max-height:34vh;margin:8px auto;font:14px var(--mono);fill:#355249">${content}</svg>`
const green='#116752',orange='#b94c19'
const shape=(kind,r=50)=>[
 `<circle cx="100" cy="100" r="${2*r}"/>`,
 '<path d="M100 0L200 100 100 200 0 100Z"/>',
 '<path d="M0 100H100V0Z M100 200V100H200Z"/>'
][kind]
function square(kind,layer,r=50){
 return `<rect width="200" height="200" fill="#fffdf7" stroke="#96a89c"/>
 <g stroke="#d3dcd2" stroke-dasharray="3 3">${[50,100,150].map(t=>`<path d="M0 ${t}H200 M${t} 0V200"/>`).join('')}</g>
 <g fill="#d2e9dc" fill-opacity=".8" stroke="${green}" stroke-width="1.5" stroke-dasharray="${kind===2?'5 3':'none'}">${shape(kind,r)}</g>${layer}`
}
function axes(){
 return '<text x="-6" y="215" text-anchor="end">0</text><text x="-5" y="6" text-anchor="end">100</text><text x="200" y="216" text-anchor="middle">100</text><text x="-12" y="104" text-anchor="end">y</text><text x="100" y="216">x</text>'
}
function lunar({x,y,r}){
 const distance=Math.hypot(x-50,y-50),inside=(x-50)**2+(y-50)**2<=r*r
 const color=inside?green:orange
 const layer=`<path d="M100 100L${2*x} ${200-2*y}" stroke="${color}" stroke-width="2" stroke-dasharray="4 2"/>
 <circle cx="100" cy="100" r="3" fill="${green}"/>
 <g transform="translate(${2*x} ${200-2*y})" stroke="white" stroke-width="1.5" fill="${color}"><path d="M-6 0L-11 7H-5M6 0L11 7H5" stroke="${color}" fill="none"/><path d="M-8 3V-4L-4-10H4L8-4V3Z"/><circle cy="-3" r="2" fill="white"/></g>`
 return svg(390,236,'月面落点与接收圆',`<g transform="translate(38 12)">${square(0,layer,r)}${axes()}</g>
 <text x="264" y="54">距中心</text><text x="264" y="82" font-size="21">${distance.toFixed(1)} m</text>
 <text x="264" y="121" font-size="17" fill="${color}">${inside?'✓ 圈内接收':'× 落在圈外'}</text>
 <text x="264" y="166">面积占比</text><text x="264" y="194" font-size="20" fill="${green}">${pct(landing(r))}</text>`)+
 `<small>边长 100 m，圆心 (50, 50)。移动一艘舱只改变这次判断，改变半径才会改变概率。</small>`
}
function pasta({x,y}){
 const {sides,ok}=pieces(x,y),[a,b,c]=sides
 const colors=[green,orange,'#95722d']
 let figure=''
 if(ok){
   // Draw the triangle to scale from its side lengths.
   const [base,left,right]=[...sides].sort((u,v)=>v-u)
   const u=(base*base+left*left-right*right)/(2*base)
   const h=Math.sqrt(Math.max(0,left*left-u*u))
   figure=`<path d="M259 146h116L${259+116*u/base} ${146-116*h/base}Z" stroke="${green}" fill="#d2e9dc" stroke-width="2.5"/>`
 }else figure=`<path d="M259 120H375" stroke="${orange}" stroke-width="4"/><text x="317" y="97" text-anchor="middle">最长段 ≥ 50</text>`
 return svg(395,273,'绿色为能围成三角形的切点组合',`<g transform="translate(38 12)">${square(2,`<circle cx="${2*x}" cy="${200-2*y}" r="5" fill="${ok?green:orange}" stroke="white" stroke-width="2"/>`)}${axes()}</g>
 ${figure}<text x="317" y="183" fill="${ok?green:orange}" text-anchor="middle">${ok?'可以围成':'无法围成'}</text>
 ${sides.map((len,i)=>`<rect x="${16+3.63*sides.slice(0,i).reduce((s,v)=>s+v,0)}" y="250" width="${3.63*len}" height="10" fill="${colors[i]}" stroke="white"/>`).join('')}`)+
 `<p>三段长度　${a} + ${b} + ${c} = 100</p><small>虚线边界不计入。两处切点在整根意面上独立选取。</small>`
}
function zones(d){
 const t=d/100
 const cube=(margin,fill,stroke)=>{
   const l=margin,h=1-margin
   const P=(x,y,z)=>[332+51*(x-y),104+25*(x+y)-74*z].join(',')
   return [[P(l,l,h),P(h,l,h),P(h,h,h),P(l,h,h)],[P(l,h,h),P(h,h,h),P(h,h,l),P(l,h,l)],[P(h,l,h),P(h,h,h),P(h,h,l),P(h,l,l)]].map(face=>`<polygon points="${face.join(' ')}" stroke="${stroke}" fill="${fill}" fill-opacity=".56"/>`).join('')
 }
 return svg(410,182,'绿色为与每侧边界保持指定距离的区域',`<path d="M10 91H116" stroke="#ced8c9" stroke-width="10"/><path d="M${10+106*t} 91H${116-106*t}" stroke="${green}" stroke-width="10"/>
 <rect x="143" y="38" width="106" height="106" fill="#faf8f2" stroke="#8a9d8c"/><rect x="${143+106*t}" y="${38+106*t}" width="${106*(1-2*t)}" height="${106*(1-2*t)}" fill="${green}"/>
 ${cube(0,'none','#9bb2a8')}${cube(t,'#46937a',green)}
 ${['线段','正方形','立方体'].map((v,i)=>`<text x="${63+134*i}" y="178" text-anchor="middle">${v}</text>`).join('')}`)
}
function cloud(sample,kind,radial,r){
 const marks=['','']
 const polar=kind===3
 for(const [x,y] of sample.slice(0,1000)){
   const radius=radial?Math.sqrt(x):x
   const hit=polar?radius<=r:regions[kind].hit(x,y)
   const px=polar?100+100*radius*Math.cos(2*Math.PI*y):200*x
   const py=polar?100-100*radius*Math.sin(2*Math.PI*y):200*(1-y)
   marks[+hit]+='M'+px.toFixed(1)+' '+py.toFixed(1)+'h.01'
 }
 const dots=marks.map((d,i)=>`<path d="${d}" stroke="${i?green:orange}" stroke-linecap="round" stroke-width="2.8" opacity=".8"/>`).join('')
 return svg(310,216,'绿色命中、橙色未命中的模拟记录',`<g transform="translate(55 8)">${polar?`<circle cx="100" cy="100" r="100" fill="#fffdf7" stroke="#96a89c"/><circle cx="100" cy="100" r="${100*r}" fill="#d2e9dc" stroke="${green}"/>${dots}`:square(kind,dots)}</g>`)
}
function convergence(path){
 const n=path.length
 const data=Array.from({length:Math.min(n,380)},(_,j)=>{
   const i=Math.round(j*(n-1)/(Math.min(n,380)-1))
   return [i+1,4*path[i]]
 })
 const min=Math.floor(Math.min(...data.map(d=>d[1]),Math.PI)*4)/4
 const max=Math.ceil(Math.max(...data.map(d=>d[1]),Math.PI)*4)/4
 const y=v=>18+144*(max-v)/(max-min)
 return svg(418,208,'绿色为 π 估计，橙色虚线为真实值',`<path d="M49 18V162H400" fill="none" stroke="#82998a"/>
 <path d="M49 ${y(Math.PI)}H400" stroke="${orange}" stroke-dasharray="5 3" stroke-width="2"/>
 <polyline fill="none" stroke="${green}" stroke-width="1.8" points="${data.map(([i,v])=>[49+351*(i-1)/(n-1),y(v)].join(',')).join(' ')}"/>
 <text x="3" y="23">${max.toFixed(2)}</text><text x="3" y="166">${min.toFixed(2)}</text>
 <text x="49" y="187">1</text><text x="225" y="187" text-anchor="middle">投放次数</text><text x="400" y="187" text-anchor="end">${n}</text>`)
}

export function areaCourses({toggle,plot,actions,button}){
 function geometry(q,n){
   if(n===1)return lunar(q)
   if(n===3)return pasta(q)
   return `<p>各边长均为 100，离每侧边界至少 ${q.d}。可用边长为 ${100-2*q.d}。</p>
   ${zones(q.d)}
   ${['长度比','面积比','体积比'].map((name,i)=>plot(name,clearance(q.d,i+1),i===1)).join('')}
   <small>增加一个维度，就多一个坐标要满足边距条件。</small>`
 }
 function montecarlo(q,n){
   const sample=points(q.seed,q.size)
   const controls=actions([100,1000,10000].map(v=>button('size:'+v,v+' 点',q.size===v)).join('')+button('seed:'+(q.seed+1),'换种子'))
   const note=`<small>种子 ${q.seed} · 统计全部 ${q.size} 点${n!==2?'，图中显示前 '+Math.min(1000,q.size)+' 点。绿色命中，橙色未命中。':'。绿色为估计，橙色虚线为 π。'}</small>`
   if(n===2){
     const path=trace(sample,regions[0].hit),pi=4*path.at(-1)
     return controls+convergence(path)+note+
       `<p>圆内点数　${Math.round(q.size*pi/4)} / ${q.size}</p>
       <strong>π 估计　${pi.toFixed(5)}　·　绝对误差 ${Math.abs(pi-Math.PI).toFixed(5)}</strong>
       <p>理论标准误差　${(4*Math.sqrt(Math.PI/4*(1-Math.PI/4)/q.size)).toFixed(5)}</p>
       <small>图中最多取 380 个累计值。标准误差描述重复实验的波动，不能保证某次估计一定落在这个范围内。</small>`
   }
   const polar=n===3,r=polar?q.radius/100:0
   const target=polar?r*r:regions[q.mode].p
   const hit=polar?x=>(q.mode?Math.sqrt(x):x)<=r:regions[q.mode].hit
   const count=sample.reduce((sum,p)=>sum+Number(hit(...p)),0),estimate=count/q.size
   const mode=toggle(q,'mode',polar?['半径均匀','面积均匀']:regions.map(v=>v.name))
   return mode+controls+cloud(sample,polar?3:q.mode,q.mode,r)+note+
    `<p>命中 ${count} / ${q.size}　·　估计 ${pct(estimate)}</p>
    <strong>${polar?'目标面积比':'理论概率'} ${pct(target)}　·　绝对误差 ${Number((100*Math.abs(estimate-target)).toFixed(3))} 个百分点</strong>
    <p>${polar?(q.mode?'半径取 √U，落点按面积均匀。':'半径直接取 U，当前模型命中概率是 '+pct(r)+'。加点无法消除模型偏差。'):'切换区域会沿用同一批坐标。'}</p>`
 }
 return {
   geometry:['几何概型',geometryLabs,geometry,[{r:25,x:65,y:70},{d:10},{x:30,y:65}],
    [[['r','半径 (m)',0,50],['x','横坐标 x',0,100],['y','纵坐标 y',0,100]],[['d','边距',0,50]],[['x','切点 x',0,100],['y','切点 y',0,100]]]],
   montecarlo:['蒙特卡洛方法',montecarloLabs,montecarlo,[{seed:42,size:1000,mode:0},{seed:42,size:1000},{seed:42,size:1000,mode:0,radius:50}],
    [[],[],[['radius','内圈半径 %',0,100]]]]
 }
}
