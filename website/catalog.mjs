export const num=n=>String(n).padStart(2,'0')
export const files=['知识精讲','公式推导与证明','典型例题与解析','工程与生活实例','MATLAB实验指导','复习速查'].map((s,i)=>num(i+1)+'_'+s+'.md')
export const scripts=['normal_sampling.m','normal_probability.m','normal_error.m']
export const eventScripts=['event_sets.m','event_sampling.m']
export const modelScripts=['classical_pairs.m','geometric_overlap.m']
export const trialScripts=['trial_rules.m','trial_frequency.m']
export const trialLabs=[
 ['第二件的候选编号','固定首件为 07，检查是否放回对下一次抽取的影响。',2],
 ['同一批样本，两种记录','在编号与合格状态之间切换，比较结果的种类。',4],
 ['重复频率','重复两步试验，比较再次抽中 07 的频率与概率。',8]
].map(([title,desc,section],i)=>({title,desc,section,url:'#triallab/'+(i+1),kind:'实验',words:'随机试验 '+desc}))
export const spaceScripts=['space_groups.m','space_clock.m']
export const spaceLabs=[
 ['编号与合格状态','固定抽到的产品，比较编号和状态两种样本空间。',2],
 ['两次抽取的记录','用格子枚举两次抽取，比较有序、无序和计数结果。',4],
 ['计时器的分辨率','给同一批到达时刻换一个记录步长，观察读数的概率。',6]
].map(([title,desc,section],i)=>({title,desc,section,url:'#spacelab/'+(i+1),kind:'实验',words:'样本空间 样本点 '+desc}))
export const topics=[
 {section:'1.1',title:'随机试验',url:'#trial',words:'试验条件 可能结果 单次观测 重复 放回 抽样 07 随机实验',files,doc:'#trialdoc/',folder:'trial/',point:'1.1.1'},
 {section:'1.1',title:'样本空间与样本点',url:'#space',words:'样本点 基本结果 Ω 样本空间 等可能 记录规则 量化 时间戳',files,doc:'#spacedoc/',folder:'space/',point:'1.1.2'},
 {section:'1.1',title:'随机事件与事件关系',url:'#events',words:'样本空间 随机试验 样本点 交集 并集 差集 补集 互斥 对立 包含 独立 德摩根 容斥 加法公式',files,doc:'#eventdoc/',folder:'events/',
  goal:'用集合表示质检结果，区分互斥、对立与独立，用加法公式计算至少一项不合格的概率。',pre:[]},
 {section:'1.2',title:'古典概型与几何概型',url:'#models',words:'古典与几何概型法 等可能 不放回 有放回 组合 排列 计数 等概率 均匀分布 会面 相遇 信号配对 面积比 零概率',files,doc:'#modeldoc/',folder:'models/',
  goal:'判断样本点能否等可能计数，比较有序与无序抽样，用面积比计算两次到达的配对概率。',pre:['1.1.2','1.1.5','1.1.9']},
 {section:'2.2',title:'正态分布',url:'#normal',words:'高斯 normal 期望 方差 误差 传感器',files,doc:'#doc/',folder:'resources/',point:'2.2.8'}
]
export function readingLinks(topic){
  return (topic.files||[]).map(file=>{
    const i=files.indexOf(file)
    return {title:file.replace(/^\d+_/,'').replace(/\.md$/,''),url:i>=0?(topic.doc||'#doc/')+(i+1):null}
  })
}
export const labs=[
 ['随机采样与直方图','增加样本量，观察频率如何接近概率。',2],
 ['均值与标准差','改变位置和宽度，观察密度曲线的形状。',3],
 ['区间概率','拖动两个端点，比较面积与样本比例。',4],
 ['密度与分布函数','用同一个横坐标连接密度图和累计概率。',4],
 ['标准化变换','把读数换成标准差的倍数，比较两个区间。',5],
 ['3σ 原则','比较一个、两个和三个标准差内的覆盖率。',7],
 ['测量误差','调整偏差和波动，估算读数超限的概率。',6]
].map(([title,desc,section],i)=>({title,desc,section,url:'#lab/'+(i+1),kind:'实验',words:'正态分布 '+desc}))
export const eventLabs=[
 ['样本空间','点选一件产品，判断它属于哪些事件。',2],
 ['事件运算','切换交、并、差、补，或直接点选维恩图区域。',4],
 ['重叠与加法公式','保持两类缺陷总数不变，改变重复计数的部分。',5],
 ['有放回抽样','观察事件的累计频率如何接近理论概率。',8]
].map(([title,desc,section],i)=>({title,desc,section,url:'#eventlab/'+(i+1),kind:'实验',words:'随机事件 事件关系 质检 '+desc}))
export const modelLabs=[
 ['枚举等可能的组合','点选一对零件，数一数哪些组合符合条件。',2],
 ['顺序与放回','比较无序、不放回有序和有放回有序三种记录。',4],
 ['时间差与面积','移动时间点和容差，观察配对区域的变化。',5],
 ['随机落点验证','固定同一批落点，比较样本频率与理论面积比。',8]
].map(([title,desc,section],i)=>({title,desc,section,url:'#modellab/'+(i+1),kind:'实验',words:'古典概型 几何概型 '+desc}))
export const cases=[
 {title:'复检时会抽到同一件吗？',url:'#cases/recheck',words:'随机试验 放回 抽检 编号',desc:'第一次抽到 07 号。再检查一次，能保证检查了两件不同的产品吗？'},
 {title:'时间戳相同，信号就同时到达吗？',url:'#cases/clock',words:'时间戳 样本空间 分辨率 量化',desc:'同一读数可能来自一整段时间。改变计时步长，比较时间戳相同的概率。'},
 {title:'两项质检中的重复计数',url:'#cases/inspection',words:'随机事件 交集 并集 容斥',desc:'同一件产品可能有两类缺陷。至少一项不合格的概率是多少？'},
 {title:'两路信号的时间配对',url:'#cases/pairing',words:'几何概型 信号 容差 会面问题',desc:'两路信号在一分钟内独立到达，相差不超过 10 秒的概率是多少？'},
 {title:'温度传感器的测量误差',url:'#cases/temperature',words:'温度计 正态分布 超限概率',desc:'同一杯水反复测量，读数偏离真值的概率有多大？'},
 {title:'高斯噪声的幅值',url:'#cases/noise',words:'通信 信号 正态分布 电压',desc:'已知电压噪声的标准差，如何求幅值超过阈值的概率？'}
]
export const levels=['主线','原理','应用','拓展']
// Section numbers inside existing lessons where the individual concepts appear.
const coverage={
  '#events':{
    '1.1.3':2,'1.1.4':6,'1.1.5':4,'1.1.6':4,'1.1.7':8,
    '1.1.9':3,'1.1.10':5,'1.1.12':6,'1.4.1':6,'1.4.2':6,'4.1.4':8
  },
  '#models':{
    '1.2.1':2,'1.2.2':2,'1.2.3':3,'1.2.4':4,'1.2.5':5,'1.2.6':8,'1.2.7':7,'1.2.8':6,'3.1.6':5
  },
  '#normal':{
    '2.1.3':3,'2.1.4':4,'2.1.5':4,'2.1.6':4,'2.2.13':9,
    '2.3.1':3,'2.3.3':3,'2.3.6':3,'5.1.4':2
  }
}
export function catalog(source,entries=topics,points=[]){
  const chapters=[], rows=entries.map(x=>({...x,kind:'课程'}))
  const byId=new Map()
  for(const line of source.split(/\r?\n/)){
    const match=line.trim().match(/^(Ch|Sec)\s+([\d.]+)\s+(.+)/)
    if(!match)continue
    const [,kind,id,title]=match
    if(kind==='Ch')chapters.push({id,title,parts:[]})
    else chapters.at(-1).parts.push({id,title,topics:entries.filter(e=>e.section===id),points:[]})
  }
  const parts=chapters.flatMap(c=>c.parts)
  for(const point of points){
    const part=parts.find(p=>p.id===point.id.slice(0,point.id.lastIndexOf('.')))
    if(!part)throw Error('知识点所属小节不存在 '+point.id)
    let course
    if(point.status==='独立课')course=part.topics.find(t=>t.point===point.id&&t.title===point.title)
    if(point.status==='涉及'){
      const topic=entries.find(t=>coverage[t.url]?.[point.id])
      if(topic)course={title:topic.title,url:topic.url+'/'+coverage[topic.url][point.id]}
    }
    if(point.status!=='待建'&&!course)throw Error('缺少课程链接 '+point.id)
    const entry={...point,course,url:'#book/'+point.id,kind:point.id,desc:point.level+' · '+point.status}
    part.points.push(entry)
    byId.set(point.id,entry)
  }
  rows.push(...cases.map(x=>({...x,kind:'案例'})),...trialLabs,...spaceLabs,...eventLabs,...modelLabs,...labs)
  for(const c of chapters){
    rows.push({...c,kind:'章节',url:'#book/'+c.id})
    for(const p of c.parts)rows.push({...p,kind:p.id,url:'#book/'+p.id},...p.points)
  }
  return {chapters,parts,byId,search(q){
    const term=q.trim().toLowerCase()
    const results=rows.filter(x=>[x.title,x.kind,x.words,x.id].join(' ').toLowerCase().includes(term))
    return results.sort((a,b)=>Number(b.id===term)-Number(a.id===term))
  }}
}
