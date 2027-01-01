export const icon=(d,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">${d}</svg>`
export const arrow=icon('<path d="M3 12h17m-7-7 7 7-7 7"/>')
export const up=icon('<path d="M5 19 19 5M5 5h14v14"/>')
export const close=icon('<path d="M5 5l14 14M19 5 5 19"/>')
export const lens=icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')
export const expand=icon('<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>')
export const rows=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
// Perspective drawing of parallel Gaussian sections. All lines share the same projection.
export function surface(k=1){

 const project=(x,t,h=0)=>[243+x*64+132*t,312+x*6-93*t-h].map(v=>v.toFixed(2)).join(',')
 const pt=(x,t)=>project(x,t,211*Math.exp(-.5*x*x))
 const curve=t=>'M'+rows(145,i=>pt(i/20-3.6,t)+' ')
 const line=(x,t,y,u)=>`M${project(x,t)}L${project(y,u)}`
 const section=t=>curve(t)+'L'+project(3.6,t)+' '+project(-3.6,t)+'Z'
 const band='M'+[project(-k,0),rows(k*40+1,i=>pt(i/20-k,0)+' '),project(k,0),'Z'].join(' ')
 const width=k===1?'σ':k+'σ'
 return `<svg class="surface" viewBox="-20 0 660 382" role="img" aria-label="平行排列的正态密度曲线，橙色标记均值和两侧 ${k} 个标准差的位置">
 <defs><pattern id="engrave" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V5" stroke="#10634e" opacity=".43" stroke-width="1.6"/></pattern></defs>
 <g fill="none" stroke="#10634e" stroke-width=".8">
 <g opacity=".27">${rows(17,i=>`<path d="${line(i/2-4,-.12,i/2-4,1.08)}"/>`)}
 ${rows(12,i=>`<path d="${line(-3.85,i/10,3.85,i/10)}"/>`)}</g>
 <path d="${section(1)}" fill="#e5eee5"/>
 ${rows(26,i=>`<path d="${section(1-i/26)}" fill="#edf3e9" fill-opacity=".085" stroke-width="1.1" opacity=".86"/>`)}
 ${rows(55,i=>`<path d="M${pt((i-27)/8,0)}L${pt((i-27)/8,1)}" opacity=".55"/>`)}
 <path d="${section(0)}" fill="#faf8f2" fill-opacity=".93"/>
 <path d="${band}" fill="#deebe0"/><path d="${band}" fill="url(#engrave)"/>
 <path d="${curve(0)}" stroke-width="2.5"/>
 <path d="${line(-3.8,0,3.95,0)}" stroke-width="1.3"/>
 <path d="M${pt(0,0)}V312M${pt(k,0)}V${312+6*k}M${pt(-k,0)}V${312-6*k}" stroke="#bc541b" stroke-width="1.5" stroke-dasharray="4 4"/>
 <path d="M${pt(0,0)} 163 54H103" stroke="#10634e"/>
 <circle cx="103" cy="54" r="2.2" fill="#10634e"/>
 ${[0,k,-k].map(x=>`<circle cx="${243+x*64}" cy="${312+x*6-211*Math.exp(-.5*x*x)}" r="5" stroke="#faf8f2" stroke-width="1.4" fill="#bc541b"/>`).join('')}
 </g>
 <g font-size="19" fill="#10634e" font-family="Georgia,serif" font-style="italic" text-anchor="middle">
 <text x="78" y="60">f (x)</text><text x="${243-k*72}" y="${345-6*k}">μ − ${width}</text><text x="243" y="345">μ</text><text x="${243+k*72}" y="${345+6*k}">μ + ${width}</text><text x="519" y="342">x</text></g>
 </svg>`
}
export function diagram(i){
 const drawings=[
 `<path d="M5 22 42 10 75 20 39 33ZM5 22v29l34 13 36-14V20M39 33v31M5 44l34 13 36-14M5 37l34 13 36-13M5 29l34 13 36-13"/><path class="accent" d="m18 30 10 4v14l-5-6-5 2Z" fill="#bc541b"/>`,
 `<path d="M6 59H76M12 65V8M14 46l17-17 13 8 24-21" /><path stroke-dasharray="2 4" d="M31 29v30m13-22v22m24-43v43"/><g fill="#faf8f2">${[[14,46],[31,29],[44,37],[68,16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" class="accent" fill="#bc541b"/>`).join('')}</g>`,
 `<path d="M6 57h70M6 16v47"/>${rows(10,j=>`<path d="M${12+j*6} 57v-${[7,14,25,36,41,37,26,15,10,4][j]}" stroke-width="3"/>`)}<path class="accent" d="M6 52C22 52 22 11 37 11S52 52 74 52" stroke-width="2.4"/>`
 ]
 return `<svg class="diagram" viewBox="0 0 82 74" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${drawings[i]}</svg>`
}
