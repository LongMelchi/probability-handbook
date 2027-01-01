// Course and map views share one progress record; viewing a lesson never marks it mastered.
export const states=['未学习','学习中','需复习','已掌握']
const key='probability-handbook.atlas.v1'
const reading='probability-handbook.reading.v1'
export function readProgress(byId){
 const data={marks:{},last:'',saved:true}
 try{
  const raw=JSON.parse(localStorage.getItem(key)||'{}')
  if(byId.has(raw.last))data.last=raw.last
  for(const [id,s] of Object.entries(raw.marks||{})){
   if(byId.has(id)&&Number.isInteger(s)&&states[s])data.marks[id]=s
  }
 }catch{data.saved=false}
 return data
}
export function updateProgress(byId,id,mark){
 const data=readProgress(byId)
 if(!byId.has(id))return data
 data.last=id
 if(mark===0)delete data.marks[id]
 else if(states[mark])data.marks[id]=mark
 if(data.saved){
  try{localStorage.setItem(key,JSON.stringify({last:id,marks:data.marks}))}
  catch{data.saved=false}
 }
 return data
}
export function rememberLesson(byId,topic){
 try{localStorage.setItem(reading,topic.url)}catch{}
 if(topic.point)updateProgress(byId,topic.point)
}
export function recentLesson(topics){
 try{return topics.find(t=>t.url===localStorage.getItem(reading))}catch{return null}
}
export const options=mark=>states.map((label,i)=>'<option value="'+i+'" '+(i===mark?'selected':'')+'>'+label+'</option>').join('')

// Early lessons have separate names for the course and its application.
const courses='trial space subset relation operation laws frequency axioms properties inclusion continuity quality counting arrange classical replacement geometry montecarlo boundary sync conditional events models normal normal'.split(' ')
const examples='recheck clock alarm threshold rework alarmrule samplingrate faultcodes thresholdband multialert retrywindow repairledger compatibility roles biascheck reinspection moonbase stardust portal catcam washer inspection pairing temperature noise'.split(' ')
export function exampleCourse(url){
 const id=url.split('/')[1]
 return courses[examples.indexOf(id)]||id
}
