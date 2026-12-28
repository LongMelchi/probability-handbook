import {conditionalLabs} from './catalog.mjs'

const pct=p=>Number((p*100).toFixed(2))+'%'
const fraction=(n,total)=>total?`${n} / ${total} = ${pct(n/total)}`:'条件组为空，未定义'
const wifi={both:8,weakOnly:12,stallOnly:2}

export function playback({both,weakOnly,stallOnly}){
 const weak=both+weakOnly,stalls=both+stallOnly
 return {weak,stalls,neither:100-weak-stallOnly,
   stallGivenWeak:weak?both/weak:null,weakGivenStall:stalls?both/stalls:null}
}

// Each of the 100 groups of 10 simulated spin tests has a fixed composition.
export function washer(rate){
 const imbalance=10*rate,detected=9*rate,falseAlarm=100-rate
 const alarms=detected+falseAlarm
 return {imbalance,detected,falseAlarm,alarms,precision:detected/alarms,
   recall:imbalance?detected/imbalance:null}
}

function records(mode){
 const {weak,stalls}=playback(wifi)
 const size=[100,weak,100-weak][mode],hits=[stalls,wifi.both,wifi.stallOnly][mode]
 const marks=Array.from({length:100},(_,i)=>{
   const active=mode===0||(mode===1)===(i<weak)
   const stalled=i<weak?i<wifi.both:i<weak+wifi.stallOnly
   const x=6+17*(i%10),y=6+17*Math.floor(i/10)
   return `<rect x="${x}" y="${y}" width="14" height="14" rx="3" fill="${!active?'#dbded5':stalled?'#b94c19':'#267561'}"/>`+
    (active&&stalled?`<path d="M${x+5} ${y+4}v6m4 0v-6" stroke="white" stroke-width="2"/>`:'')
 }).join('')
 return `<svg viewBox="0 0 332 180" role="img" aria-label="100 段模拟记录，前两行为弱信号，带暂停符号的格子出现卡顿" style="display:block;width:100%;max-height:29vh;margin:16px auto;font:16px var(--mono);fill:#264941">
 ${marks}
 <path d="M180 6h6v31h-6 M180 40h6v133h-6" stroke="#6f8f83" fill="none"/>
 <text x="200" y="28">弱信号　20</text><text x="200" y="65">非弱信号 80</text>
 <text x="200" y="116">保留 ${size} 段</text><text x="200" y="150" fill="#b94c19">卡顿 ${hits} 段</text></svg>
 <strong>卡顿率　${fraction(hits,size)}</strong>
 <p>${['从全部时段抽取，分母是 100。','已知信号弱，只在前两行中统计。','只看后八行，仍有两段发生卡顿。'][mode]}</p>
 <small>每格代表一分钟。橙色带暂停符号为卡顿，绿色为流畅，灰色为排除。记录按类别排列。</small>`
}

function crossTable(q){
 const {weak,stalls,neither}=playback(q)
 const rows=[['时段','卡顿','流畅','合计'],['弱信号',q.both,q.weakOnly,weak],
   ['非弱信号',q.stallOnly,neither,100-weak],['合计',stalls,100-stalls,100]]
 const table=rows.map((row,i)=>'<tr>'+row.map((v,j)=>{
   const chosen=(q.mode?j:i)===1
   const sum=(q.mode?i:j)===3
   const bg=i===1&&j===1?'#b94c19':chosen?(sum?'#10634e':'#d1e5da'):'transparent'
   const tag=!i||!j?'th':'td'
   return `<${tag} style="text-align:center;background:${bg};color:${chosen&&(sum||i===j)?'white':'inherit'};padding:8px 0;border-bottom:1px solid #ced6cb">${v}</${tag}>`
 }).join('')+'</tr>').join('')
 return `<table aria-label="模拟时段列联表" style="width:100%;font-size:14px;border-collapse:collapse;margin:15px 0">${table}</table>
 <strong>${q.mode?'P(弱信号 | 卡顿)':'P(卡顿 | 弱信号)'}　${fraction(q.both,q.mode?stalls:weak)}</strong>
 <p>${q.mode?'沿卡顿列向下看，分母是全部卡顿时段。':'沿弱信号行向右看，分母是全部弱信号时段。'}</p>
 <small>橙色为交集，深绿色为条件组总数。改变记录后总数保持 100，其余归入非弱信号且流畅。</small>`
}

function alerts(rate,plot){
 const {imbalance,detected,falseAlarm,alarms,precision,recall}=washer(rate)
 return `<p>模拟脱水 1,000 次，偏载 ${imbalance} 次，正常 ${1000-imbalance} 次。</p>
 <div style="display:flex;height:20px;margin:12px 0;border-radius:4px;overflow:hidden" aria-hidden="true">
 <div style="background:#10634e;width:${precision*100}%"></div>
 <div style="background:#b94c19;flex:1"></div></div>
 <small>${alarms} 次报警中，绿色为真报警 ${detected} 次，橙色为误报 ${falseAlarm} 次。</small>
 <p><strong>P(偏载 | 报警)　${fraction(detected,alarms)}</strong></p>
 ${recall===null?'<p>检出率未定义，当前没有偏载试验。</p>':plot('偏载检出率',recall)}
 ${plot('报警中偏载',precision,true)}
 <small>模型设定为每 10 次偏载有 9 次报警，每 10 次正常有 1 次误报。滑块只改变两类试验的构成。</small>`
}

export function conditionalCourse({toggle,plot}){
 function render(q,n){
   if(n===1)return toggle(q,'mode',['全部时段','弱信号','非弱信号'])+records(q.mode)
   if(n===2)return toggle(q,'mode',['已知弱信号','已知卡顿'])+crossTable(q)
   return alerts(q.rate,plot)
 }
 return ['条件概率',conditionalLabs,render,[{mode:0},{...wifi,mode:0},{rate:10}],
  [[],[['both','弱且卡顿',0,20],['weakOnly','弱且流畅',0,40],['stallOnly','非弱且卡顿',0,40]],[['rate','偏载占比 %',0,100]]]]
}
