import {series} from './inference.mjs'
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
export const subsetScripts=['event_membership.m','event_hits.m']
export const subsetLabs=[
 ['圈选事件','切换空集、单点和全集，或亲手选择编号。',2],
 ['事件发生了吗','用同一批抽检记录比较不同事件的发生频率。',5],
 ['概念辨析','判断五个说法，用反例检查事件的定义。',7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#subsetlab/'+(i+1),kind:'实验',words:'随机事件的概念 '+desc}))
export const relationScripts=['relation_sets.m','relation_coverage.m']
export const operationScripts=['operation_sets.m','operation_overlap.m']
export const lawsScripts=['laws_verify.m','laws_alarm.m']
export const frequencyScripts=['frequency_paths.m','frequency_drift.m']
export const axiomsScripts=['axioms_weights.m','axioms_series.m']
export const propertiesScripts=['properties_subsets.m','properties_difference.m']
export const inclusionScripts=['inclusion_pairs.m','inclusion_triples.m']
export const continuityScripts=['continuity_limits.m','continuity_alternating.m']
export const qualityScripts=['quality_roster.m','quality_audit.m']
export const countingScripts=['counting_pairs.m','counting_audit.m']
export const arrangeScripts=['arrange_groups.m','arrange_repeat.m']
export const classicalScripts=['classical_events.m','classical_weights.m']
export const replacementScripts=['replacement_pairs.m','replacement_detection.m']
export const geometryScripts=['geometry_landing.m','geometry_pasta.m']
export const montecarloScripts=['montecarlo_regions.m','montecarlo_meteor.m']
export const boundaryScripts=['boundary_clock.m','boundary_circle.m']
export const syncScripts=['sync_band.m','sync_ticks.m']
export const conditionalScripts=['conditional_wifi.m','conditional_washer.m']
export const relationLabs=[
 ['维恩图与编号','切换预设或修改两个事件，观察四个区域。',2],
 ['重叠与遗漏','调节清单大小和共同件数，判断何时互为对立。',5],
 ['寻找反例','用一个编号检验关于两个事件的说法。',7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#relationlab/'+(i+1),kind:'实验',words:'事件之间的关系 '+desc}))
export const operationLabs=[
 ['圈选事件','从并、交、差、补出发，点击维恩图改变事件。',2],
 ['重叠与计数','固定两项缺陷各自的件数，比较至少一项与恰好一项。',4],
 ['语句翻译','把自然语言翻译成区域，逐块核对。',7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#operationlab/'+(i+1),kind:'实验',words:'事件的运算 '+desc}))
export const lawsLabs=[
 ['取补对照','切换并与交，比较德摩根律和错误写法。',2],
 ['三事件验算','用八种归属验证交换律、结合律、分配律与吸收律。',4],
 ['化简练习','选出等价事件，用反例检查错误步骤。',7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#lawslab/'+(i+1),kind:'实验',words:'事件的运算律 '+desc}))

export const frequencyLabs=[
 ["逐次抽检","播放独立抽检，比较累计频率与模型概率。",2],
 ["多批次对照","比较 200 批样本的频率分布与偏差。",4],
 ["条件改变之后","对照累计频率、近期频率和当前模型。",6]
].map(([title,desc,section],i)=>({title,desc,section,url:'#frequencylab/'+(i+1),kind:'实验',words:'频率与概率 '+desc}))
export const axiomsLabs=[
 ["概率分配","修改四个样本点的权重，检验非负性和规范性。",2],
 ["互斥与重复计数","切换三个事件的成员，辨别两两互斥和共同交集为空。",4],
 ["无限次等待","观察可列互斥事件的部分和与剩余概率。",5]
].map(([title,desc,section],i)=>({title,desc,section,url:'#axiomslab/'+(i+1),kind:'实验',words:'概率的公理化定义 '+desc}))

export const propertiesLabs=[
 ["事件与补集","切换四个带权点，核对空集、全集和补集。",2],
 ["嵌套门限","改变两个门限，比较包含关系与概率大小。",4],
 ["差集的方向","对照仅 A 与仅 B，判断何时可以直接减概率。",7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#propertieslab/'+(i+1),kind:'实验',words:'概率的基本性质 '+desc}))
export const inclusionLabs=[
 ["两次计入","固定两张清单的大小，改变重叠件数。",2],
 ["三项容斥","观察三重区域为何要加回来。",4],
 ["交集可行域","调节边缘概率，检验交集上下界。",7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#inclusionlab/'+(i+1),kind:'实验',words:'概率加法公式与容斥原理 '+desc}))
export const continuityLabs=[
 ["延长观察期","比较截至第 n 次成功和前 n 次均失败。",2],
 ["收缩区间","改变端点是否保留，检查交集与极限概率。",4],
 ["交替的事件","用两列交替事件检验概率极限与集合极限。",7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#continuitylab/'+(i+1),kind:'实验',words:'事件列与概率连续性 '+desc}))
export const qualityLabs=[
 ["逐件核对","选中编号，查看它在两张缺陷清单里的归属。",2],
 ["还原台账","从至少一项缺陷的总数反推交集，识别矛盾。",4],
 ["同概率对照","比较恰好一项缺陷和完全合格的编号。",7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#qualitylab/'+(i+1),kind:'实验',words:'多项质检中的计数 '+desc}))
export const countingLabs=[
 ['加法与乘法','切换任选一件和组装一套，比较结果清单。',2],
 ['兼容配对','逐格调整兼容关系，比较按行与按列计数。',4],
 ['重计与漏计','修复总条数正确却有重复和遗漏的分组。',7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#countinglab/'+(i+1),kind:'实验',words:'分类与分步计数原理 '+desc}))

export const arrangeLabs=[
 ["顺序与选组","合并反向记录，比较有序与无序计数。",2],
 ["阶乘与分组","调整 n、r，核对每组对应多少种次序。",4],
 ["能否重复","比较允许重复与禁止重复时的记录。",7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#arrangelab/'+(i+1),kind:'实验',words:'排列与组合 '+desc}))
export const classicalLabs=[
 ["等可能的编号","用两种记录口径计算至少一件缺陷的概率。",2],
 ["三类结果","改变缺陷件数，比较各类包含的基本结果数。",4],
 ["改变抽样权重","改变首抽权重，观察等可能条件何时失效。",6]
].map(([title,desc,section],i)=>({title,desc,section,url:'#classicallab/'+(i+1),kind:'实验',words:'古典概型 '+desc}))
export const replacementLabs=[
 ['两次抽检','固定第一件的编号，比较第二次可抽的样品。',2],
 ['合并次序','逐组检查有序路径的条数与无序对的概率。',4],
 ['发现缺陷','改变缺陷件数，对照两种抽法的检出概率。',6]
].map(([title,desc,section],i)=>({title,desc,section,url:'#replacementlab/'+(i+1),kind:'实验',words:'放回与不放回抽样 '+desc}))

export const geometryLabs=[
 ["月球空投","移动补给舱落点，改变圆形接收区的半径。",2],
 ["边界安全带","在一维、二维和三维中对比相同边距的影响。",4],
 ["意面三角形","选择两处切点，检查三段能否围成三角形。",7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#geometrylab/'+(i+1),kind:'实验',words:'几何概型 '+desc}))
export const montecarloLabs=[
 ["同一片星空","用同一批坐标比较圆、菱形和意面三角形。",2],
 ["空投测 π","逐步增加落点，比较圆周率估计与真实值。",4],
 ["流星雨偏差","比较均匀半径和均匀面积两种落点模型。",6]
].map(([title,desc,section],i)=>({title,desc,section,url:'#montecarlolab/'+(i+1),kind:'实验',words:'蒙特卡洛方法 '+desc}))
export const boundaryLabs=[
 ["企鹅传送门","切换真实时刻和整秒读数，比较两种关门规则。",2],
 ["时间放大镜","改变计时器精度，观察一个读数对应的时间区间。",4],
 ["月面压线","比较连续落点和整米格点落在圆周上的概率。",7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#boundarylab/'+(i+1),kind:'实验',words:'零概率事件与边界 '+desc}))
export const syncLabs=[
 ["猫咪合照机","移动两只猫的到达时刻，观察对角带与补集。",2],
 ["消失的等待时间","固定一路到达时刻，看看两端少了多少可配对时间。",4],
 ["整秒配对","枚举两路时间戳，比较严格和含等号的配对规则。",7]
].map(([title,desc,section],i)=>({title,desc,section,url:'#synclab/'+(i+1),kind:'实验',words:'两路信号的时间配对 '+desc}))
export const conditionalLabs=[
 ['播放记录筛选','在 100 段模拟 Wi-Fi 记录里筛选弱信号时段，观察卡顿比例。',2],
 ['交换已知条件','在同一张列联表中切换行与列，检查分母为零的情况。',4],
 ['洗衣机偏载报警','改变偏载占比，区分检出率和报警后的偏载概率。',6]
].map(([title,desc,section],i)=>({title,desc,section,url:'#conditionallab/'+(i+1),kind:'实验',words:'条件概率 '+desc}))
const courseTopic=({id,key,title,desc,section})=>({section,title,url:'#'+key,words:desc,files,doc:'#'+key+'doc/',folder:key+'/',point:id})
export const topics=[
 {section:'1.1',title:'随机试验',url:'#trial',words:'试验条件 可能结果 单次观测 重复 放回 抽样 07 随机实验',files,doc:'#trialdoc/',folder:'trial/',point:'1.1.1'},
 {section:'1.1',title:'样本空间与样本点',url:'#space',words:'样本点 基本结果 Ω 样本空间 等可能 记录规则 量化 时间戳',files,doc:'#spacedoc/',folder:'space/',point:'1.1.2'},
 {section:'1.1',title:'随机事件的概念',url:'#subset',words:'基本事件 复合事件 必然事件 不可能事件 空集 全集 单点 发生 指示函数',files,doc:'#subsetdoc/',folder:'subset/',point:'1.1.3'},
 {section:'1.1',title:'事件之间的关系',url:'#relation',words:'事件关系 包含 相等 互斥 对立 维恩图 相容',files,doc:'#relationdoc/',folder:'relation/',point:'1.1.4'},
 {section:'1.1',title:'事件的运算',url:'#operation',words:'并集 交集 差集 补集 对称差 至少一个 恰好一个 都不 并非都',files,doc:'#operationdoc/',folder:'operation/',point:'1.1.5'},
 {section:'1.1',title:'事件的运算律',url:'#laws',words:'交换律 结合律 分配律 吸收律 德摩根律 对偶律 化简 摩根公式',files,doc:'#lawsdoc/',folder:'laws/',point:'1.1.6'},
 {section:'1.1',title:'频率与概率',url:'#frequency',words:'频率 相对频率 样本量 独立重复 大数定律 短期波动',files,doc:'#frequencydoc/',folder:'frequency/',point:'1.1.7'},
 {section:'1.1',title:'概率的公理化定义',url:'#axioms',words:'概率公理 公理化定义 非负性 规范性 可列可加性 两两互斥 概率空间',files,doc:'#axiomsdoc/',folder:'axioms/',point:'1.1.8'},
 {section:'1.1',title:'概率的基本性质',url:'#properties',words:'补事件 空集 单调性 差事件 概率上下界',files,doc:'#propertiesdoc/',folder:'properties/',point:'1.1.9'},
 {section:'1.1',title:'概率加法公式与容斥原理',url:'#inclusion',words:'并集 加法公式 容斥原理 三事件 交集界',files,doc:'#inclusiondoc/',folder:'inclusion/',point:'1.1.10'},
 {section:'1.1',title:'事件列与概率连续性',url:'#continuity',words:'递增并 递减交 上连续 下连续 极限事件',files,doc:'#continuitydoc/',folder:'continuity/',point:'1.1.11'},
 {section:'1.1',title:'多项质检中的计数',url:'#quality',words:'清单 质检 去重 互斥区域 计数 台账',files,doc:'#qualitydoc/',folder:'quality/',point:'1.1.12'},
 {section:'1.1',title:'随机事件与事件关系',url:'#events',words:'样本空间 随机试验 样本点 交集 并集 差集 补集 互斥 对立 包含 独立 德摩根 容斥 加法公式',files,doc:'#eventdoc/',folder:'events/',
  goal:'用集合表示质检结果，区分互斥、对立与独立，用加法公式计算至少一项不合格的概率。',pre:[]},
 {section:'1.2',title:'分类与分步计数原理',url:'#counting',words:'分类计数 分步计数 加法原理 乘法原理 树状图 分支 重计 漏计',files,doc:'#countingdoc/',folder:'counting/',point:'1.2.1'},
 {section:'1.2',title:'排列与组合',url:'#arrange',words:'排列数 组合数 阶乘 顺序 重复 选组',files,doc:'#arrangedoc/',folder:'arrange/',point:'1.2.2'},
 {section:'1.2',title:'古典概型',url:'#classical',words:'等可能 有利结果 样本点 有限样本空间 古典概率',files,doc:'#classicaldoc/',folder:'classical/',point:'1.2.3'},
 {section:'1.2',title:'放回与不放回抽样',url:'#replacement',words:'有放回 无放回 不放回 抽检 有序对 无序对 等可能 重复抽样',files,doc:'#replacementdoc/',folder:'replacement/',point:'1.2.4'},
 {section:'1.2',title:'几何概型',url:'#geometry',words:'均匀分布 面积比 长度比 体积比 折棒 意面 月球',files,doc:'#geometrydoc/',folder:'geometry/',point:'1.2.5'},
 {section:'1.2',title:'蒙特卡洛方法',url:'#montecarlo',words:'蒙特卡罗 随机模拟 蒙特卡洛 抽样误差 圆周率 π 流星雨',files,doc:'#montecarlodoc/',folder:'montecarlo/',point:'1.2.6'},
 {section:'1.2',title:'零概率事件与边界',url:'#boundary',words:'零概率 几乎必然 连续 离散 整数秒 等号 企鹅 量化 圆周',files,doc:'#boundarydoc/',folder:'boundary/',point:'1.2.7'},
 {section:'1.2',title:'两路信号的时间配对',url:'#sync',words:'会面问题 对角带 时间差 滞后 同框 猫咪 配对 窗口 截断',files,doc:'#syncdoc/',folder:'sync/',point:'1.2.8'},
 {section:'1.2',title:'古典概型与几何概型',url:'#models',words:'古典与几何概型法 等可能 不放回 有放回 组合 排列 计数 等概率 均匀分布 会面 相遇 信号配对 面积比 零概率',files,doc:'#modeldoc/',folder:'models/',
  goal:'判断样本点能否等可能计数，比较有序与无序抽样，用面积比计算两次到达的配对概率。',pre:['1.1.2','1.1.5','1.1.9']},
 {section:'1.3',title:'条件概率',url:'#conditional',words:'已知条件 缩小样本空间 交集 分母 列联表 条件频率 Wi-Fi 卡顿 弱信号 偏载 报警',files,doc:'#conditionaldoc/',folder:'conditional/',point:'1.3.1'},
 ...[...series.map(courseTopic),
  {section:'2.2',title:'正态分布',url:'#normal',words:'高斯 normal 期望 方差 误差 传感器',files,doc:'#doc/',folder:'resources/',point:'2.2.8'}
 ].sort((a,b)=>a.point.localeCompare(b.point,'en',{numeric:true}))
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
 {title:'同一批读数，两种报警规则',url:'#cases/alarm',words:'报警 阈值 边界 随机事件',desc:'达到阈值与超过阈值，对误差报警概率有多大影响？'},
 {title:'阈值处的读数归哪一类？',url:'#cases/threshold',words:'互斥 对立 判决 边界',desc:'如何让零读数恰好归入一种判决？'},
 {title:'两张返工单要送修几件？',url:'#cases/rework',words:'并集 交集 返工',desc:'区分缺陷记录数、送修件数与单项返工件数。'},
 {title:'双探头报警何时静默？',url:'#cases/alarmrule',words:'报警 德摩根律',desc:'比较任一触发和同时触发两种规则的静默事件。'},
 {title:'同一批次的两种抽检结论',url:'#cases/samplingrate',words:'频率与概率',desc:'对照短期波动与长期稳定性。'},
 {title:'故障标签能直接相加吗？',url:'#cases/faultcodes',words:'概率的公理化定义',desc:'检验概率分配与可列可加性。'},
 {title:'两个门限之间有多少读数？',url:'#cases/thresholdband',words:'概率的基本性质',desc:'从互斥分解推出补事件、单调性与差事件公式。'},
 {title:'三个告警通道如何去重？',url:'#cases/multialert',words:'概率加法公式与容斥原理',desc:'用重复次数推导二项与三项容斥公式。'},
 {title:'等待窗口变长，超时概率怎样变？',url:'#cases/retrywindow',words:'事件列与概率连续性',desc:'用递增并与递减交计算极限概率。'},
 {title:'返工台账少了哪些信息？',url:'#cases/repairledger',words:'多项质检中的计数',desc:'还原四个互斥区域并核对事件是否相同。'},
 {title:'三种模块能组成多少套设备？',url:'#cases/compatibility',words:'计数 兼容 配对',desc:'按模块和按探头分别清点可用配对。'},
 {title:'两台样机如何分配任务？',url:'#cases/roles',words:'排列与组合',desc:'比较有序记录、无序选组和重复选择。'},
 {title:'抽样权重怎样改变入选概率？',url:'#cases/biascheck',words:'古典概型',desc:'检验基本结果的等可能性，再计算有利结果占比。'},
 {title:'两次抽检，能发现多少缺陷？',url:'#cases/reinspection',words:'抽检 放回 检出概率',desc:'比较两次抽检中至少发现一次缺陷的概率。'},
 {title:'月球基地要铺多大的接收垫？',url:'#cases/moonbase',words:'几何概型',desc:'把事件画成区域，比较长度、面积与体积的比例。'},
 {title:'流星雨为何扎堆在中心？',url:'#cases/stardust',words:'蒙特卡洛方法',desc:'复用同一批落点估计不同区域，并检验抽样偏差。'},
 {title:'屏幕显示 30 秒，企鹅迟到了吗？',url:'#cases/portal',words:'零概率事件与边界',desc:'比较真实时刻和整秒读数，检查等号如何改变通行率。'},
 {title:'猫咪合照机要等多久？',url:'#cases/catcam',words:'两路信号的时间配对',desc:'用时间差画出对角带，解释观察窗两端的截断。'},
 {title:'洗衣机报警，衣物真的偏载了吗？',url:'#cases/washer',words:'条件概率 家电 脱水 误报 检出率',desc:'从模拟台架测试中拆分真实报警和误报，计算报警后确有偏载的比例。'},
 ...series.map(({key,title,caseTitle,desc})=>({title:caseTitle,url:'#cases/'+key,words:title,desc})),
 {title:'两项质检中的重复计数',url:'#cases/inspection',words:'随机事件 交集 并集 容斥',desc:'同一件产品可能有两类缺陷。至少一项不合格的概率是多少？'},
 {title:'两路信号的时间配对',url:'#cases/pairing',words:'几何概型 信号 容差 会面问题',desc:'两路信号在一分钟内独立到达，相差不超过 10 秒的概率是多少？'},
 {title:'温度传感器的测量误差',url:'#cases/temperature',words:'温度计 正态分布 超限概率',desc:'同一杯水反复测量，读数偏离真值的概率有多大？'},
 {title:'高斯噪声的幅值',url:'#cases/noise',words:'通信 信号 正态分布 电压',desc:'已知电压噪声的标准差，如何求幅值超过阈值的概率？'}
]
export const levels=['主线','原理','应用','拓展']
// Section numbers inside existing lessons where the individual concepts appear.
const coverage={
  '#events':{
    // 独立课直接由知识点编号关联。
    '4.1.4':8
  },
  '#models':{
    '3.1.6':5
  },
  '#normal':{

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
  rows.push(...cases.map(x=>({...x,kind:'案例'})),...trialLabs,...spaceLabs,...subsetLabs,...relationLabs,...operationLabs,...lawsLabs,...frequencyLabs,...axiomsLabs,...propertiesLabs,...inclusionLabs,...continuityLabs,...qualityLabs,...eventLabs,...countingLabs,...arrangeLabs,...classicalLabs,...replacementLabs,...geometryLabs,...montecarloLabs,...boundaryLabs,...syncLabs,...conditionalLabs,...series.flatMap(c=>c.labs),...modelLabs,...labs)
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
