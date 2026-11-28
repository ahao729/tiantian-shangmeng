export type Level = 1 | 2 | 3;

export const LEVEL_LABEL: Record<Level, string> = {
  1: "普通会员",
  2: "理事单位",
  3: "副会长单位",
};

/* -------------------- 首页 -------------------- */

export const heroStats = [
  { num: "500", suffix: "+", label: "会员企业" },
  { num: "200", suffix: "+", label: "场活动" },
  { num: "30", suffix: "+", label: "合作商协会" },
  { num: "10000", suffix: "+", label: "受益学员" },
];

export const pillars = [
  {
    id: "wanqi",
    no: "01",
    title: "万企汇",
    en: "Business Alliance",
    desc: "汇聚各行业优质企业，连接人脉、共享供需、协同发展，让「找资源、找合作」变得简单高效。",
    feats: ["会员企业名录与供需对接", "分层会员权益与圈层活动", "商协会资源与企业背书"],
    href: "/wanqi",
  },
  {
    id: "baitui",
    no: "02",
    title: "百推书院",
    en: "Knowledge Academy",
    desc: "名师领学、系统课程、实战训练营，把经营方法真正变成企业的增长结果。",
    feats: ["百强讲师系统课程", "实战训练营与现场教学", "认证班与讲师培养体系"],
    href: "/baitui",
  },
  {
    id: "service",
    no: "03",
    title: "企业服务",
    en: "Enterprise Service",
    desc: "从商学院搭建到内训定制，再到心理与组织咨询，一对一把能力沉淀进企业。",
    feats: ["五百强企业商学院搭建", "企业内训与课程定制", "心理咨询与组织诊断"],
    href: "/service",
  },
];

export const values = [
  { title: "资源整合", desc: "万企互联、供需撮合，让上下游与合作伙伴在平台内高效相遇。" },
  { title: "名师领航", desc: "全国百强讲师亲授与陪练，把一线实战经验变成可复用的方法。" },
  { title: "圈层连接", desc: "依托商协会生态，链接高质量企业家圈层与稀缺社会资源。" },
  { title: "深度赋能", desc: "企业商学院搭建与定制内训，把知识与体系真正沉淀进组织。" },
  { title: "专业背书", desc: "国际认证心理咨询师与企业培训资质，为服务提供专业信任保障。" },
  { title: "落地陪跑", desc: "从需求诊断到方案落地再到复盘迭代，全程陪伴、结果导向。" },
];

export const cases = [
  {
    logo: "智造",
    company: "某智能制造会员企业",
    tag: "制造业 · 理事单位",
    desc: "加入万企汇后，在平台对接会上结识上下游伙伴，打通了长期困扰的供应链资源。",
    metric: "3",
    metricLabel: "个月内促成合作对接",
  },
  {
    logo: "连锁",
    company: "某品牌连锁创始人",
    tag: "连锁零售 · 会员",
    desc: "参加百推书院增长训练营，重构门店模型与团队激励，实现单店业绩稳步提升。",
    metric: "+28%",
    metricLabel: "单店业绩增长",
  },
  {
    logo: "集团",
    company: "某五百强企业商学院",
    tag: "企业服务 · 定制项目",
    desc: "为大型集团搭建企业商学院，从课程体系到讲师培养，形成可持续的内部人才梯队。",
    metric: "1",
    metricLabel: "套完整商学院体系落地",
  },
];

/* -------------------- 万企汇 -------------------- */

export const wanqiStats = [
  { num: "500", suffix: "+", label: "会员企业" },
  { num: "30", suffix: "+", label: "合作商协会" },
  { num: "200", suffix: "+", label: "场资源对接" },
  { num: "12", suffix: "", label: "个重点行业" },
];

export const benefitTiers = ["普通会员", "理事单位", "副会长单位"];
export const benefitReco = 1;

export const benefitRows: { label: string; values: [string, string, string] }[] = [
  { label: "会员名录展示", values: ["✓", "✓", "✓"] },
  { label: "供需信息发布", values: ["每月 3 条", "不限", "不限"] },
  { label: "商盟活动参与", values: ["✓", "优先席位", "特邀嘉宾"] },
  { label: "百推书院课程", values: ["标准价", "8 折", "免费名额"] },
  { label: "资源优先对接", values: ["—", "✓", "优先匹配"] },
  { label: "品牌联合露出", values: ["—", "—", "✓"] },
  { label: "企业定制服务", values: ["基础咨询", "1 对 1 咨询", "定制方案"] },
];

export type Member = {
  id: string;
  short: string;
  name: string;
  industry: string;
  city: string;
  desc: string;
  level: Level;
};

export const members: Member[] = [
  { id: "m1", short: "智造", name: "智造未来科技", industry: "智能制造", city: "广州", desc: "专注工业自动化与智能装备，为制造业提供数字化产线解决方案。", level: 2 },
  { id: "m2", short: "优选", name: "优选连锁", industry: "连锁零售", city: "深圳", desc: "区域连锁零售品牌，门店覆盖华南多个城市，正在寻找联营伙伴。", level: 3 },
  { id: "m3", short: "博学", name: "博学教育", industry: "教育培训", city: "佛山", desc: "成人职业教育与企业管理培训服务商，拥有成熟课程与讲师团队。", level: 1 },
  { id: "m4", short: "康泰", name: "康泰健康", industry: "大健康", city: "东莞", desc: "健康管理与体检服务连锁机构，关注企业家身心健康与家庭健康。", level: 2 },
  { id: "m5", short: "恒信", name: "恒信实业", industry: "智能制造", city: "中山", desc: "精密五金与模具制造企业，服务消费电子与家电行业头部客户。", level: 1 },
  { id: "m6", short: "星辰", name: "星辰品牌", industry: "品牌营销", city: "广州", desc: "品牌策划与新媒体营销机构，擅长帮助成长型企业做品牌升级。", level: 2 },
];

export const supply = [
  { type: "need" as const, title: "寻找华东区域连锁门店品牌合作方", meta: "连锁零售 · 需求：区域代理 / 联营 · 发布于 2 天前" },
  { type: "offer" as const, title: "可提供制造业数字化转型诊断名额（3 个）", meta: "智能制造 · 资源：免费诊断 / 方案建议 · 发布于 3 天前" },
  { type: "need" as const, title: "招募企业内训合作讲师，长期合作", meta: "教育培训 · 需求：讲师 / 课程共建 · 发布于 5 天前" },
  { type: "offer" as const, title: "开放商会会议室与活动场地共享", meta: "商务服务 · 资源：场地 / 活动联办 · 发布于 1 周前" },
];

/* -------------------- 百推书院 -------------------- */

export type Course = {
  slug: string;
  title: string;
  category: "公开课" | "训练营" | "认证班";
  teacher: string;
  duration: string;
  location: string;
  date: string;
  price: number;
  originalPrice?: number;
  seats: number;
  enrolled: number;
  status: "已上架" | "草稿";
  cover: 1 | 2 | 3 | 4;
  intro: string[];
  outline: { title: string; duration: string; desc: string }[];
  audience: string[];
  reviews: { name: string; initial: string; rating: number; text: string }[];
  excerpt: string;
  cover_url?: string;
};

export const courses: Course[] = [
  {
    slug: "growth-camp",
    title: "企业增长战略训练营",
    category: "训练营",
    teacher: "邢昊天",
    duration: "3 天 2 夜",
    location: "广州 · 天河",
    date: "2026.12.12",
    price: 3980,
    originalPrice: 4980,
    seats: 30,
    enrolled: 22,
    status: "已上架",
    cover: 1,
    excerpt: "从战略到执行，带走一套可落地的增长方案。",
    intro: [
      "企业增长不是靠某一个爆点，而是一套可复制的系统。本训练营围绕「战略—执行—团队」三个关键环节，用三天两夜把方法讲透、把动作练熟。",
      "课程由全国百强讲师邢昊天主讲，结合其服务五百强企业商学院的一线经验，带着学员现场拆解自己企业的真实问题，三天带走一套可落地的增长方案。",
    ],
    outline: [
      { title: "模块一 · 看清增长机会", duration: "半天", desc: "行业与竞争格局分析、客户价值梳理、找到企业真正的增长引擎。" },
      { title: "模块二 · 设计增长路径", duration: "1 天", desc: "战略目标拆解、关键战役选择、资源配置与节奏设计。" },
      { title: "模块三 · 打通执行系统", duration: "1 天", desc: "目标—计划—复盘闭环、会议与协同机制、数据看板搭建。" },
      { title: "模块四 · 激活团队与机制", duration: "半天", desc: "激励设计、人才梯队、管理者角色升级，让团队跟得上增长。" },
    ],
    audience: [
      "营收 3000 万以上、正处在增长瓶颈期的企业创始人",
      "需要把战略落地为团队动作的总经理 / 业务负责人",
      "正在搭建企业商学院或内部培训体系的 HR 负责人",
    ],
    reviews: [
      { name: "王先生", initial: "王", rating: 5, text: "三天把过去半年没想清楚的问题理顺了，回去第一周就调整了激励方案，团队状态明显不一样。" },
      { name: "李女士", initial: "李", rating: 5, text: "最值钱的是现场拆解自己企业的案例，不是听别人的故事，而是解决自己的问题。" },
    ],
  },
  {
    slug: "team-open",
    title: "高效团队管理公开课",
    category: "公开课",
    teacher: "特聘导师",
    duration: "1 天",
    location: "深圳",
    date: "2026.12.06",
    price: 680,
    seats: 80,
    enrolled: 68,
    status: "已上架",
    cover: 2,
    excerpt: "一天掌握团队目标对齐与激励设计的实用工具。",
    intro: ["面向管理者的团队管理入门课，聚焦目标对齐、任务分派与正向激励三件事。"],
    outline: [
      { title: "模块一 · 目标对齐", duration: "2 小时", desc: "把公司目标翻译成团队可执行的任务。" },
      { title: "模块二 · 任务与授权", duration: "2 小时", desc: "分派、跟进与反馈的基本动作。" },
      { title: "模块三 · 激励设计", duration: "2 小时", desc: "低成本、可持续的激励方法。" },
    ],
    audience: ["新晋管理者", "团队负责人", "HR 与培训负责人"],
    reviews: [{ name: "陈先生", initial: "陈", rating: 5, text: "工具很实用，第二天就在周会上用起来了。" }],
  },
  {
    slug: "psych-cert",
    title: "国际认证心理咨询师班",
    category: "认证班",
    teacher: "邢昊天",
    duration: "6 天",
    location: "广州",
    date: "2026.12.20",
    price: 6800,
    seats: 40,
    enrolled: 18,
    status: "已上架",
    cover: 3,
    excerpt: "系统学习心理咨询方法，考取国际认证资质。",
    intro: ["系统学习心理咨询的核心理论与实操技术，完成课程并通过考核后获得认证。"],
    outline: [
      { title: "模块一 · 基础理论", duration: "2 天", desc: "心理咨询的基本理论框架与伦理。" },
      { title: "模块二 · 核心技术与练习", duration: "3 天", desc: "倾听、共情、提问与干预技术。" },
      { title: "模块三 · 案例督导与考核", duration: "1 天", desc: "真实案例督导与结业考核。" },
    ],
    audience: ["企业管理者与 HR", "教育工作者", "希望转型心理咨询的从业者"],
    reviews: [{ name: "李女士", initial: "李", rating: 5, text: "理论扎实，练习充分，收获很大。" }],
  },
  {
    slug: "brand-camp",
    title: "品牌营销实战训练营",
    category: "训练营",
    teacher: "特聘导师",
    duration: "2 天 1 夜",
    location: "广州",
    date: "2026.12.19",
    price: 2980,
    seats: 40,
    enrolled: 26,
    status: "已上架",
    cover: 4,
    excerpt: "从定位到内容，搭一套能落地的品牌打法。",
    intro: ["面向成长型企业的品牌实战课，从品牌定位到内容与投放，带走一套可执行的方案。"],
    outline: [
      { title: "模块一 · 品牌定位", duration: "1 天", desc: "找到差异化定位与核心价值主张。" },
      { title: "模块二 · 内容与投放", duration: "1 天", desc: "内容体系设计与投放节奏。" },
    ],
    audience: ["品牌 / 市场负责人", "创始人", "营销团队"],
    reviews: [{ name: "刘先生", initial: "刘", rating: 5, text: "定位部分讲得很透，回去就重新梳理了产品卖点。" }],
  },
  {
    slug: "academy-build",
    title: "企业商学院搭建研修班",
    category: "认证班",
    teacher: "邢昊天",
    duration: "4 天",
    location: "广州",
    date: "2027.01.09",
    price: 9800,
    seats: 24,
    enrolled: 0,
    status: "草稿",
    cover: 1,
    excerpt: "从 0 到 1 搭建企业自己的商学院。",
    intro: ["面向中大型企业的商学院搭建研修项目，覆盖课程体系、内训师培养与运营机制。"],
    outline: [
      { title: "模块一 · 体系设计", duration: "2 天", desc: "课程地图与学习路径设计。" },
      { title: "模块二 · 内训师培养", duration: "1 天", desc: "内训师选拔、培养与认证。" },
      { title: "模块三 · 运营机制", duration: "1 天", desc: "学习平台与运营机制落地。" },
    ],
    audience: ["企业大学 / 商学院负责人", "HRD", "培训负责人"],
    reviews: [],
  },
  {
    slug: "resilience-open",
    title: "创业者心理韧性公开课",
    category: "公开课",
    teacher: "邢昊天",
    duration: "半天",
    location: "线上",
    date: "2026.12.27",
    price: 399,
    seats: 300,
    enrolled: 142,
    status: "已上架",
    cover: 2,
    excerpt: "穿越周期，先安顿好自己。",
    intro: ["面向创业者的心理韧性课程，帮助你在高压与不确定中保持稳定与清醒。"],
    outline: [{ title: "模块一 · 认识压力", duration: "1 小时", desc: "识别压力信号与应对方式。" }, { title: "模块二 · 建立韧性", duration: "2 小时", desc: "可练习的心理调节方法。" }],
    audience: ["创业者", "企业高管", "团队负责人"],
    reviews: [{ name: "王先生", initial: "王", rating: 5, text: "很治愈，也很实用。" }],
  },
];

export const teachers = [
  { name: "邢昊天", role: "首席导师 · 平台创始人", desc: "全国百强讲师、国际认证心理咨询师，五百强企业商学院搭建者。", founder: true, initial: "邢" },
  { name: "特聘导师", role: "战略增长方向", desc: "聚焦企业战略与增长路径设计，具备多年一线操盘经验。", founder: false, initial: "战" },
  { name: "特聘导师", role: "组织人才方向", desc: "擅长组织设计、人才梯队与管理者培养体系建设。", founder: false, initial: "组" },
  { name: "特聘导师", role: "品牌营销方向", desc: "品牌策划与新媒体营销实战派，服务多家成长型企业。", founder: false, initial: "品" },
];

export const testimonials = [
  { quote: "「增长训练营帮我重新梳理了门店模型，回去就落地了激励方案，团队状态明显不一样了。」", name: "王先生", role: "连锁零售创始人", initial: "王" },
  { quote: "「最有价值的是课后陪跑，不是听完就结束，而是有人盯着你把动作做出来。」", name: "李女士", role: "制造企业总经理", initial: "李" },
  { quote: "「邢老师既懂经营又懂人心，很多卡在‘人’上的问题，被他几句话点透了。」", name: "陈先生", role: "教育培训机构负责人", initial: "陈" },
];

export const schedule = [
  { cat: "公开课", date: "12.06", title: "高效团队管理公开课（广州站）", desc: "一天时间，掌握团队目标对齐与激励设计的实用工具。", slug: "team-open" },
  { cat: "训练营", date: "12.12", title: "企业增长战略训练营 · 第 8 期", desc: "三天两夜，从战略到执行，带走一套可落地的增长方案。", slug: "growth-camp" },
  { cat: "认证班", date: "12.20", title: "国际认证心理咨询师班 开课", desc: "系统学习心理咨询方法，考取国际认证资质。", slug: "psych-cert" },
];

/* -------------------- 创始人 -------------------- */

export const founderTitles = [
  "《天天商盟》平台创始人",
  "万企汇董事长",
  "百推书院院长",
  "全国百强讲师 · 企业培训师",
  "国际认证心理咨询师",
  "五百强企业商学院搭建者",
  "在多家商协会任职 · 拥有众多企业及社会资源",
];

export const expertise = [
  { title: "企业战略", desc: "帮企业看清方向、抓住主要矛盾，把战略拆成可执行的目标与动作。", icon: "target" },
  { title: "组织与人才", desc: "设计组织架构、搭建人才梯队，让团队跟得上企业的增长节奏。", icon: "users" },
  { title: "商协会运营", desc: "熟悉商协会生态与资源整合，擅长把人脉变成可持续的合作网络。", icon: "network" },
  { title: "心理赋能", desc: "用心理学洞察人、团队与关系，帮助企业家缓解压力、穿越周期。", icon: "heart" },
];

export const credentials = [
  { title: "全国百强讲师", sub: "讲师资质", icon: "award" },
  { title: "国际认证心理咨询师", sub: "专业认证", icon: "cert" },
  { title: "企业培训师", sub: "培训资质", icon: "cap" },
  { title: "五百强企业商学院搭建", sub: "实战背书", icon: "building" },
  { title: "多家商协会任职", sub: "社会资源", icon: "link" },
  { title: "众多企业及社会资源", sub: "资源网络", icon: "globe" },
];

/* -------------------- 资讯 -------------------- */

export type NewsBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "quote"; text: string };

export type Article = {
  slug: string;
  title: string;
  category: "平台活动" | "课程预告" | "创始人观点" | "行业观察";
  date: string;
  author: string;
  views: number;
  excerpt: string;
  featured?: boolean;
  tags: string[];
  blocks: NewsBlock[];
  cover_url?: string;
};

const salonBlocks: NewsBlock[] = [
  { type: "p", text: "11 月 20 日，天天商盟「资源破局与抱团发展」主题企业家沙龙在广州举办。数十位来自制造、零售、教育、健康等领域的企业家到场，围绕资源对接、合作模式与组织成长展开交流。" },
  { type: "p", text: "活动现场，多位会员企业带来了真实的合作需求与可共享的资源，平台现场协助撮合，多个项目达成初步合作意向。" },
  { type: "h2", text: "一、现场：资源与需求的真实碰撞" },
  { type: "p", text: "与常见的「听课式」活动不同，本次沙龙把更多时间留给了企业之间的自我介绍与需求对接。每位到场企业家用三分钟讲清楚三件事：" },
  { type: "ul", items: ["我是谁：企业主营与核心优势；", "我要什么：当前最缺的资源或合作；", "我能给什么：可对外共享的资源与能力。"] },
  { type: "p", text: "清晰的表达，让对接效率显著提升。现场即有会员企业与上下游伙伴建立了联系，并约定后续实地考察。" },
  { type: "h2", text: "二、观点：抱团不是取暖，是放大" },
  { type: "p", text: "天天商盟创始人邢昊天在分享中提到，很多企业把「抱团」理解为困难时期的相互取暖，但真正有价值的抱团，是彼此能力的放大。" },
  { type: "quote", text: "「心向商海，行稳致远。」—— 真正的长期主义，不是跑得快，而是走得稳、走得远。" },
  { type: "p", text: "他建议企业家在寻找合作时，先想清楚自己能提供什么独特价值，再去谈资源交换，「先给出去，才拿得回来」。" },
  { type: "h2", text: "三、下一步：把意向变成合作" },
  { type: "p", text: "沙龙结束后，平台已建立专项对接群，安排专人跟进每一项合作意向，并在两周内组织回访，推动意向落地。" },
  { type: "h3", text: "如何参与" },
  { type: "p", text: "万企汇会员可优先报名后续资源对接活动；非会员企业可通过官网「申请入会」提交资料，审核通过后即可参与。" },
];

export const articles: Article[] = [
  {
    slug: "salon-2026-11",
    title: "天天商盟企业家沙龙圆满举办，现场达成多项合作意向",
    category: "平台活动",
    date: "2026.11.20",
    author: "天天商盟",
    views: 328,
    excerpt: "本期沙龙聚焦「资源破局与抱团发展」，数十位企业家现场交流对接，多个项目达成初步合作意向。",
    featured: true,
    tags: ["平台活动", "企业家沙龙", "资源对接"],
    blocks: salonBlocks,
  },
  {
    slug: "growth-camp-enroll",
    title: "百推书院「企业增长训练营」即将开营，限额招生中",
    category: "课程预告",
    date: "2026.11.15",
    author: "百推书院",
    views: 286,
    excerpt: "三天两夜系统训练，从战略到执行，帮助企业家打通增长卡点。",
    tags: ["课程预告", "增长训练营"],
    blocks: [
      { type: "p", text: "12 月 12 日，百推书院「企业增长战略训练营」第 8 期将在广州开营，目前仅剩少量名额。" },
      { type: "h2", text: "这一期有什么不同" },
      { type: "ul", items: ["增加一对一诊断环节，现场拆解企业真实问题；", "新增执行系统模块，带走可直接使用的工具；", "课后 30 天陪跑，确保动作落地。"] },
      { type: "p", text: "报名后请添加课程顾问微信，获取课前资料与开课通知。" },
    ],
  },
  {
    slug: "interview-xing",
    title: "对话邢昊天：心向商海，行稳致远，是一场长期的修行",
    category: "创始人观点",
    date: "2026.11.08",
    author: "天天商盟",
    views: 412,
    excerpt: "关于企业经营、资源整合与个人成长，邢老师分享了他的实践与思考。",
    tags: ["创始人观点", "访谈"],
    blocks: [
      { type: "p", text: "本期我们与《天天商盟》创始人邢昊天聊了聊企业经营与个人成长。" },
      { type: "h2", text: "「先给出去，才拿得回来」" },
      { type: "p", text: "在他看来，资源整合的本质不是索取，而是先创造价值。企业在寻找合作前，先想清楚自己能提供什么。" },
      { type: "quote", text: "「心向商海，行稳致远。」—— 走得稳，比跑得快更重要。" },
    ],
  },
  {
    slug: "small-resource",
    title: "中小企业如何用「小资源」撬动「大合作」",
    category: "行业观察",
    date: "2026.11.02",
    author: "天天商盟",
    views: 198,
    excerpt: "资源不在多，而在连接方式。三个可复制的合作思路。",
    tags: ["行业观察", "资源整合"],
    blocks: [
      { type: "p", text: "很多中小企业认为自己「没有资源」，其实是没有把已有资源梳理清楚。" },
      { type: "ul", items: ["把非核心能力变成可交换的资源；", "用小范围试点降低合作门槛；", "借平台背书提升信任效率。"] },
    ],
  },
  {
    slug: "wanqi-12-dongguan",
    title: "万企汇第 12 期资源对接会走进东莞",
    category: "平台活动",
    date: "2026.10.26",
    author: "天天商盟",
    views: 176,
    excerpt: "智能制造专场，20 余家企业现场展示与对接。",
    tags: ["平台活动", "资源对接会"],
    blocks: [
      { type: "p", text: "万企汇第 12 期资源对接会在东莞举办，聚焦智能制造赛道，20 余家企业参与。" },
      { type: "p", text: "现场设置供需展示与一对一洽谈环节，多家企业达成初步合作意向。" },
    ],
  },
  {
    slug: "boss-busy",
    title: "为什么老板越忙，企业越难长大？",
    category: "创始人观点",
    date: "2026.10.18",
    author: "天天商盟",
    views: 521,
    excerpt: "从「人治」到「机制」，企业成长绕不开的一次升级。",
    tags: ["创始人观点", "组织管理"],
    blocks: [
      { type: "p", text: "老板越忙，往往说明企业的机制还没有建立起来。" },
      { type: "h2", text: "从「人治」到「机制」" },
      { type: "p", text: "把重复决策沉淀为流程，把关键动作沉淀为标准，把经验沉淀为课程，企业才能真正长大。" },
    ],
  },
];

/* -------------------- 服务 -------------------- */

export const services = [
  {
    title: "企业商学院搭建",
    desc: "从 0 到 1 搭建企业自己的商学院，形成可持续的内部人才培养体系。",
    feats: ["课程体系设计", "内训师培养与认证", "学习平台与运营机制"],
    icon: "building",
  },
  {
    title: "企业内训",
    desc: "围绕战略、管理、营销、团队等主题，定制企业专属内训课程。",
    feats: ["培训需求诊断", "课程定制与讲师匹配", "课后转化与考核"],
    icon: "book",
  },
  {
    title: "心理咨询",
    desc: "面向企业家与核心团队的心理支持，缓解压力、改善关系与状态。",
    feats: ["一对一心理顾问", "压力与情绪管理", "关键人才心理测评"],
    icon: "heart",
  },
  {
    title: "组织咨询",
    desc: "诊断组织问题，优化架构、机制与协作方式，提升组织效率。",
    feats: ["组织诊断与设计", "绩效与激励机制", "管理者辅导与共创"],
    icon: "users",
  },
];

export const clientLogos = ["恒信实业", "优选连锁", "博学教育", "康泰健康", "智造科技", "星辰品牌", "远航物流", "金桥资本", "绿源食品", "宏图地产"];

/* -------------------- 后台 -------------------- */

export type AdminMember = {
  id: string;
  company: string;
  contact: string;
  phone: string;
  level: Level;
  status: "正常" | "待缴费" | "已过期";
  expiry: string;
};

export const adminMembers: AdminMember[] = [
  { id: "A001", company: "智造未来科技", contact: "张先生", phone: "138****8801", level: 2, status: "正常", expiry: "2027.06.30" },
  { id: "A002", company: "优选连锁", contact: "李女士", phone: "139****6620", level: 3, status: "正常", expiry: "2027.03.31" },
  { id: "A003", company: "博学教育", contact: "王先生", phone: "137****3355", level: 1, status: "正常", expiry: "2026.12.31" },
  { id: "A004", company: "康泰健康", contact: "陈女士", phone: "136****7788", level: 2, status: "正常", expiry: "2027.08.15" },
  { id: "A005", company: "恒信实业", contact: "陈先生", phone: "139****2233", level: 1, status: "待缴费", expiry: "2026.12.10" },
  { id: "A006", company: "星辰品牌", contact: "刘先生", phone: "135****9900", level: 2, status: "已过期", expiry: "2026.11.20" },
];

export type Application = {
  id: string;
  company: string;
  industry: string;
  level: Level;
  contact: string;
  phone: string;
  submitted: string;
  status: "待审核" | "已通过" | "已驳回";
};

export const applications: Application[] = [
  { id: "AP01", company: "恒信实业", industry: "智能制造", level: 2, contact: "陈先生", phone: "139****2233", submitted: "2026.11.27 14:20", status: "待审核" },
  { id: "AP02", company: "绿源食品", industry: "食品加工", level: 1, contact: "黄女士", phone: "137****5566", submitted: "2026.11.27 10:05", status: "待审核" },
  { id: "AP03", company: "远航物流", industry: "现代物流", level: 3, contact: "赵先生", phone: "135****7788", submitted: "2026.11.26 16:40", status: "待审核" },
  { id: "AP04", company: "宏图地产", industry: "房地产", level: 2, contact: "周先生", phone: "138****1122", submitted: "2026.11.26 09:12", status: "待审核" },
  { id: "AP05", company: "金桥资本", industry: "金融服务", level: 3, contact: "孙先生", phone: "136****3344", submitted: "2026.11.25 15:30", status: "已通过" },
  { id: "AP06", company: "某贸易公司", industry: "批发零售", level: 1, contact: "吴女士", phone: "139****9900", submitted: "2026.11.24 11:10", status: "已驳回" },
];

export const dashStats = [
  { label: "会员总数", value: "528", note: "较上月 +6.8%" },
  { label: "本月新增", value: "36", note: "较上月 +12.5%" },
  { label: "待审申请", value: "8", note: "需尽快处理" },
  { label: "课程报名", value: "214", note: "较上月 +9.2%" },
];

export const dashChart = [
  { day: "12.01", h: 46 },
  { day: "12.02", h: 62 },
  { day: "12.03", h: 54 },
  { day: "12.04", h: 78 },
  { day: "12.05", h: 69 },
  { day: "12.06", h: 88 },
  { day: "12.07", h: 74 },
];

export const leads = [
  { company: "某科技公司", contact: "张先生", need: "组织咨询", source: "官网表单", status: "待跟进" },
  { company: "某连锁品牌", contact: "李女士", need: "企业内训", source: "公众号", status: "跟进中" },
  { company: "某制造集团", contact: "王先生", need: "商学院搭建", source: "官网表单", status: "已签约" },
];

/* -------------------- utils -------------------- */

export const yuan = (n: number) => "¥" + n.toLocaleString("zh-CN");

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);

export const relatedArticles = (slug: string, count = 3) =>
  articles.filter((a) => a.slug !== slug).slice(0, count);
