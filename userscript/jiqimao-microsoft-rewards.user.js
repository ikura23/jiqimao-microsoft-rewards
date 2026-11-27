// ==UserScript==
// @name         极其猫微软积分助手 - Microsoft Rewards / 必应积分自动完成（防风控拟人版）
// @name:en      Jiqimao Microsoft Rewards Helper (Bing & Edge Auto Points)
// @namespace    https://github.com/ikura23/jiqimao-microsoft-rewards
// @version      2.1.0
// @description  微软积分（Microsoft Rewards / 必应积分 / Edge 积分）低频拟人自动助手：自动完成每日打卡、日常浏览、+100/+5 拼图自动跳过与必应自然搜索；内置稳健老号/新号养号/仅打卡三档防风控模式、15 分钟冷却避让与人机验证自动熔断。
// @author       ikura23
// @license      MIT
// @homepageURL  https://github.com/ikura23/jiqimao-microsoft-rewards
// @supportURL   https://github.com/ikura23/jiqimao-microsoft-rewards/issues
// @icon         https://raw.githubusercontent.com/ikura23/jiqimao-microsoft-rewards/main/edge-extension/icons/icon128.png
// @match        https://rewards.bing.com/*
// @match        https://www.bing.com/*
// @match        https://cn.bing.com/*
// @connect      rewards.bing.com
// @connect      www.bing.com
// @connect      cn.bing.com
// @connect      api.bing.com
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_openInTab
// @grant        GM_notification
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  // 避免在 iframe 内重复挂载
  if (window.top !== window.self) return;

  const STORAGE_CFG = "hakimi_us_cfg_v2";
  const STORAGE_HIST = "hakimi_us_hist_v2";
  const STORAGE_RUN = "hakimi_us_run_v2";

  const PROFILES = {
    steady: {
      key: "steady",
      name: "稳健老号",
      enableDaily: true,
      enableEarn: true,
      enableSearch: true,
      maxSearchPoints: 60,
      minSearchGap: 32,
      maxSearchGap: 70,
      batchMin: 3,
      batchMax: 4,
      batchRestMin: 180,
      batchRestMax: 320,
      cooldownWait: 960,
      cardGapMin: 12,
      cardGapMax: 22,
    },
    new_account: {
      key: "new_account",
      name: "新号养号",
      enableDaily: true,
      enableEarn: true,
      enableSearch: true,
      maxSearchPoints: 24,
      minSearchGap: 65,
      maxSearchGap: 125,
      batchMin: 2,
      batchMax: 3,
      batchRestMin: 960,
      batchRestMax: 1120,
      cooldownWait: 1020,
      cardGapMin: 20,
      cardGapMax: 38,
    },
    activities_only: {
      key: "activities_only",
      name: "仅打卡",
      enableDaily: true,
      enableEarn: true,
      enableSearch: false,
      maxSearchPoints: 0,
      minSearchGap: 45,
      maxSearchGap: 80,
      batchMin: 3,
      batchMax: 3,
      batchRestMin: 300,
      batchRestMax: 420,
      cooldownWait: 960,
      cardGapMin: 14,
      cardGapMax: 26,
    },
  };

  const NATURAL_QUERIES = [
    "番茄牛腩怎么炖更软烂", "家常红烧肉不腻的做法", "电饭煲焖饭懒人食谱",
    "空气炸锅烤红薯温度和时间", "酸菜鱼家庭版简单做法", "清蒸鲈鱼去腥小技巧",
    "机械键盘青轴茶轴红轴区别", "显示器色域 sRGB 和 DCI-P3 怎么选", "Excel VLOOKUP 和 XLOOKUP 区别",
    "Windows 11 右键菜单改回经典样式", "WiFi 6 和 WiFi 7 家用有必要升级吗", "Git 撤销最近一次提交命令",
    "苏州园林哪几个最值得去", "成都三日游经典路线推荐", "西安兵马俑预约门票攻略",
    "杭州西湖骑行路线推荐", "云南大理洱海环湖攻略", "哈尔滨冰雪大世界穿衣指南",
    "唐宋八大家分别是哪八位", "清明上河图描绘的是哪个朝代", "三星堆青铜神树有多高",
    "太阳系八大行星按距离排序", "为什么天空是蓝色的瑞利散射", "极光是怎么形成的科学原理",
    "豆瓣高分悬疑电影推荐", "宫崎骏动画电影上映顺序", "三体小说黑暗森林法则",
    "每天喝多少毫升水比较科学", "久坐办公颈椎拉伸动作", "新能源汽车磷酸铁锂和三元锂区别",
    "高铁选座 A 和 F 哪个靠窗", "公积金异地贷款需要什么条件", "个人所得税专项附加扣除项目",
    "手冲咖啡粉水比推荐", "银耳莲子羹怎么熬出胶", "九寨沟秋季红叶最佳时间",
    "敦煌莫高窟开凿于什么年代", "詹姆斯韦伯望远镜最新发现", "番茄工作法怎么提高专注力",
  ];

  const BLOCKED = [
    "autodownload", "/redeem", "/sweeps", "win-promo",
    "apps/wallpaper", "microsoftstore.com", "discord", "referandearn",
  ];

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const todayStr = () => new Date().toISOString().slice(0, 10);

  function loadCfg() {
    try {
      return { profileKey: "steady", collapsed: false, ...JSON.parse(GM_getValue(STORAGE_CFG, "{}")) };
    } catch (_) {
      return { profileKey: "steady", collapsed: false };
    }
  }
  function saveCfg(cfg) {
    GM_setValue(STORAGE_CFG, JSON.stringify(cfg));
  }

  function loadHist() {
    try {
      const h = JSON.parse(GM_getValue(STORAGE_HIST, '{"days":{},"queries":[]}'));
      if (!h.days) h.days = {};
      if (!Array.isArray(h.queries)) h.queries = [];
      return h;
    } catch (_) {
      return { days: {}, queries: [] };
    }
  }
  function saveHist(h) {
    if (h.queries.length > 500) h.queries = h.queries.slice(-500);
    GM_setValue(STORAGE_HIST, JSON.stringify(h));
  }
  function getTodayRec(h) {
    const k = todayStr();
    if (!h.days[k]) h.days[k] = { doneIds: [] };
    return h.days[k];
  }

  // 若当前标签页是被助手自动打开的必应拼图页，自动停留后点击「跳过拼图」拿分！
  if (location.href.toLowerCase().includes("bing.com/spotlight/imagepuzzle")) {
    const flag = GM_getValue("hakimi_auto_puzzle_ts", 0);
    if (Date.now() - Number(flag) < 45000) {
      setTimeout(() => {
        const skip =
          document.querySelector("#skipPuzzle a") ||
          Array.from(document.querySelectorAll("a, button")).find((el) => {
            const t = (el.innerText || "").trim();
            return t.includes("跳过拼图") || t.toLowerCase().includes("skip puzzle");
          });
        if (skip) skip.click();
      }, randInt(2200, 3500));
    }
    return;
  }

  // 仅在 rewards.bing.com 与必应主站显示右下角哈基米悬浮看板
  function gmFetchText(url) {
    return new Promise((resolve) => {
      GM_xmlhttpRequest({
        method: "GET",
        url,
        timeout: 20000,
        onload: (resp) => resolve({ ok: resp.status >= 200 && resp.status < 400, finalUrl: resp.finalUrl || url, text: resp.responseText || "" }),
        onerror: () => resolve({ ok: false, finalUrl: url, text: "" }),
        ontimeout: () => resolve({ ok: false, finalUrl: url, text: "" }),
      });
    });
  }

  function decodeEntities(s) {
    return String(s || "")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");
  }

  function stripTags(h) {
    return decodeEntities(String(h || "").replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, "\n"));
  }

  function classifyUrl(url) {
    const low = String(url || "").toLowerCase();
    if (BLOCKED.some((b) => low.includes(b))) return "blocked";
    if (low.includes("bing.com/spotlight/imagepuzzle")) return "puzzle";
    if (low.includes("homepage%20quiz") || low.includes("homepage+quiz") || low.includes("/earn/quest/")) return "manual";
    if (
      low.startsWith("https://www.bing.com/search") ||
      low.startsWith("https://cn.bing.com/search") ||
      low.startsWith("https://microsoftedgewelcome.microsoft.com/")
    ) {
      return "browse";
    }
    return "blocked";
  }

  function extractOffers(rawHtml) {
    const text = String(rawHtml || "").replace(/\\"/g, '"').replace(/\\u0026/g, "&");
    const out = [];
    const seen = new Set();
    const re = /\{[^{}]*"(?:destination|destinationUrl)"\s*:\s*"https:\/\/[^"]+"[^{}]*\}/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const chunk = m[0];
      if (!chunk.includes('"points"') || !chunk.includes('"title"')) continue;
      let o;
      try {
        o = JSON.parse(chunk.replace(/"\$undefined"/g, "null"));
      } catch (_) {
        continue;
      }
      const url = decodeEntities(String(o.destination || o.destinationUrl || "").trim());
      const title = String(o.title || "").trim();
      const pts = Number(o.points || 0);
      if (!url || !title || !pts) continue;
      const offerId = String(o.offerId || o.name || url);
      const key = `${offerId}|${url}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        offerId,
        title: title.slice(0, 44),
        points: Math.round(pts),
        url,
        completed: o.isCompleted === true,
        locked: o.isLocked === true && o.isUnlocked !== true,
      });
    }
    return out;
  }

  async function inspectAll() {
    const [d, e, f] = await Promise.all([
      gmFetchText("https://rewards.bing.com/dashboard"),
      gmFetchText("https://rewards.bing.com/earn"),
      gmFetchText("https://www.bing.com/rewardsapp/flyout?channel=bingflyout&partnerId=BingRewards"),
    ]);
    if (`${d.finalUrl} ${e.finalUrl}`.toLowerCase().includes("login.live.com")) {
      return { ok: false, alert: "请先在 Edge 登录你的 Microsoft Rewards 账号。" };
    }
    const dashText = stripTags(d.text);
    const earnText = stripTags(e.text);
    const flyText = stripTags(f.text);
    const earnUnesc = e.text.replace(/\\"/g, '"');

    let avail = null;
    for (const [re, s] of [[/"availablePoints"\s*:\s*(\d+)/, earnUnesc], [/可用积分\s*([\d,]+)/, dashText], [/可用积分\s*([\d,]+)/, earnText]]) {
      const m = s.match(re);
      if (m) { avail = parseInt(m[1].replace(/,/g, ""), 10); break; }
    }
    let todayPts = null;
    const mToday = earnText.match(/今日积分\s*([\d,]+)/);
    if (mToday) todayPts = parseInt(mToday[1].replace(/,/g, ""), 10);

    let searchEarned = 0;
    let searchMax = 60;
    for (const [re, s] of [[/必应搜索\s*(\d+)\s*\/\s*(\d+)/, earnText], [/收入\s*(\d+)\s*\/\s*(\d+)/, flyText]]) {
      const m = s.match(re);
      if (m) { searchEarned = parseInt(m[1], 10); searchMax = parseInt(m[2], 10); break; }
    }

    const daily = [];
    const seen = new Set();
    for (const o of extractOffers(d.text)) {
      const low = o.url.toLowerCase();
      if (!low.includes("dailyset") && !low.includes("rnoreward=1") && !o.offerId.toLowerCase().includes("dailyset")) continue;
      const kind = classifyUrl(o.url);
      if (kind === "blocked" || seen.has(o.url)) continue;
      seen.add(o.url);
      daily.push({ id: `daily:${o.offerId}`, category: "每日打卡", kind, ...o });
    }

    const earnCards = [];
    for (const o of extractOffers(e.text)) {
      if (seen.has(o.url) || o.url.toLowerCase().includes("dailyset")) continue;
      const kind = classifyUrl(o.url);
      if (kind === "blocked" || kind === "manual") continue;
      seen.add(o.url);
      earnCards.push({ id: `earn:${o.offerId}`, category: kind === "puzzle" ? "拼图(自动跳过)" : "日常浏览", kind, ...o });
    }

    return { ok: true, avail, todayPts, searchEarned, searchMax, daily, earnCards };
  }

  function openBgTabAndDwell(url, dwellMs, isPuzzle = false) {
    return new Promise((resolve) => {
      if (isPuzzle) GM_setValue("hakimi_auto_puzzle_ts", Date.now());
      const handle = GM_openInTab(url, { active: false, insert: true, setParent: true });
      setTimeout(() => {
        try {
          if (handle && typeof handle.close === "function") handle.close();
        } catch (_) {}
        resolve(true);
      }, dwellMs);
    });
  }

  // ---------- 精致右下角悬浮 UI（Shadow DOM 隔离样式，不污染宿主网页） ----------
  const host = document.createElement("div");
  host.id = "hakimi-rewards-userscript-host";
  host.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:2147483646;";
  document.documentElement.appendChild(host);
  const shadow = host.attachShadow({ mode: "open" });

  shadow.innerHTML = `
    <style>
      * { box-sizing: border-box; font-family: "Microsoft YaHei UI", "Segoe UI", sans-serif; }
      .fab {
        display: none; align-items: center; gap: 7px; padding: 8px 13px; border-radius: 999px;
        background: linear-gradient(135deg, #1d2442, #12172a); color: #f3f6ff;
        border: 1.5px solid rgba(139, 92, 246, 0.7); box-shadow: 0 8px 24px rgba(0,0,0,0.45);
        cursor: pointer; font-size: 12px; font-weight: 700;
      }
      .fab.show { display: inline-flex; }
      .card {
        width: 340px; border-radius: 16px; overflow: hidden; color: #f3f6ff;
        background: radial-gradient(circle at 12% 0%, rgba(124,92,255,0.28), transparent 55%), #0f1426;
        border: 1px solid rgba(139, 92, 246, 0.55); box-shadow: 0 14px 40px rgba(0,0,0,0.55);
      }
      .card.hide { display: none; }
      .top {
        display: flex; align-items: center; justify-content: space-between; padding: 10px 12px;
        border-bottom: 1px solid rgba(148,163,210,0.16); background: rgba(11,15,28,0.65);
      }
      .title { font-size: 13px; font-weight: 700; display: flex; align-items: center; gap: 6px; }
      .mini-btn {
        background: transparent; border: 1px solid rgba(148,163,210,0.25); color: #9aa7c7;
        border-radius: 7px; padding: 2px 7px; font-size: 11px; cursor: pointer;
      }
      .body { padding: 11px 12px; display: flex; flex-direction: column; gap: 9px; font-size: 12px; }
      .msg-box { background: rgba(28,36,64,0.85); border: 1px solid rgba(139,92,246,0.35); border-radius: 11px; padding: 9px 10px; }
      .msg-h { font-weight: 700; font-size: 12.5px; }
      .msg-d { color: #9aa7c7; font-size: 11px; margin-top: 3px; line-height: 1.4; }
      .cd { color: #fbbf24; font-size: 11px; font-weight: 600; margin-top: 5px; }
      .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .st { background: rgba(22,29,49,0.9); border: 1px solid rgba(148,163,210,0.16); border-radius: 10px; padding: 6px; text-align: center; }
      .st-l { font-size: 10px; color: #9aa7c7; }
      .st-v { font-size: 14px; font-weight: 800; margin-top: 2px; }
      .bar { height: 6px; background: rgba(255,255,255,0.08); border-radius: 99px; overflow: hidden; }
      .bar-in { height: 100%; width: 0%; background: linear-gradient(90deg, #6366f1, #34d399); transition: width 0.35s; }
      .seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; background: rgba(22,29,49,0.9); padding: 3px; border-radius: 9px; }
      .seg button { border: none; background: transparent; color: #9aa7c7; font-size: 11px; font-weight: 600; padding: 5px 2px; border-radius: 6px; cursor: pointer; }
      .seg button.active { background: linear-gradient(135deg, #8b5cf6, #6366f1); color: #fff; }
      .row { display: flex; gap: 6px; }
      .btn { flex: 1; border: none; border-radius: 9px; padding: 7px 8px; font-size: 12px; font-weight: 700; cursor: pointer; }
      .btn-p { background: linear-gradient(135deg, #8b5cf6, #6366f1); color: #fff; }
      .btn-s { background: rgba(35,44,71,0.9); color: #dbe4ff; border: 1px solid rgba(148,163,210,0.2); }
      .btn-d { background: rgba(248,113,113,0.16); color: #fca5a5; border: 1px solid rgba(248,113,113,0.3); }
    </style>
    <button id="fab" class="fab">🐱 极其猫微软积分</button>
    <div id="card" class="card">
      <div class="top">
        <div class="title">🐱 极其猫微软积分助手 <span style="font-size:10px;color:#647499;">v2.1.0</span></div>
        <button id="btnMin" class="mini-btn">收起</button>
      </div>
      <div class="body">
        <div class="msg-box">
          <div id="mh" class="msg-h">极其猫准备就绪啦</div>
          <div id="md" class="msg-d">点「开始运行」自动完成今日打卡、日常浏览、拼图跳过与低频拟人搜索。</div>
          <div id="cd" class="cd" style="display:none;"></div>
        </div>
        <div class="stats">
          <div class="st"><div class="st-l">可用积分</div><div id="vAvail" class="st-v" style="color:#fbbf24;">--</div></div>
          <div class="st"><div class="st-l">日常与打卡</div><div id="vCards" class="st-v" style="color:#34d399;">0/0</div></div>
          <div class="st"><div class="st-l">必应搜索</div><div id="vSearch" class="st-v" style="color:#38bdf8;">0/60</div></div>
        </div>
        <div class="bar"><div id="barIn" class="bar-in"></div></div>
        <div class="seg" id="seg">
          <button data-k="steady">稳健老号</button>
          <button data-k="new_account">新号养号</button>
          <button data-k="activities_only">仅打卡</button>
        </div>
        <div class="row">
          <button id="btnStart" class="btn btn-p">开始运行</button>
          <button id="btnSkip" class="btn btn-s">跳过等待</button>
          <button id="btnStop" class="btn btn-d">停止</button>
        </div>
      </div>
    </div>
  `;

  const $s = (id) => shadow.getElementById(id);
  let cfg = loadCfg();
  let running = false;
  let stopFlag = false;
  let skipFlag = false;

  function setMsg(h, d, cd = "") {
    $s("mh").textContent = h;
    $s("md").textContent = d;
    if (cd) {
      $s("cd").style.display = "block";
      $s("cd").textContent = cd;
    } else {
      $s("cd").style.display = "none";
    }
  }

  function applyCollapse() {
    $s("card").classList.toggle("hide", Boolean(cfg.collapsed));
    $s("fab").classList.toggle("show", Boolean(cfg.collapsed));
  }

  function applyProfileBtns() {
    shadow.querySelectorAll("#seg button").forEach((b) => {
      b.classList.toggle("active", b.dataset.k === cfg.profileKey);
    });
  }

  async function waitSec(sec, title, desc) {
    skipFlag = false;
    for (let r = Math.max(1, Math.round(sec)); r > 0; r--) {
      if (stopFlag) return false;
      if (skipFlag) { skipFlag = false; break; }
      const mm = String(Math.floor(r / 60)).padStart(2, "0");
      const ss = String(r % 60).padStart(2, "0");
      setMsg(title, desc, `⏳ 还剩 ${mm}:${ss}`);
      await sleep(1000);
    }
    setMsg(title, desc, "");
    return !stopFlag;
  }

  async function startRun() {
    if (running) return;
    running = true;
    stopFlag = false;
    const prof = PROFILES[cfg.profileKey] || PROFILES.steady;
    const hist = loadHist();
    const rec = getTodayRec(hist);

    try {
      setMsg("正在扫描今日全部积分任务...", "免跨域读取 Rewards 打卡、日常浏览、拼图与搜索进度...");
      const info = await inspectAll();
      if (!info.ok) {
        setMsg("需要处理", info.alert || "读取页面失败");
        return;
      }
      if (info.avail !== null) $s("vAvail").textContent = info.avail.toLocaleString();
      const targetSearch = prof.enableSearch ? Math.min(prof.maxSearchPoints, info.searchMax || 60) : 0;
      let curSearch = info.searchEarned || 0;
      $s("vSearch").textContent = `${curSearch}/${targetSearch}`;

      const allCards = [...(prof.enableDaily ? info.daily : []), ...(prof.enableEarn ? info.earnCards : [])];
      const pending = allCards.filter((c) => !c.completed && !c.locked && !rec.doneIds.includes(c.id));
      let doneCount = allCards.length - pending.length;
      const updateCardUI = () => {
        $s("vCards").textContent = `${doneCount}/${allCards.length}`;
        const pct = allCards.length ? Math.round((doneCount / allCards.length) * 100) : 100;
        $s("barIn").style.width = `${pct}%`;
      };
      updateCardUI();

      for (let i = 0; i < pending.length; i++) {
        if (stopFlag) return;
        const c = pending[i];
        const isPuzzle = c.kind === "puzzle";
        setMsg(
          `${isPuzzle ? "拼图自动跳过" : "浏览任务"} (${i + 1}/${pending.length})`,
          `后台打开「${c.title}」(+${c.points} 分)...`
        );
        await openBgTabAndDwell(c.url, isPuzzle ? 11000 : randInt(10000, 15000), isPuzzle);
        if (!rec.doneIds.includes(c.id)) rec.doneIds.push(c.id);
        saveHist(hist);
        doneCount += 1;
        updateCardUI();
        if (i + 1 < pending.length) {
          if (!(await waitSec(randInt(prof.cardGapMin, prof.cardGapMax), "防风控小憩片刻～", `准备做下一个任务 (${i + 2}/${pending.length})`))) return;
        }
      }

      if (prof.enableSearch && curSearch < targetSearch) {
        const recent = new Set(hist.queries || []);
        const pool = [...NATURAL_QUERIES].sort(() => Math.random() - 0.5);
        let batchLimit = randInt(prof.batchMin, prof.batchMax);
        let batchDone = 0;
        let lastAvail = info.avail || 0;
        let noGain = 0;

        for (let step = 1; curSearch < targetSearch && step <= 32 && !stopFlag; step++) {
          const q = pool.find((x) => !recent.has(x)) || `生活常识推荐 ${step}`;
          recent.add(q);
          hist.queries.push(q);
          saveHist(hist);

          setMsg(`模拟真人必应搜索 (${curSearch}/${targetSearch} 分)`, `第 ${step} 次：搜索「${q}」...`);
          await openBgTabAndDwell(`https://www.bing.com/search?q=${encodeURIComponent(q)}&FORM=QBLH`, randInt(11000, 16000));
          batchDone += 1;

          if (step % 2 === 0 || batchDone >= batchLimit) {
            const v = await inspectAll();
            if (v.ok) {
              if (v.avail !== null) $s("vAvail").textContent = v.avail.toLocaleString();
              const delta = v.avail && lastAvail ? Math.max(0, v.avail - lastAvail) : 0;
              if (delta > 0) {
                lastAvail = v.avail;
                curSearch = Math.min(targetSearch, Math.max(curSearch + delta, v.searchEarned || 0));
                noGain = 0;
              } else if ((v.searchEarned || 0) > curSearch) {
                curSearch = v.searchEarned;
                noGain = 0;
              } else {
                noGain += 1;
              }
              $s("vSearch").textContent = `${curSearch}/${targetSearch}`;
              $s("barIn").style.width = `${Math.min(100, Math.round((curSearch / Math.max(1, targetSearch)) * 100))}%`;
            }
            if (curSearch >= targetSearch) break;
            if (noGain >= 2) {
              noGain = 0;
              batchDone = 0;
              if (!(await waitSec(prof.cooldownWait, "防风控 · 避开 15 分钟冷却", "检测到搜索冷却，先休眠 16 分钟保护账号～"))) return;
              continue;
            }
          }

          if (batchDone >= batchLimit) {
            batchDone = 0;
            batchLimit = randInt(prof.batchMin, prof.batchMax);
            if (!(await waitSec(randInt(prof.batchRestMin, prof.batchRestMax), "防风控 · 分批自然休息", "歇几分钟后再继续下一批搜索～"))) return;
          } else {
            if (!(await waitSec(randInt(prof.minSearchGap, prof.maxSearchGap), `模拟真人节奏 (${curSearch}/${targetSearch} 分)`, `刚搜完「${q}」，随机停顿防风控～`))) return;
          }
        }
      }

      setMsg("今日任务全部完成啦！", "所有打卡、日常浏览、拼图跳过与搜索均已安全完成～");
      $s("barIn").style.width = "100%";
      try {
        GM_notification({ title: "极其猫微软积分助手", text: "今日微软积分（Microsoft Rewards）任务已全部完成！", timeout: 5000 });
      } catch (_) {}
    } finally {
      running = false;
    }
  }

  $s("btnMin").addEventListener("click", () => { cfg.collapsed = true; saveCfg(cfg); applyCollapse(); });
  $s("fab").addEventListener("click", () => { cfg.collapsed = false; saveCfg(cfg); applyCollapse(); });
  $s("btnStart").addEventListener("click", () => startRun());
  $s("btnSkip").addEventListener("click", () => { skipFlag = true; });
  $s("btnStop").addEventListener("click", () => { stopFlag = true; skipFlag = true; setMsg("已手动停止", "点「开始运行」可随时继续。"); });
  shadow.querySelectorAll("#seg button").forEach((b) => {
    b.addEventListener("click", () => {
      cfg.profileKey = b.dataset.k;
      saveCfg(cfg);
      applyProfileBtns();
      setMsg(`已切换为「${PROFILES[cfg.profileKey].name}」模式`, "下次开始运行时生效。");
    });
  });

  applyCollapse();
  applyProfileBtns();
})();
