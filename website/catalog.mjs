export const num=n=>String(n).padStart(2,'0')
export const files=['知识精讲','公式推导与证明','典型例题与解析','工程与生活实例','MATLAB实验指导','复习速查'].map((s,i)=>num(i+1)+'_'+s+'.md')
export const scripts=['normal_sampling.m','normal_probability.m','normal_error.m']
export const topics=[{section:'2.2',title:'正态分布',url:'#normal',words:'高斯 normal 期望 方差 误差 传感器',files}]
export function readingLinks(topic){
  return (topic.files||[]).map(file=>{
    const i=files.indexOf(file)
    return {title:file.replace(/^\d+_/,'').replace(/\.md$/,''),url:i>=0?'#doc/'+(i+1):null}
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
export const cases=[
 {title:'温度传感器的测量误差',url:'#cases/temperature',words:'温度计 正态分布 超限概率'},
 {title:'高斯噪声的幅值',url:'#cases/noise',words:'通信 信号 正态分布 电压'}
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
  rows.push(...cases.map(x=>({...x,kind:'案例'})),...labs)
  for(const c of chapters){
    rows.push({...c,kind:'章节',url:'#book/'+c.id})
    for(const p of c.parts)rows.push({...p,kind:p.id,url:p.topics.length?'#book/'+c.id:null})
  }
  return {chapters,search(q){
    return rows.filter(x=>[x.title,x.kind,x.words,x.id].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  }}
}
