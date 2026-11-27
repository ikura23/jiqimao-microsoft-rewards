/**
 * 哈基米积分助手 - 防风控策略配置与拟人化中文自然搜索词库
 *
 * 100% 纯前端 ES Module，无任何外部依赖。
 */

export const RISK_PROFILES = {
  steady: {
    key: "steady",
    name: "稳健老号（推荐）",
    description: "适合有稳定历史记录的账号：完成每日打卡、日常浏览与拼图跳过，搜索分散执行、遇冷却自动休眠 16 分钟。",
    enableDailyActivities: true,
    enableEarnCards: true,
    enableBingSearch: true,
    maxSearchPointsPerDay: 60,
    minSearchIntervalSec: 32,
    maxSearchIntervalSec: 72,
    batchSizeMin: 3,
    batchSizeMax: 4,
    batchRestMinSec: 180,
    batchRestMaxSec: 340,
    cooldownWaitSec: 960,
    activityIntervalMinSec: 12,
    activityIntervalMaxSec: 24,
  },
  new_account: {
    key: "new_account",
    name: "新号温和养号",
    description: "专为刚注册新号或担心风控设计：每日最多 24 分搜索（约 8 次），超长随机间隔，每 2~3 次强制休眠 16 分钟。",
    enableDailyActivities: true,
    enableEarnCards: true,
    enableBingSearch: true,
    maxSearchPointsPerDay: 24,
    minSearchIntervalSec: 65,
    maxSearchIntervalSec: 125,
    batchSizeMin: 2,
    batchSizeMax: 3,
    batchRestMinSec: 960,
    batchRestMaxSec: 1120,
    cooldownWaitSec: 1020,
    activityIntervalMinSec: 20,
    activityIntervalMaxSec: 40,
  },
  activities_only: {
    key: "activities_only",
    name: "仅打卡不搜索",
    description: "最保守模式：仅自动完成每日打卡、日常安全浏览与拼图跳过，必应搜索留给你平时正常使用完成。",
    enableDailyActivities: true,
    enableEarnCards: true,
    enableBingSearch: false,
    maxSearchPointsPerDay: 0,
    minSearchIntervalSec: 45,
    maxSearchIntervalSec: 90,
    batchSizeMin: 3,
    batchSizeMax: 3,
    batchRestMinSec: 300,
    batchRestMaxSec: 420,
    cooldownWaitSec: 960,
    activityIntervalMinSec: 14,
    activityIntervalMaxSec: 28,
  },
};

export const DEFAULT_CONFIG = {
  profileKey: "steady",
  autoPopupOnStartup: true,
  autoRunOnStartup: true,
  allowClickOrganic: true,
  maxConsecutiveNoGain: 2,
  maxCooldownRetriesPerDay: 8,
};

/** 丰富的日常自然中文检索语料库（绝不使用无意义乱码或固定递增词） */
export const BASE_NATURAL_QUERIES = [
  // 美食与厨房
  "番茄牛腩怎么炖更软烂", "家常红烧肉不腻的做法", "蒜蓉粉丝蒸扇贝要蒸几分钟",
  "电饭煲焖饭懒人食谱", "空气炸锅烤红薯温度和时间", "手抓饼可以做哪些早餐",
  "青椒炒肉丝怎么腌肉嫩", "酸菜鱼家庭版简单做法", "可乐鸡翅需要焯水吗",
  "银耳莲子羹怎么熬出胶", "葱油拌面酱汁黄金比例", "日式寿喜烧锅底怎么调",
  "减脂期高蛋白晚餐推荐", "隔夜燕麦杯怎么搭配好吃", "麻婆豆腐用嫩豆腐还是老豆腐",
  "清蒸鲈鱼去腥小技巧", "排骨玉米汤放什么配菜好喝", "手冲咖啡粉水比推荐",
  "煮鸡蛋几分钟是溏心蛋", "绿豆汤怎么煮不变红", "油焖大虾怎么挑虾线",
  "鸡蛋羹怎么蒸才没有蜂窝", "糖醋里脊复炸需要几秒", "黑椒牛柳怎么炒不老",
  // 科技数码与办公
  "机械键盘青轴茶轴红轴区别", "固态硬盘 PCIe 4.0 和 5.0 差距大吗", "显示器色域 sRGB 和 DCI-P3 怎么选",
  "笔记本电脑清灰多久一次合适", "WiFi 6 和 WiFi 7 家用有必要升级吗", "Windows 11 右键菜单怎么改回经典样式",
  "Excel VLOOKUP 和 XLOOKUP 区别", "Markdown 表格对齐语法", "Git 撤销最近一次提交命令",
  "Python 虚拟环境 venv 创建步骤", "路由器桥接模式怎么设置", "蓝牙耳机延迟高怎么解决",
  "NAS 家庭私有云入门方案", "耳机主动降噪原理是什么", "显示器刷新率 60Hz 和 144Hz 区别",
  "机械硬盘垂直盘和叠瓦盘怎么区分", "电脑内存双通道怎么看是否开启", "PDF 转 Word 不乱码方法",
  // 旅游攻略与风景
  "苏州园林哪几个最值得去", "成都三日游经典路线推荐", "西安兵马俑预约门票攻略",
  "厦门鼓浪屿船票提前几天买", "青岛海边日落最佳观赏点", "杭州西湖骑行路线推荐",
  "南京夫子庙和老门东美食攻略", "重庆洪崖洞几点亮灯", "云南大理洱海环湖租车攻略",
  "哈尔滨冰雪大世界穿衣指南", "桂林漓江竹筏游览路线", "长沙橘子洲头怎么预约",
  "黄山两日游住山顶攻略", "新疆伊犁几月份景色最美", "九寨沟秋季红叶最佳时间",
  "洛阳龙门石窟夜游开放时间", "泉州古城 Citywalk 路线", "潮汕牛肉火锅必点部位推荐",
  "日本京都赏枫经典寺庙", "新加坡樟宜机场星耀樟宜攻略", "瑞士少女峰火车票怎么买",
  // 历史人文与科普
  "唐宋八大家分别是哪八位", "清明上河图描绘的是哪个朝代", "古希腊三贤分别是谁",
  "丝绸之路起点和终点在哪里", "二十四节气顺序口诀", "中国四大名绣是哪四个",
  "敦煌莫高窟开凿于什么年代", "故宫太和殿屋脊神兽数量", "三星堆青铜神树有多高",
  "文艺复兴三杰代表作品", "中国传统建筑榫卯结构特点", "茶马古道历史由来",
  "太阳系八大行星按距离排序", "为什么天空是蓝色的瑞利散射", "黑洞事件视界是什么意思",
  "极光是怎么形成的科学原理", "美洲虎和花豹怎么区分", "潮汐现象和月球引力的关系",
  "詹姆斯韦伯望远镜最新发现", "珊瑚礁白化是什么原因造成的", "候鸟迁徙怎么辨别方向",
  // 影视音乐与书单
  "豆瓣高分悬疑电影推荐", "宫崎骏动画电影上映顺序", "克里斯托弗诺兰电影作品列表",
  "白色巨塔日剧经典解析", "三体小说黑暗森林法则", "百年孤独家族人物关系",
  "活着余华小说创作背景", "肖申克的救赎经典影评", "星际穿越五维空间解析",
  "久石让经典钢琴曲目", "高分纪录片地球脉动有几季", "人类简史作者尤瓦尔赫拉利",
  "东野圭吾必看推理小说", "国产高分历史剧推荐", "古典吉他和民谣吉他区别",
  // 健康生活与实用常识
  "每天喝多少毫升水比较科学", "慢跑心率控制在多少减脂效果好", "久坐办公颈椎拉伸动作",
  "深蹲标准姿势避免伤膝盖", "午睡多久最解乏不头晕", "护眼模式对眼睛真的有用吗",
  "羽毛球正手发高远球技巧", "游泳自由泳换气呼吸节奏", "爬山后腿酸怎么快速恢复",
  "室内绿植好养活的品种推荐", "羽绒服机洗注意事项", "保温杯怎么去除茶垢小窍门",
  "室内湿度保持在多少最舒适", "防晒霜 SPF 和 PA 代表什么", "番茄工作法怎么提高专注力",
  "新能源汽车磷酸铁锂和三元锂区别", "汽车胎压正常范围是多少", "高铁选座 A 和 F 哪个靠窗",
  "公积金异地贷款需要什么条件", "个人所得税专项附加扣除项目", "护照过期换发需要带什么材料",
];

const SEASONAL_TOPICS = {
  1: ["冬季滑雪入门装备清单", "腊八粥配料表家常版", "春节居家大扫除收纳技巧"],
  2: ["元宵节灯谜大全及答案", "早春穿搭轻薄外套推荐", "二月赏梅好去处"],
  3: ["春分习俗竖蛋由来", "三月油菜花海最佳观赏地", "清明青团艾草做法"],
  4: ["四月踏青露营装备清单", "春茶龙井和碧螺春区别", "清明假期短途自驾推荐"],
  5: ["初夏空调清洗滤网步骤", "五月适合去哪里避暑旅游", "端午节粽子甜咸馅做法"],
  6: ["梅雨季室内除湿实用方法", "夏日冰美式咖啡豆推荐", "夏至白昼最长是哪一天"],
  7: ["三伏天消暑解渴饮品做法", "七月草原旅游避暑攻略", "西瓜怎么挑才甜皮薄"],
  8: ["立秋贴秋膘吃什么菜", "八月观星英仙座流星雨时间", "夏末海岛度假目的地"],
  9: ["中秋节广式月饼和苏式月饼区别", "九月赏桂花最佳城市", "秋季干燥皮肤保湿方法"],
  10: ["十月赏秋银杏枫叶推荐地", "秋季炖梨润肺止咳做法", "大闸蟹清蒸几分钟最合适"],
  11: ["十一月温泉度假好去处", "秋冬保暖冲锋衣三合一怎么选", "冬季火锅底料家庭自制"],
  12: ["冬至数九歌谣完整版", "十二月赏雪古镇推荐", "热红酒香料配方家常做法"],
};

/**
 * 轻量获取必应公开搜索联想词，使每日搜索更具时效与自然多样性。
 * @param {string} seed
 * @returns {Promise<string[]>}
 */
export async function fetchBingSuggestions(seed) {
  try {
    const url = `https://api.bing.com/osjson.aspx?query=${encodeURIComponent(seed)}&language=zh-CN`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const resp = await fetch(url, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!resp.ok) return [];
    const data = await resp.json();
    if (Array.isArray(data) && Array.isArray(data[1])) {
      return data[1]
        .map((x) => String(x || "").trim())
        .filter((s) => s.length >= 3 && s.length <= 26);
    }
  } catch (_) {}
  return [];
}

/**
 * 从自然词库 + 时令主题 + 实时联想中挑选一个近期未搜过的自然中文搜索词。
 * @param {Set<string>} recentSet
 * @returns {Promise<string>}
 */
export async function pickNaturalQuery(recentSet) {
  const month = new Date().getMonth() + 1;
  const pool = [...BASE_NATURAL_QUERIES, ...(SEASONAL_TOPICS[month] || [])];

  // 约 40% 概率混入几条当日必应自然联想词
  if (Math.random() < 0.4) {
    const seeds = [`${month}月旅游`, "家常菜做法", "高分电影推荐", "科普知识", "数码评测"];
    const seed = seeds[Math.floor(Math.random() * seeds.length)];
    const dyn = await fetchBingSuggestions(seed);
    if (dyn.length > 0) {
      pool.unshift(...dyn.slice(0, 6));
    }
  }

  // Fisher-Yates 洗牌
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  for (const q of pool) {
    if (!recentSet.has(q)) return q;
  }

  const suffixes = [" 攻略", " 推荐", " 怎么选", " 注意事项"];
  const base = pool[Math.floor(Math.random() * pool.length)] || "家常菜推荐";
  return `${base}${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
}
