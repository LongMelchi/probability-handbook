export const num=n=>String(n).padStart(2,'0')
export const files=['知识精讲','公式推导与证明','典型例题与解析','工程与生活实例','MATLAB实验指导','复习速查'].map((s,i)=>num(i+1)+'_'+s+'.md')
export const scripts=['normal_sampling.m','normal_probability.m','normal_error.m']
export const eventScripts=['event_sets.m','event_sampling.m']
export const topics=[
 {section:'1.1',title:'随机事件与事件关系',url:'#events',words:'样本空间 随机试验 样本点 交集 并集 差集 补集 互斥 对立 包含 独立 德摩根 容斥 加法公式',files,doc:'#eventdoc/'},
 {section:'2.2',title:'正态分布',url:'#normal',words:'高斯 normal 期望 方差 误差 传感器',files}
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
export const cases=[
 {title:'两项质检中的重复计数',url:'#cases/inspection',words:'随机事件 交集 并集 容斥',desc:'同一件产品可能有两类缺陷。至少一项不合格的概率是多少？'},
 {title:'温度传感器的测量误差',url:'#cases/temperature',words:'温度计 正态分布 超限概率',desc:'同一杯水反复测量，读数偏离真值的概率有多大？'},
 {title:'高斯噪声的幅值',url:'#cases/noise',words:'通信 信号 正态分布 电压',desc:'已知电压噪声的标准差，如何求幅值超过阈值的概率？'}
]
export function catalog(source,entries=topics){
  const chapters=[], rows=entries.map(x=>({...x,kind:'知识点'}))
  for(const line of source.split(/\r?\n/)){
    const match=line.trim().match(/^(Ch|Sec)\s+([\d.]+)\s+(.+)/)
    if(!match)continue
    const [,kind,id,title]=match
    if(kind==='Ch')chapters.push({id,title,parts:[]})
    else chapters.at(-1).parts.push({id,title,topics:entries.filter(e=>e.section===id)})
  }
  rows.push(...cases.map(x=>({...x,kind:'案例'})),...eventLabs,...labs)
  for(const c of chapters){
    rows.push({...c,kind:'章节',url:'#book/'+c.id})
    for(const p of c.parts)rows.push({...p,kind:p.id,url:p.topics.length?'#book/'+c.id:null})
  }
  return {chapters,search(q){
    return rows.filter(x=>[x.title,x.kind,x.words,x.id].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  }}
}
