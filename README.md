<div align="center">
  <img src="edge-extension/icons/icon128.png" width="96" height="96" alt="极其猫微软积分助手" />
  <h1>极其猫微软积分助手（Microsoft Rewards / 必应积分）</h1>
  <p>纯原生 Microsoft Edge MV3 扩展 &amp; 油叉（Greasy Fork）油猴脚本｜微软积分低频拟人防风控自动完成工具</p>
</div>

---

## 核心特性

- **100% 纯浏览器原生运行（零 Python / 零本地服务 / 零断连）**：
  - 直接复用你本机已登录的真实 Microsoft Edge 会话与指纹，无 `navigator.webdriver`、无远程调试端口痕迹。
  - 打开 Edge 自动在**右下角弹出精致独立小窗**并低频拟人执行，后台仅复用单个非激活标签页，完全不打扰日常浏览。
- **微软积分全任务精准覆盖**：
  - **每日打卡（Daily Set）**：自动识别并温和浏览全部 3 项每日活动。
  - **日常浏览卡片（Earn）**：基于页面结构化数据精准提取 `+5` / `+15` 安全浏览卡片。
  - **拼图自动跳过拿分**：自动识别 `+100` / `+5` 必应拼图任务，拟人停留后自动点击「跳过拼图」直接领取积分。
  - **拟人必应每日搜索**：内置自然中文检索词库 + 时令主题 + 必应实时联想词（30 天历史去重），在真实搜索框逐字模拟输入、平滑滚动阅读并偶尔点阅自然结果。
  - **危险链接硬拦截**：自动跳过抽奖（`win-Promo`）、兑换、必应壁纸自动下载等推广链接。
- **针对新号封禁与搜索冷却的专项防风控**：
  - **三档风控模式**：`稳健老号（推荐）` / `新号温和养号（每日上限 24 分 + 强制 16 分钟休眠）` / `仅打卡不搜索`。
  - **15 分钟冷却自适应**：持续核验真实积分增长，发现连续无增长自动休眠 16 分钟避让，绝不盲目硬刷。
  - **人机验证自动熔断**：一旦检测到 CAPTCHA、登录失效或账号受限提示，立即停止全部任务并弹窗提醒人工处理（绝不尝试绕过验证码）。

---

## 两种安装方式

### 方式一：纯 Microsoft Edge 扩展（推荐，体验最完整）
1. 在本仓库 [Releases](https://github.com/ikura23/jiqimao-microsoft-rewards/releases) 下载最新 `jiqimao-microsoft-rewards-edge-v2.1.0.zip` 并解压（或直接克隆本仓库使用 `edge-extension/` 目录）。
2. 在 Microsoft Edge 地址栏打开 `edge://extensions`。
3. 打开左侧 **「开发人员模式」** 开关。
4. 点击右上角 **「加载解压缩的扩展」**，选择解压后的 `edge-extension` 文件夹即可！
5. 点击 Edge 工具栏的 **极其猫图标** 即可弹出右下角独立看板（支持「启动自跑」，以后打开 Edge 自动执行）。

### 方式二：油叉（Greasy Fork）油猴脚本版
适合已安装 **Tampermonkey（篡改猴）** 或 **Violentmonkey（暴力猴）** 的用户：
- 直接安装单文件脚本：[userscript/jiqimao-microsoft-rewards.user.js](userscript/jiqimao-microsoft-rewards.user.js)
- 打开 `https://rewards.bing.com` 或 `https://www.bing.com` 时，页面右下角会自动出现可收起的 **极其猫悬浮看板**。

---

## 免责声明
- 本项目仅作为学习浏览器扩展开发与辅助提升日常使用效率的开源工具，采用 MIT 协议开源。
- Microsoft Rewards 对自动化行为有严格风控机制，尤其是新注册账号，**请合理选择「新号温和养号」或「仅打卡」模式，使用本项目所产生的任何账号风险需由使用者自行承担**。
- 本项目不提供任何绕过人机验证（CAPTCHA）或破解安全机制的功能。
