---
cssclasses: workbench
generated: 2026-11-19
almanac-day: "2026-11-19"
almanac-yi: "早晨见光"
almanac-ji: "空想不行动"
painting-url: "https://commons.wikimedia.org/wiki/Special:FilePath/Watsonandtheshark-original.jpg?width=1280"
painting-title: "约翰·科普利《Watson and the Shark》(Pre-romanticism、1778年)"
painting-intro: "水手们从小船上伸手抢救落水少年,一条张口的鲨鱼从右侧逼近。画家把救援定格在最危险的一瞬,绳索、长杆和伸出的手都把目光引向水面。"
painting-guide: "背景:出生于波士顿的约翰·辛格尔顿·科普利移居伦敦后,于1778年创作这幅大型叙事画。它把普通人的海难救援画得像重大历史事件;原作现藏华盛顿美国国家美术馆。\n故事:1749年,14岁的布鲁克·沃森在古巴哈瓦那港游泳时遭鲨鱼袭击,失去右小腿,最终被船员救起。多年后他成为商人与伦敦市长,委托科普利描绘这次死里逃生。\n怎么看:先看海中少年与右侧鲨鱼的距离,再顺着绳索抬头看船上的人。构图顶端的黑人水手抓着救命绳,是救援关键;画面停在结果尚不明朗的一秒,制造悬念。\n画派:这是18世纪英美历史画,融合戏剧性的光影与动作,也有早期浪漫主义的情绪强度。历史画指以大幅构图讲述值得纪念的故事,不表示每个细节都是现场实录。\n资料:美国国家美术馆作品页 https://www.nga.gov/artworks/46471-watson-and-shark ;馆方黑人水手解读 https://www.nga.gov/stories/articles/centering-black-sailor-copleys-watson-and-shark ;Wikimedia Commons https://commons.wikimedia.org/wiki/File:Watsonandtheshark-original.jpg"
---

```dataviewjs
// 信息条：左侧问候/日期/黄历组成整体，右侧时钟相对左侧整体垂直居中。
const bar = dv.container.createEl("div", { cls: "wb-infobar" });
const left = bar.createEl("div", { cls: "wb-info-left" });
const greetEl = left.createEl("div", { cls: "wb-greet" });
const dateEl = left.createEl("div", { cls: "wb-date" });
const clockStack = bar.createEl("div", { cls: "wb-clock-stack" });
const clockEl = clockStack.createEl("div", { cls: "wb-clock" });
const almanacEl = left.createEl("div", { cls: "wb-mini-almanac", attr: { "aria-label": "今日宜忌" } });
const yiItem = almanacEl.createEl("span", { cls: "wb-almanac-item" });
yiItem.createEl("span", { cls: "wb-almanac-label", text: "宜" });
const yiEl = yiItem.createEl("span", { cls: "wb-almanac-text" });
const jiItem = almanacEl.createEl("span", { cls: "wb-almanac-item" });
jiItem.createEl("span", { cls: "wb-almanac-label", text: "忌" });
const jiEl = jiItem.createEl("span", { cls: "wb-almanac-text" });
const todayData = dv.current();
const postedDay = String(todayData["almanac-day"] ?? "").slice(0, 10);
const yi = String(todayData["almanac-yi"] ?? "").trim();
const ji = String(todayData["almanac-ji"] ?? "").trim();
const wd = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
let almanacShownDay = "";
const tick = () => {
  const d = new Date(), h = d.getHours();
  greetEl.setText(h < 5 ? "夜深了,Jade" : h < 11 ? "早安,Jade" : h < 13 ? "午安,Jade" : h < 18 ? "下午好,Jade" : "晚上好,Jade");
  dateEl.setText(`${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · ${wd[d.getDay()]}`);
  clockEl.setText(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
  // 北京日期变化后不把昨日宜忌误当今天；等日更同步后重开 Home 显示新版。
  const dateParts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(d).filter(p => p.type !== "literal").map(p => [p.type, p.value]));
  const beijingDate = [dateParts.year, dateParts.month, dateParts.day].join("-");
  if (almanacShownDay !== beijingDate) {
    almanacShownDay = beijingDate;
    const fresh = postedDay === beijingDate && yi && ji;
    almanacEl.hidden = !fresh;
    yiEl.setText(fresh ? yi : "");
    jiEl.setText(fresh ? ji : "");
  }
};
tick();
// 15 秒只更新顶部时间与日期，不扫描首页 DOM。
dv.component.registerInterval(setInterval(tick, 15000));
```

```dataviewjs
// dv.pages() 读内存索引不重新扫盘;面板一律走 renderRows 默认 8 条上限,笔记再多也不会一次性铺出几百个 DOM 节点
const open = (path) => app.workspace.openLinkText(path, "/", false);
const openGraph = () => app.commands.executeCommandById("graph:open");
// 同上:文件夹源对大小写敏感,靠不住,统一用小写前缀比
const pagesIn = (top) => {
  const prefix = top.toLowerCase() + "/";
  return dv.pages().where((p) => p.file.path.toLowerCase().startsWith(prefix));
};
const notes = pagesIn("Notes"), concepts = pagesIn("Concepts");
// Works/ 的稿子算进笔记数、笔记面板、最新笔记和今日编辑;不进双链数和随机重逢(那两处只算想通的东西)。
// README 是目录说明,不是稿子
const works = pagesIn("Works").where((p) => p.file.name.replace(/\.md$/i, "").toLowerCase() !== "readme");

// Dataview 的索引偶尔会整批漏掉文件(外部批量改名/移动时最容易发生,2026-08-16 就整个
// Notes/ 掉了),表现是笔记数变 0、随机重逢变白卡,而且不报任何错。跟 Obsidian 自己的
// 文件列表对一下,对不上就把话说明白,别让页面默默空着让人以为是没笔记
const vaultNotes = app.vault.getMarkdownFiles().filter((f) => f.path.toLowerCase().startsWith("notes/")).length;
if (vaultNotes > notes.length) {
  dv.container.createEl("div", {
    cls: "wb-heartbeat",
    text: `⚠️ Dataview 索引里少了 ${vaultNotes - notes.length} 篇笔记(库里 ${vaultNotes} 篇,索引里只有 ${notes.length} 篇)——按 Cmd+R 重启 Obsidian 重建索引`,
  });
}
const all = [...notes.array(), ...concepts.array()];
const edges = all.reduce((n, pg) => n + pg.file.outlinks.length, 0);
// 只认 frontmatter 的 created,不退回 file.ctime:文件系统时间戳是 git 写文件那一刻,
// 一次 clone 或 checkout 会把它整批刷成"刚才",拿它兜底等于把没写 created 的老笔记
// 全算成新增(2026-09-02 就是这么虚报的)。没写 created 就不算新增——宁可少算,
// 不能把"我不知道它什么时候建的"读成"它是今天建的"
const ctimeOf = (pg) => pg.created?.ts ?? (pg.created ? new Date(String(pg.created)).getTime() : 0);
const mtimeOf = (pg) => pg.file.mtime?.ts ?? 0;
// 「最新笔记」按 created 倒序取最新的 8 篇,不设时间窗口:按窗口算的话,
// 安静的一周数字是 0、面板是空的;按条数截,点开总能看到最近写了什么。
// 只要 8 篇、不要「展开全部」——取够 8 篇正好等于 renderRows 的默认上限,按钮就不会出现
const LATEST_LIMIT = 8;
const latestPages = [...notes.array(), ...works.array()]
  .filter(pg => ctimeOf(pg) > 0)
  .sort((a, b) => ctimeOf(b) - ctimeOf(a))
  .slice(0, LATEST_LIMIT);
// Works/ 默认不带 frontmatter,漏写 created 的稿子会从「最新笔记」里静默消失,所以当场点名
const worksNoCreated = works.array().filter((pg) => ctimeOf(pg) === 0);
if (worksNoCreated.length) dv.container.createEl("div", {
  cls: "wb-heartbeat",
  text: `⚠️ Works/ 里 ${worksNoCreated.length} 篇没写 created,不会出现在最新笔记:${worksNoCreated.map((pg) => pg.file.name).join("、")}`,
});
const fmt = (ms) => {
  if (!ms) return "";
  const d = new Date(ms);
  return `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// 默认只画前 limit 条,超出的用"展开全部(N)"收着;数组本身已 <= limit 时这个按钮不会出现
const renderRows = (host, arr, rightOf, limit = 8) => {
  if (!arr.length) { host.createEl("div", { cls: "wb-panel-empty", text: "还没有内容" }); return; }
  const listEl = host.createEl("div");
  let expanded = false;
  const draw = () => {
    listEl.innerHTML = "";
    const shown = expanded ? arr : arr.slice(0, limit);
    for (const pg of shown) {
      const row = listEl.createEl("div", { cls: "wb-panel-row" });
      row.createEl("span", { cls: "wb-panel-row-title", text: pg.file.name });
      row.createEl("span", { cls: "wb-panel-row-date", text: rightOf(pg) });
      row.onclick = () => open(pg.file.path);
    }
  };
  draw();
  if (arr.length > limit) {
    const more = host.createEl("div", { cls: "wb-panel-more", text: `展开全部(${arr.length})` });
    more.onclick = () => {
      expanded = !expanded;
      more.setText(expanded ? "收起" : `展开全部(${arr.length})`);
      draw();
    };
  }
};

// 笔记数据库.base 是生成产物(不是用户笔记),每次打开笔记面板都重新整份重写,保证分类跟 Notes/ 实际子文件夹同步
const NOTES_BASE_PATH = "Meta/笔记数据库.base";
const WORKS_CAT = "Works";
const buildNotesBase = async (catGroups) => {
  const esc1 = (s) => s.replace(/'/g, "''"); // YAML 单引号字符串里,单引号本身要写成两个单引号转义
  const esc2 = (s) => s.replace(/"/g, '\\"');
  const lines = ["views:"];
  // filterLines 是 filters: 下面那一层的 YAML 行(不含缩进),简单视图一行 and,全部笔记要嵌一层 or
  const pushView = (name, filterLines) => {
    lines.push("  - type: table");
    lines.push(`    name: "${esc2(name)}"`);
    lines.push("    filters:");
    for (const l of filterLines) lines.push("      " + l);
  };
  const q = (expr) => `'${esc1(expr)}'`;
  const notReadme = q(`file.path != "Works/README.md"`);
  pushView("全部笔记", ["or:", `  - ${q(`file.inFolder("Notes")`)}`, "  - and:", `      - ${q(`file.inFolder("Works")`)}`, `      - ${notReadme}`]);
  for (const [name] of catGroups) {
    if (name === WORKS_CAT) { pushView(name, ["and:", `  - ${q(`file.inFolder("Works")`)}`, `  - ${notReadme}`]); continue; }
    const filterExpr = name === "未分类" ? `file.folder == "Notes"` : `file.inFolder("Notes/${name}")`;
    pushView(name, ["and:", `  - ${q(filterExpr)}`]);
  }
  await app.vault.adapter.write(NOTES_BASE_PATH, lines.join("\n") + "\n");
};

const notesPanel = (host) => {
  const groups = new Map();
  for (const pg of notes) {
    const seg = pg.file.folder.split("/");
    const cat = seg.length > 1 ? seg[1] : "未分类";
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(pg);
  }
  if (works.length) groups.set(WORKS_CAT, works.array());
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
  // 分类列表立即可点击；后台导出 .base 与面板渲染分离，防止用户切换入口后旧异步任务回填面板。
  void buildNotesBase(sorted).catch(e=>console.warn("Home Notes base export failed",e));

  const searchWrap = host.createEl("div", { cls: "wb-panel-search" });
  const searchInput = searchWrap.createEl("input", { cls: "wb-panel-search-input" });
  searchInput.type = "text";
  searchInput.placeholder = "搜标题…";

  const catRow = host.createEl("div", { cls: "wb-cat-grid" });
  for (const [name, arr] of sorted) {
    const card = catRow.createEl("div", { cls: "wb-cat-card", attr: { title: name } });
    card.createEl("div", { cls: "wb-cat-num", text: String(arr.length) });
    card.createEl("div", { cls: "wb-cat-name", text: name });
    card.onclick = () => open(`${NOTES_BASE_PATH}#${name}`);
  }

  const resultHost = host.createEl("div");
  searchInput.oninput = () => {
    const q = searchInput.value.trim().toLowerCase();
    resultHost.innerHTML = "";
    if (!q) return;
    const hits = [...notes.array(), ...works.array()]
      .filter((pg) => pg.file.name.toLowerCase().includes(q))
      .sort((a, b) => mtimeOf(b) - mtimeOf(a));
    renderRows(resultHost, hits, (pg) => fmt(mtimeOf(pg)));
  };
};

// 每天随机挑 CONCEPT_PICK_N 个而非固定按入链榜排序,避免每次点开都是同一批热门概念,埋没冷门概念
const CONCEPT_PICK_N = 9;
const conceptsPanel = (host) => {
  const conceptArr = concepts.array();
  const showAll = conceptArr.length <= CONCEPT_PICK_N;
  let pick = conceptArr;
  if (!showAll) {
    let seed = Math.floor(Date.now() / 86400000);
    const rand = () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const shuffled = [...conceptArr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    pick = shuffled.slice(0, CONCEPT_PICK_N);
  }
  const grid = host.createEl("div", { cls: "wb-cat-grid" });
  for (const pg of pick) {
    const card = grid.createEl("div", { cls: "wb-cat-card", attr: { title: pg.file.name } });
    card.createEl("div", { cls: "wb-cat-num", text: String(pg.file.inlinks.length) });
    card.createEl("div", { cls: "wb-cat-name", text: pg.file.name });
    card.onclick = () => open(pg.file.path);
  }
  host.createEl("div", {
    cls: "wb-panel-caption",
    text: showAll
      ? `🌿 概念库还没到 ${CONCEPT_PICK_N} 个,全部在这了`
      : `🌿 今日概念`,
  });
};

const latestPanel = (host) => renderRows(host, latestPages, (pg) => fmt(ctimeOf(pg)));
// 这颗胶囊切的是"今天"这一天,不是"最近 N 条"——按条数截会在改得多的那天把早上的挤掉,
// 按当天零点截才保证一天之内动过的一条都不漏。右列给时刻不给日期:同一天里每行日期都一样,
// 时刻才分得出先后
const startOfToday = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); })();
const hhmm = (ms) => {
  if (!ms) return "";
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const editedToday = [...all, ...works.array()]
  .filter((pg) => mtimeOf(pg) >= startOfToday)
  .sort((a, b) => mtimeOf(b) - mtimeOf(a));
const recentPanel = (host) => {
  // 空态要说清是"今天没动过"而不是"库里没内容",否则看起来像 Dataview 又漏索引了
  if (!editedToday.length) {
    host.createEl("div", { cls: "wb-panel-empty", text: "今天还没动过任何一条" });
    return;
  }
  renderRows(host, editedToday, (pg) => hhmm(mtimeOf(pg)));
  host.createEl("div", { cls: "wb-panel-caption", text: `🕘 今天编辑过 ${editedToday.length} 条` });
};

// 最近浏览读 Obsidian 自己的最近打开列表(每台设备各记各的),不另存任何文件。
// 要在点开面板那一刻现读:列表随时在变,建页面时读一次的话,面板里永远是刷新前的。
// 只留 md、去掉 Home 自己(工作台是每次打开的起点,留着会永远占第一位)、
// 在库里已经不存在的路径(改名/删除后列表里会残留)也要滤掉。
// 根目录的文件也不要:库里的内容都在文件夹下,根目录只有 Home 和规则文件,
// 手机本地多出来的根目录同名副本(点了找不到目标的链接会新建)会因为一直没被重开而沉在末行
const RECENT_LIMIT = 8;
const recentViewed = () => (app.workspace.getLastOpenFiles?.() ?? [])
  .filter((p) => p.toLowerCase().endsWith(".md") && p.includes("/"))
  .map((p) => app.vault.getAbstractFileByPath(p))
  .filter(Boolean)
  .slice(0, RECENT_LIMIT);
const viewedPanel = (host) => {
  const files = recentViewed();
  if (!files.length) { host.createEl("div", { cls: "wb-panel-empty", text: "还没有浏览记录" }); return; }
  const listEl = host.createEl("div");
  for (const f of files) {
    const row = listEl.createEl("div", { cls: "wb-panel-row" });
    row.createEl("span", { cls: "wb-panel-row-title", text: f.basename });
    // 右列给顶层文件夹:这份列表没有打开时刻,编辑时间又会把"看过"误读成"改过"
    row.createEl("span", { cls: "wb-panel-row-date", text: f.path.split("/").length > 1 ? f.path.split("/")[0] : "" });
    row.onclick = () => open(f.path);
  }
};

// 四格核心统计入口，下方是两条独立的近期阅读入口。
// Dataview 重新执行时，不在同一个嵌入容器重复保留快捷入口和面板。
for(const old of dv.container.querySelectorAll(".wb-quicknav, .wb-panel"))old.remove();
const quickNav = dv.container.createEl("div", { cls: "wb-quicknav" });
const bar = quickNav.createEl("div", { cls: "wb-cards" });
const recentLinks = quickNav.createEl("div", { cls: "wb-recent-tools" });
const panel = dv.container.createEl("div", { cls: "wb-panel" });
panel.hidden = true;

let activeCard = null;
const addTab = (icon, num, lbl, render, host = bar, style = "wb-card") => {
  const card = host.createEl("div", { cls: style });
  card.setAttribute("role", "button");card.tabIndex = 0;
  card.setAttribute("aria-expanded", "false");
  card.createEl("span", { cls: "wb-num", text: num === "" ? icon : `${icon} ${num}` });
  card.createEl("span", { cls: "wb-lbl", text: lbl });
  if (style === "wb-recent-link") card.createEl("span", { cls: "wb-recent-arrow", text: "›", attr: { "aria-hidden": "true" } });
  const toggle = () => {
    panel.innerHTML = "";
    if (activeCard === card) {
      activeCard = null;
      card.classList.remove("is-active");card.setAttribute("aria-expanded", "false");
      panel.hidden = true;
      return;
    }
    if (activeCard) {activeCard.classList.remove("is-active");activeCard.setAttribute("aria-expanded", "false");}
    activeCard = card;
    card.classList.add("is-active");card.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    render(panel);
  };
  card.addEventListener("click", toggle);
  card.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {e.preventDefault();toggle();}
  });
};

addTab("📝", notes.length + works.length, "笔记", notesPanel);
addTab("🌿", concepts.length, "概念", conceptsPanel);

// 双链不展开页内面板,直接跳转 Obsidian 原生图谱——图谱是独立可视化,塞进小面板意义不大
const linksCard = bar.createEl("div", { cls: "wb-card" });
linksCard.setAttribute("role", "button");linksCard.tabIndex = 0;
linksCard.createEl("span", { cls: "wb-num", text: `🕸️ ${edges}` });
linksCard.createEl("span", { cls: "wb-lbl", text: "双链" });
linksCard.onclick = openGraph;
linksCard.addEventListener("keydown", e => {if (e.key === "Enter" || e.key === " ") {e.preventDefault();openGraph();}});

addTab("🕘", editedToday.length, "今日编辑", recentPanel);
addTab("🌱", "", "最新笔记", latestPanel, recentLinks, "wb-recent-link");
addTab("👀", "", "最近浏览", viewedPanel, recentLinks, "wb-recent-link");

// 只在 Home 的单次初始化中查找当前标签页，不回退到整个 document.body。
 // 不使用 DOM Observer、循环扫描或重试计时器。
const editorialRoot=()=>dv.container.closest(".workspace-leaf")||
  dv.container.closest(".workbench")||dv.container;
const editorialMobile=()=>Boolean(
  app.isMobile===true||document.body.classList.contains("is-mobile")||
  (window.matchMedia?.("(hover: none) and (pointer: coarse)")?.matches&&window.innerWidth<=600)
);
const setEditorialPlatform=()=>{
  const root=editorialRoot(),mobile=editorialMobile();
  if(root.matches?.(".workbench"))root.classList.toggle("wb-editorial-mobile",mobile);
  for(const view of root.querySelectorAll(".workbench"))view.classList.toggle("wb-editorial-mobile",mobile);
  return mobile;
};
// 新闻保持原 Markdown 数据，若单次初始化时已渲染则用原生 details 独立展开。
const enhanceFeed=()=>{
  // 同一 leaf 的 Live Preview/阅读视图可能各自有一个 Callout，不能只增强找到的第一张。
  for(const feed of editorialRoot().querySelectorAll('.callout[data-callout="feed"]')){
    if(feed.classList.contains("wb-feed-native-mode"))continue;
    const content=feed.querySelector(".callout-content");if(!content)continue;
    const nodes=Array.from(content.children),groups=[];
    for(const el of nodes){
      if(el.tagName==="P"&&el.firstElementChild?.tagName==="STRONG")groups.push({heading:el,body:[]});
      else if(groups.length&&el.tagName!=="HR")groups[groups.length-1].body.push(el);
    }
    if(groups.length!==4)continue; // 等 Markdown 完全渲染好再按四条独立分组。
    for(const group of groups){
      const det=content.createEl("details",{cls:"wb-feed-native"});
      const summary=det.createEl("summary",{cls:"wb-feed-native-head"});
      summary.appendChild(group.heading);
      for(const el of group.body)det.appendChild(el);
    }
    nodes.filter(el=>el.tagName==="HR").forEach(el=>el.remove());
    feed.classList.add("wb-feed-native-mode");
  }
};
// 原生 details 提供展开/收起状态；JS 只同步内容可见性。
const enhanceExplore=()=>{
  for(const kind of ["draw","seed","read"]){
    for(const card of editorialRoot().querySelectorAll('.callout[data-callout="'+kind+'"]')){
      if(kind==="draw"&&card.classList.contains("wb-explore-entry"))continue;
      // 手机用原生折叠；桌面直接展示全文，不能继承手机的旧隐藏状态。
      const hasToggle=Boolean(card.querySelector(".wb-explore-native"));
      const mobile=editorialMobile();
      const hiddenBody=Array.from(card.querySelector(".callout-content")?.children||[])
        .some(node=>node.hidden&&!node.classList.contains("wb-seed-sources"));
      if(kind!=="draw"&&card.classList.contains("wb-explore-entry")
        &&(mobile?hasToggle:(!hasToggle&&card.classList.contains("wb-explore-expanded")&&!hiddenBody)))continue;
      const title=card.querySelector(".callout-title"),content=card.querySelector(".callout-content");
      if(!title||!content)continue;
      try{
      if(kind==="draw"){
        const first=Array.from(content.children).find(x=>x.tagName==="P");
        const link=first?.querySelector("a[href]");
        if(link&&!content.querySelector(".wb-draw-sources")){
          const row=content.createEl("div",{cls:"wb-seed-sources wb-draw-sources"});
          row.createEl("span",{text:"来源 · "});row.appendChild(link.cloneNode(true));
          first.classList.add("wb-draw-original-source");
        }
        const ol=content.querySelector("ol");
        if(ol)Array.from(ol.children).slice(1).forEach(x=>{x.hidden=true;});
        card.classList.add("wb-explore-entry","wb-explore-draw");
        continue;
      }
      if(kind==="seed"&&!content.querySelector(".wb-seed-sources")){
        const links=[...content.querySelectorAll("a[href]")].slice(0,2);
        if(links.length){
          const sources=content.createEl("div",{cls:"wb-seed-sources"});
          sources.createEl("span",{text:"来源 · "});
          links.forEach((a,i)=>{if(i)sources.appendChild(document.createTextNode(" · "));sources.appendChild(a.cloneNode(true));});
        }
      }
      if(kind==="read"){
        const label=title.querySelector(".callout-title-inner");
        if(label)label.textContent="📖 今日一读";
      }
      title.querySelector(".wb-explore-native")?.remove();
      if(!mobile){
        // 桌面不创建折叠控件；清理缓存中所有旧版 hidden，显示补注、推论与落点。
        for(const node of Array.from(content.children))node.hidden=false;
        card.classList.add("wb-explore-entry","wb-explore-"+kind,"wb-explore-expanded");
        continue;
      }
      // 仅手机保留原生折叠和逐段显隐。
      card.classList.remove("wb-explore-expanded");
      const det=title.createEl("details",{cls:"wb-explore-native"});
      const summary=det.createEl("summary",{text:"阅读全文 ↓"});
      summary.setAttribute("aria-label","展开或收起正文");
      const children=Array.from(content.children),first=children.find(x=>x.tagName==="P");
      const sync=()=>{
        const open=det.open;
        card.classList.toggle("wb-explore-expanded",open);
        for(const x of children){
          const sources=x.classList.contains("wb-seed-sources");
          x.hidden=sources?open:(!open&&!(x.tagName==="H4"||x===first));
        }
        summary.setText(open?"收起 ↑":"阅读全文 ↓");
      };
      det.addEventListener("toggle",sync);
      card.classList.add("wb-explore-entry","wb-explore-"+kind);
      sync();
      }catch(e){console.warn("Home "+kind+" native details enhancement failed",e);}
    }
  }
};
// 下方 Callout 可能在 450ms 后才渲染到 DOM：首次初始化照旧，
// 两端均等待延伸／一读的折叠入口挂载，监听当前 leaf 的新增节点直到两者就绪。
// 监听最多持续 15 秒，并在 Dataview 卸载时清理；不做常驻轮询或全局扫描。
let editorialDisposed=false;
let editorialObserver=null,editorialWatchdog=null;
const exploreReady=()=>{
  const root=editorialRoot(),mobile=editorialMobile();
  return ["seed","read"].every(kind=>{
    const cards=Array.from(root.querySelectorAll('.callout[data-callout="'+kind+'"]'));
    return cards.length>0 && cards.every(card=>
      card.classList.contains("wb-explore-entry")&&
        (mobile?Boolean(card.querySelector(".wb-explore-native"))
          :card.classList.contains("wb-explore-expanded")
            &&!card.querySelector(".wb-explore-native"))
    );
  });
};
const stopEditorialWatch=()=>{
  editorialObserver?.disconnect();
  editorialObserver=null;
  if(editorialWatchdog!==null)clearTimeout(editorialWatchdog);
  editorialWatchdog=null;
};
const mountEditorialOnce=()=>{
  if(editorialDisposed)return;
  try{setEditorialPlatform();}catch(e){console.warn("Home 平台样式初始化失败",e);}
  for(const [name,fn] of [["feed",enhanceFeed],["explore",enhanceExplore]]){
    try{fn();}catch(e){console.warn("Home "+name+" 初始化失败",e);}
  }
  if(exploreReady())stopEditorialWatch();
};
const startEditorialMount=()=>{
  mountEditorialOnce();
  if(editorialDisposed||exploreReady()||typeof MutationObserver!=="function")return;
  editorialObserver=new MutationObserver(()=>mountEditorialOnce());
  editorialObserver.observe(editorialRoot(),{childList:true,subtree:true});
  editorialWatchdog=setTimeout(stopEditorialWatch,15000);
};
const editorialTimer=setTimeout(startEditorialMount,450);
dv.component?.register?.(()=>{
  editorialDisposed=true;
  clearTimeout(editorialTimer);
  stopEditorialWatch();
});
```

```dataviewjs
const p = dv.current();
// closest(".workbench") 而非 querySelector——reading/source 两个视图容器都在 DOM 里,querySelector 只会拿第一个,可能拿到隐藏的那个
const root = dv.container.closest(".workbench");

// 清掉历史版本用 setProperty 写在容器上的内联变量。这两个变量的定义已经搬回 CSS,
// 但内联值挂在 DOM 元素上,删掉写它的代码并不会让它消失——只要视图不被重建就一直
// 压着 CSS 里的新值(2026-08-16:胶囊死活不变色就是 --wb-accent 还留着画作取的土黄)。
// 每次渲染主动 remove 一次,不用靠用户重启 Obsidian
root?.style.removeProperty("--wb-accent");
root?.style.removeProperty("--wb-page-gradient");

const banner = dv.container.createEl("div", { cls: "wb-daily-painting" });
// 美术馆式陈列：左侧原作装裱在展墙上，右侧以作品墙签呈现信息；布局由 CSS 响应式控制。
const imgWrap = banner.createEl("div", { cls: "wb-daily-painting-imgwrap" });
const bimg = imgWrap.createEl("img", { cls: "wb-daily-painting-img" });
if (p["painting-url"]) bimg.src = p["painting-url"];
bimg.alt = String(p["painting-title"] ?? "每日画作");
// 原作保持完整比例、不裁切；衬纸与画框只由 CSS 呈现，不改动作品图像。
const caption = banner.createEl("div", { cls: "wb-daily-painting-side" });
const artworkTitleText = String(p["painting-title"] ?? "").trim();
const artworkTitleMatch = artworkTitleText.match(/^(.+?)《(.+?)》(?:\((.*?)\))?$/);
caption.createEl("div", { cls: "wb-daily-painting-kicker", text: "今日展出" });
if (artworkTitleMatch) {
  caption.createEl("div", { cls: "wb-daily-painting-name", text: artworkTitleMatch[2] });
  caption.createEl("div", { cls: "wb-daily-painting-artist", text: artworkTitleMatch[1] });
  if (artworkTitleMatch[3]) {
    caption.createEl("div", { cls: "wb-daily-painting-meta", text: artworkTitleMatch[3].replace(/、/g, " · ") });
  }
} else if (artworkTitleText) {
  caption.createEl("div", { cls: "wb-daily-painting-name", text: artworkTitleText });
}
caption.createEl("div", { cls: "wb-daily-painting-desc", text: p["painting-intro"] ?? "" });
// 导览默认收起:手机上卡片本来就占满一屏,展开与否由用户决定。每行「标签:正文」,标签加粗
const guide = String(p["painting-guide"] ?? "").trim();
if (guide) {
  const det = caption.createEl("details", { cls: "wb-painting-guide" });
  det.createEl("summary", { text: "看懂这幅画" });
  for (const row of guide.split("\n")) {
    const m = row.match(/^([^::]+)[::](.*)$/);
    const para = det.createEl("p");
    para.style.cssText = `margin:8px 0 0; ${m && m[1] === "资料" ? "font-size:0.85em; opacity:0.6;" : ""}`;
    if (m) { para.createEl("strong", { text: m[1] + " " }); para.appendText(m[2].trim()); }
    else para.setText(row);
  }
}

// 2026-08-16 删掉「按当天画作取主色调写进 --wb-accent」那段(canvas 采样 + 色相分桶投票)。
// 用户要求胶囊固定用浅紫:强调色每天跟着画走,意味着整页配色每天赌一次运气,今天是土黄
// 明天可能是墨绿,跟页面底色撞不撞全看画。--wb-accent 现在在 CSS 里直接指向 --wb-tint。

const gen = p.generated;
const genMs = gen?.toMillis ? gen.toMillis() : (gen ? new Date(String(gen)).getTime() : NaN);
const ageH = isNaN(genMs) ? Infinity : (Date.now() - genMs) / 36e5;
if (ageH > 48) dv.container.createEl("div", {
  cls: "wb-heartbeat",
  text: `⚠️ 工作台已 ${isFinite(ageH) ? Math.floor(ageH / 24) + " 天" : "很久"}没更新,每日任务可能没在跑`,
});
```

```dataviewjs
// 🌿 生活节奏：今日事项与真实记录分层；成长区自动呈现已有笔记，不推断进步结论。
const RHYTHM="Profile/成长轨迹.md";
const WEEK_PLAN="Profile/每周计划.md";
const FITNESS_NOTE="Notes/个人/身体/公司健身房四周入门计划-每周两次力量两次爬坡.md";
const MONTH_GOAL_SOURCE="Profile/2027年度生活地图.md";
// 所有日期使用 Asia/Shanghai 北京时间，周日17:00之后预览下周重点。
const file=app.vault.getAbstractFileByPath(RHYTHM),weekFile=app.vault.getAbstractFileByPath(WEEK_PLAN),fitnessFile=app.vault.getAbstractFileByPath(FITNESS_NOTE),monthGoalFile=app.vault.getAbstractFileByPath(MONTH_GOAL_SOURCE);
// 每个可见/编辑视图各自管理生活卡，避免共用 workspace-leaf 的隐藏视图抢走根节点。
// Obsidian 可能先执行 DataviewJS、随后才把容器接入 DOM，不能用 isConnected 阻止首次渲染。
const rhythmHost=dv.container.closest(".markdown-preview-view.workbench, .markdown-source-view.workbench")||
  dv.container.closest(".workspace-leaf")||dv.container;
const rhythmRegistry=window.__jadeWorkbenchRhythmRoots||
  (window.__jadeWorkbenchRhythmRoots=new WeakMap());
for(const old of rhythmHost.querySelectorAll(".wb-habits"))old.remove();
const root=dv.container.createEl("div",{cls:"wb-habits"});
root.createEl("div",{cls:"wb-rhythm-loading",text:"正在加载今日概览…",attr:{"aria-live":"polite"}});
const rhythmInstance={root};
rhythmRegistry.set(rhythmHost,rhythmInstance);
// 实例身份+Dataview 的 dispose 才是生命周期边界；root.isConnected 在首次挂载前可能为 false。
const rhythmActive=()=>rhythmRegistry.get(rhythmHost)===rhythmInstance;
// 只在创建时清理当前视图的旧生活卡，不订阅 DOM 变化，不周期扫描页面。
if(dv.component?.register)dv.component.register(()=>{
  if(rhythmRegistry.get(rhythmHost)===rhythmInstance){
    rhythmRegistry.delete(rhythmHost);
    root.remove();
  }
});
function list(text,section){
  const lines=text.split(/\r?\n/),start=lines.findIndex(s=>s.trim()==="## "+section);
  if(start<0)throw Error("缺少栏目："+section);
  let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
  return lines.slice(start+1,end).filter(s=>/^\s*-\s+/.test(s)).map(s=>s.replace(/^\s*-\s+/,"").split("|").map(x=>x.trim()));
}
function label(parent,text){
  const div=parent.createEl("div",{text});div.style.cssText="padding:5px 0;line-height:1.5;";return div;
}
function row(parent,name,value){
  const line=parent.createEl("div",{cls:"wb-habit wb-rhythm-row"});
  if(name)line.createEl("span",{cls:"wb-rhythm-row-name",text:name});
  line.createEl("span",{cls:"wb-rhythm-row-value",text:value});
  return line;
}
function dailyFitness(text,day){
  const lines=text.split(/\r?\n/);
  const start=lines.findIndex(s=>s.trim()==="## 每日任务表");
  if(start<0)return null;
  for(let i=start+1;i<lines.length&&!/^##\s/.test(lines[i]);i++){
    const m=lines[i].match(/^\|\s*(周[一二三四五六日])\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|?\s*$/);
    if(m&&m[1]===day)return {task:m[2].trim(),duration:m[3].trim()};
  }
  return null;
}
function personalFitness(rows){
  const words=/(健身|锻炼|训练|力量[ABＡＢ]?|爬坡|快走|慢跑|跑步|游泳|骑行|瑜伽|普拉提|拉伸|有氧|体能|跳操|跳舞|舞蹈|攀岩|深蹲|俯卧撑|划船|运动课)/;
  return rows.some(r=>r[1]==="运动"||words.test(r.slice(1).join("｜")));
}
let lastRenderedDate=null,renderSerial=0;
function rowFor(parts){
  if(parts.some(x=>String(x).includes("|")))throw Error("Unescaped field separator");
  return "- "+parts.join(" | ");
}
function openNote(parent,text,path){
  if(!path||!app.vault.getAbstractFileByPath(path))return;
  const link=parent.createEl("a",{cls:"wb-rhythm-link",text});
  link.href="#";
  link.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(path,"",false);});
}

function parseMonthlyGoal(rows,key){
 const state={main:"",extras:[]};
 for(const r of rows.filter(r=>r[0]===key&&r[1])){
   const typed=r[1]==="主线"||r[1]==="补充";
   const value=(typed?r.slice(2):r.slice(1)).join("／").trim();
   if(!value)continue;
   if(r[1]==="主线"&&!state.main)state.main=value;
   else if(r[1]==="主线")state.extras.push(value);
   else if(r[1]==="补充")state.extras.push(value);
   else if(!state.main)state.main=value;
   else state.extras.push(value);
 }
 return state;
}
function possiblyRelevant(goal,record){
 if(!goal||!record)return false;
 const fields=[
   ["设计","作品集","界面","交互","视觉","审美"],
   ["写作","文章","创作","内容","输出","表达","分享"],
   ["英语","英文","口语","语言学习"],
   ["运动","健身","训练","力量","爬坡","舞蹈","跳舞"],
   ["旅行","城市","展览","博物馆","建筑","文化","故居"],
   ["阅读","读书","书籍","哲学","认知"],
   ["存款","财务","预算","消费","购物"],
   ["人际","关系","边界","倾听","社交","沟通"],
   ["日常","生活节奏","秩序","习惯","作息","睡眠"]
 ];
 return fields.some(g=>g.some(w=>goal.includes(w))&&g.some(w=>record.includes(w)));
}

function rewriteMonthGoals(text,key,main,extras){
 if(!main||extras.length>2)throw Error("Invalid monthly focus");
 const lines=text.split(/\r?\n/),start=lines.findIndex(x=>x.trim()==="## 月度目标");
 if(start<0)throw Error("Missing 月度目标");
 let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
 const kept=lines.slice(start+1,end).filter(s=>{
   if(!/^\s*-\s+/.test(s))return true;
   return s.replace(/^\s*-\s+/,"").split("|")[0].trim()!==key;
 });
 while(kept.length&&!kept[kept.length-1].trim())kept.pop();
 const inserted=[rowFor([key,"主线",main]),...extras.map(t=>rowFor([key,"补充",t]))];
 return lines.slice(0,start+1).concat(kept,["",...inserted,""],lines.slice(end)).join("\n");
}
function changeGrowthMoment(raw,mode,id,content,date){
  const lines=raw.split(/\r?\n/),start=lines.findIndex(s=>s.trim()==="## 成长瞬间");
  if(start<0)throw Error("Missing 成长瞬间");
  let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
  const inside=lines.slice(start+1,end);
  const rowAt=inside.findIndex(line=>/^\s*-\s+/.test(line)&&line.replace(/^\s*-\s+/,"").split("|")[0].trim()===id);
  if(mode==="add"){
    if(rowAt>=0||!date||!content)throw Error("Duplicate or empty growth moment");
    while(inside.length&&!inside[inside.length-1].trim())inside.pop();
    inside.push("",rowFor([id,date,content]),"");
  }else{
    if(rowAt<0)throw Error("Growth moment was edited elsewhere");
    if(mode==="delete")inside.splice(rowAt,1);
    else if(mode==="edit"){
      if(!content)throw Error("Empty growth moment");
      const originalDate=inside[rowAt].replace(/^\s*-\s+/,"").split("|")[1].trim();
      inside[rowAt]=rowFor([id,originalDate,content]);
    }else throw Error("Unknown growth moment change");
  }
  return lines.slice(0,start+1).concat(inside,lines.slice(end)).join("\n");
}
function cleanGrowthText(value){
  return String(value||"").trim().replace(/\r?\n+/g,"；").replace(/\|/g,"｜").slice(0,500);
}
async function render(){
  const thisRender=++renderSerial;
  if(!rhythmActive())return;
  // 「相关页面」在 Home 底部默认收起，不继承上次展开状态。
  // 异步读取时保留现有内容或加载提示，只有成功拿到最新数据才清屏重画。
  if(!weekFile){root.empty();label(root,"请先同步每周计划文件。");return;}
  let weekTasks,dayTasks,fitnessText="";
  try{
    if(!weekFile)throw Error("Missing weekly file");
    const weekly=await app.vault.read(weekFile);
    weekTasks=list(weekly,"周重点");dayTasks=list(weekly,"确定日期");
    if(fitnessFile)try{fitnessText=await app.vault.read(fitnessFile);}catch(e){}
  }catch(e){
    if(thisRender===renderSerial&&rhythmActive()){
      root.empty();
      label(root,"生活节奏暂时无法读取，请确认「每周计划」已同步。");
    }
    console.warn("Home 生活节奏读取失败",e);
    return;
  }
  // 旧一轮异步读取较晚完成时，不能再把「近期安排」叠加到新一轮界面。
  if(thisRender!==renderSerial||!rhythmActive())return;
  root.empty();
  const cn=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  const nowDate=[cn.year,cn.month,cn.day].join("-"),dateUTC=Date.parse(nowDate+"T00:00:00Z");
  if(lastRenderedDate!==nowDate)lastRenderedDate=nowDate;
  const day=new Date(dateUTC).getUTCDay();
  const weekMonday=new Date(dateUTC-((day+6)%7)*86400000).toISOString().slice(0,10);
  const previewNext=day===0&&Number(cn.hour)>=17;
  const visibleMonday=previewNext?new Date(Date.parse(weekMonday+"T00:00:00Z")+7*86400000).toISOString().slice(0,10):weekMonday;
  // 生活两张卡保持；不再重复顶部总标题，左侧以「今日计划」与右侧「本周计划」平级展示。
  const lifeCore=root.createEl("div",{cls:"wb-life-core"});
  const todayArea=lifeCore.createEl("section",{cls:"wb-life-section wb-life-today"});
  const todayPlan=todayArea.createEl("section",{cls:"wb-today-plan"});
  todayPlan.createEl("div",{cls:"wb-life-subheading wb-today-plan-heading",text:"今日计划"});
  const todayEvents=dayTasks.filter(r=>r[0]===nowDate).map(r=>r.slice(1).join("｜")).filter(Boolean);
  if(todayEvents.length){
    todayEvents.forEach(x=>row(todayPlan,"",x));
  }else{
    todayPlan.createEl("div",{cls:"wb-today-plan-empty",text:"今天暂无确定日期的安排"});
  }
  const todayWeekEnd=new Date(Date.parse(weekMonday+"T00:00:00Z")+6*86400000).toISOString().slice(0,10);
  const thisWeekFitness=weekTasks.filter(r=>r[0]===weekMonday).concat(dayTasks.filter(r=>r[0]>=weekMonday&&r[0]<=todayWeekEnd));
  const ownFitness=personalFitness(thisWeekFitness);
  const weekday=["周日","周一","周二","周三","周四","周五","周六"][day];
  const todayFitness=!ownFitness&&fitnessText?dailyFitness(fitnessText,weekday):null;
  if(todayFitness){
    const schedule=todayFitness.duration==="无需训练"?todayFitness.task:todayFitness.task+" · "+todayFitness.duration;
    const fitnessRow=row(todayArea,"运动参考",schedule);
    fitnessRow.classList.add("wb-fitness-row");
    if(fitnessFile)openNote(fitnessRow,"训练详情 ↗",FITNESS_NOTE);
  }
  // 饮食是单独的灵感，不把菜式当成今天已确定的计划。
  const mealArea=todayArea.createEl("section",{cls:"wb-meal-options"});
  // 周重点保留原始文本、不做打卡；周与月计划合并到同一张卡。
  const plansArea=lifeCore.createEl("section",{cls:"wb-life-section wb-life-plan"});
  const focus=weekTasks.filter(r=>r[0]===visibleMonday&&r.length>=3&&r.slice(2).some(x=>x));
  if(focus.length){
    const weekArea=plansArea.createEl("div",{cls:"wb-life-plan-week"});
    weekArea.createEl("div",{cls:"wb-life-subheading",text:previewNext?"下周计划":"本周计划"});
    focus.slice(0,4).forEach(r=>row(weekArea,r[1]||"",r.slice(2).join("｜")));
    if(focus.length>4)label(weekArea,"还有 "+(focus.length-4)+" 项计划，详见每周计划。");
  }
  // 保留当日日记写入逻辑，完成布局后移动到底部快捷操作行。
  const diaryForm=lifeCore.createEl("div",{cls:"wb-diary-compose"});
  const diaryToggle=diaryForm.createEl("button",{cls:"wb-life-quick-trigger",text:"＋ 写日记"});
  diaryToggle.type="button";diaryToggle.setAttribute("aria-expanded","false");
  const diaryEditor=diaryForm.createEl("div",{cls:"wb-diary-editor wb-life-quick-panel"});
  diaryEditor.hidden=true;
  const diaryInput=diaryEditor.createEl("textarea",{attr:{
    rows:"3",placeholder:"今天发生了什么？也可以记下今天的一点「火苗」。","aria-label":"今日日记"
  }});
  const diaryActions=diaryEditor.createEl("div",{cls:"wb-diary-actions"});
  const diarySave=diaryActions.createEl("button",{text:"保存日记"});
  diarySave.type="button";
  const diaryStatus=diaryEditor.createEl("div",{cls:"wb-diary-status",attr:{"aria-live":"polite"}});
  const beijingDay=()=>{
    const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{
      timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"
    }).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
    return [parts.year,parts.month,parts.day].join("-");
  };
  // 有日期段就追加到段末；没有则按日期插入，旧日记不覆盖、不重写。
  const insertDiary=(raw,date,entry)=>{
    const heading="## "+date;
    const found=new RegExp("^## "+date+"[ \\t]*$","m").exec(raw);
    const dates=/^## (\d{4}-\d{2}-\d{2})[ \t]*$/gm;
    if(found){
      const start=found.index+found[0].length; dates.lastIndex=start;
      const next=dates.exec(raw),end=next?next.index:raw.length;
      const existing=raw.slice(start,end).replace(/\n*$/,"");
      return raw.slice(0,start)+existing+"\n\n"+entry+"\n\n"+raw.slice(end);
    }
    let match;
    while((match=dates.exec(raw))!==null){
      if(match[1]>date){
        const before=raw.slice(0,match.index).replace(/\n*$/,"");
        return before+(before?"\n\n":"")+heading+"\n\n"+entry+"\n\n"+raw.slice(match.index);
      }
    }
    const before=raw.replace(/\n*$/,"");
    return before+(before?"\n\n":"")+heading+"\n\n"+entry+"\n";
  };
  diarySave.addEventListener("click",async()=>{
    const entry=diaryInput.value;
    if(!entry.trim())return;
    diarySave.disabled=true;diaryStatus.setText("");
    try{
      if(typeof app.vault.process!=="function")throw Error("Vault.process unavailable");
      const date=beijingDay(),year=date.slice(0,4),month=date.slice(0,7);
      const folder="Diary/"+year,path=folder+"/"+month+".md";
      if(!app.vault.getAbstractFileByPath(folder)){
        try{await app.vault.createFolder(folder);}
        catch(e){if(!app.vault.getAbstractFileByPath(folder))throw e;}
      }
      let file=app.vault.getAbstractFileByPath(path);
      if(!file){
        try{file=await app.vault.create(path,insertDiary("",date,entry));}
        catch(e){
          file=app.vault.getAbstractFileByPath(path);
          if(!file)throw e;
          await app.vault.process(file,raw=>insertDiary(raw,date,entry));
        }
      }else await app.vault.process(file,raw=>insertDiary(raw,date,entry));
      diaryInput.value="";
      diaryStatus.setText("已保存至 "+date+"，可继续写。");
      const old=diaryActions.querySelector(".wb-diary-open");
      if(old)old.remove();
      const view=diaryActions.createEl("a",{cls:"wb-rhythm-link wb-diary-open",text:"查看当日日记 ↗",attr:{href:"#"}});
      view.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(path,"/",false);});
    }catch(e){
      diaryStatus.setText("保存失败，文字仍在输入框。请检查同步后重试。");
    }finally{diarySave.disabled=false;}
  });
  // 月度主线由本人决定，最多两条补充；只在这里编辑年度地图的数据。
  const monthKey=nowDate.slice(0,7);
  let goals={main:"",extras:[]},facts=[],readable=false;
  if(monthGoalFile){
    try{
      const source=await app.vault.read(monthGoalFile);
      goals=parseMonthlyGoal(list(source,"月度目标"),monthKey);
      facts=list(source,"足迹").filter(r=>{
        const path=(r[3]||"").split("#")[0];
        return r.length>=4&&r[0].startsWith(monthKey+"-")&&
          path.startsWith("Diary/")&&Boolean(app.vault.getAbstractFileByPath(path));
      });
      readable=true;
    }catch(e){}
  }
  if(thisRender!==renderSerial||!rhythmActive())return;
  const goalArea=plansArea.createEl("section",{cls:"wb-life-plan-month wb-month-goals"});
  const monthHead=goalArea.createEl("div",{cls:"wb-month-inline-head"});
  monthHead.createEl("div",{cls:"wb-life-subheading",text:"本月主线 · "+Number(cn.month)+"月"});
  const monthPreview=goalArea.createEl("div",{cls:goals.main?"wb-month-main":"wb-growth-empty",
    text:goals.main|| (readable?"本月还没有设定主线，可以留白。":"月度目标数据暂时无法读取。")});
  // 编辑入口紧贴主线；在一次本地草稿中管理主线与最多两条补充方向，取消时不写文件。
  if(readable){
    const editToggle=monthHead.createEl("button",{cls:"wb-month-edit-toggle",
      text:goals.main?"✎ 编辑":"＋ 设置",attr:{"aria-expanded":"false"}});
    editToggle.type="button";
    const editForm=goalArea.createEl("div",{cls:"wb-month-inline-edit"});
    editForm.hidden=true;
    editForm.createEl("div",{cls:"wb-month-inline-title",text:"编辑本月计划"});
    const mainLabel=editForm.createEl("label",{cls:"wb-month-inline-field"});
    mainLabel.createEl("span",{text:"主线"});
    const mainInput=mainLabel.createEl("input",{cls:"wb-month-goal-input",attr:{
      type:"text",maxlength:"100",placeholder:"这个月最想推进的一件事","aria-label":"本月主线"}});
    mainInput.value=goals.main;
    const extraSection=editForm.createEl("div",{cls:"wb-month-inline-directions"});
    const extraList=extraSection.createEl("div",{cls:"wb-month-inline-extra-list"});
    const addDirection=extraSection.createEl("button",{cls:"wb-month-add-direction",text:"＋ 添加方向"});
    addDirection.type="button";
    const error=editForm.createEl("div",{cls:"wb-month-edit-error",attr:{"aria-live":"polite"}});
    const actions=editForm.createEl("div",{cls:"wb-month-inline-actions"});
    const cancel=actions.createEl("button",{cls:"wb-month-cancel",text:"取消"});
    const save=actions.createEl("button",{cls:"wb-month-save",text:"保存"});
    cancel.type="button";save.type="button";
    let draftExtras=[...goals.extras];
    const clean=value=>value.trim().replace(/[|\r\n]+/g,"；").slice(0,100);
    const drawExtras=()=>{
      extraList.empty();
      draftExtras.forEach((value,i)=>{
        const field=extraList.createEl("div",{cls:"wb-month-inline-extra-row"});
        const label=field.createEl("label",{cls:"wb-month-inline-field"});
        label.createEl("span",{text:"补充方向 "+(i+1)});
        const input=label.createEl("input",{cls:"wb-month-goal-input",attr:{
          type:"text",maxlength:"100",placeholder:"另一个想保留空间的方向",
          "aria-label":"补充方向 "+(i+1)}});
        input.value=value;
        input.addEventListener("input",()=>{draftExtras[i]=input.value;error.setText("");});
        const remove=field.createEl("button",{cls:"wb-month-inline-remove",text:"移除"});
        remove.type="button";
        remove.setAttribute("aria-label","移除补充方向 "+(i+1));
        remove.addEventListener("click",()=>{draftExtras.splice(i,1);drawExtras();});
      });
      addDirection.hidden=draftExtras.length>=2;
    };
    drawExtras();
    addDirection.addEventListener("click",()=>{
      if(draftExtras.length>=2)return;
      draftExtras.push("");drawExtras();
      const inputs=extraList.querySelectorAll("input");
      inputs[inputs.length-1]?.focus();
    });
    const closeEditor=()=>{
      editForm.hidden=true;monthPreview.hidden=false;
      editToggle.setAttribute("aria-expanded","false");
    };
    const resetDraft=()=>{
      mainInput.value=goals.main;draftExtras=[...goals.extras];drawExtras();error.setText("");
    };
    editToggle.addEventListener("click",()=>{
      if(editForm.hidden){
        editForm.hidden=false;monthPreview.hidden=true;
        editToggle.setAttribute("aria-expanded","true");
        mainInput.focus();
      }else{resetDraft();closeEditor();}
    });
    cancel.addEventListener("click",()=>{resetDraft();closeEditor();editToggle.focus();});
    mainInput.addEventListener("input",()=>error.setText(""));
    editForm.addEventListener("keydown",e=>{
      if(e.key==="Escape"){e.preventDefault();resetDraft();closeEditor();editToggle.focus();}
    });
    save.addEventListener("click",async()=>{
      const value=clean(mainInput.value),extras=draftExtras.map(clean).filter(Boolean);
      if(!value){error.setText("请先填写本月主线。");mainInput.focus();return;}
      if(extras.length>2||new Set([value,...extras]).size!==extras.length+1){
        error.setText("补充方向最多两条，且不能与主线或彼此重复。");return;
      }
      save.disabled=true;cancel.disabled=true;
      try{
        const raw=await app.vault.read(monthGoalFile);
        const current=parseMonthlyGoal(list(raw,"月度目标"),monthKey);
        if(current.main!==goals.main||JSON.stringify(current.extras)!==JSON.stringify(goals.extras)){
          throw Error("计划已由其他设备修改，请刷新首页后重新编辑。");
        }
        const next=rewriteMonthGoals(raw,monthKey,value,extras);
        if(next!==raw)await app.vault.modify(monthGoalFile,next);
        await render();
      }catch(e){
        error.setText(e.message?.startsWith("计划已由其他设备修改")?e.message:"保存失败，请检查同步后重试。");
      }finally{save.disabled=false;cancel.disabled=false;}
    });
  }
  // 原生折叠菜单保留四条导航及来源线索，稍后移动到底部快捷入口旁。
  const planTools=plansArea.createEl("details",{cls:"wb-plan-manage wb-plan-pages"});
  planTools.open=false;
  planTools.createEl("summary",{text:"相关页面"});
  const planPanel=planTools.createEl("div",{cls:"wb-plan-panel"});
  const planResources=planPanel.createEl("section",{cls:"wb-plan-resources"});
  const mapLinks=planResources.createEl("div",{cls:"wb-month-map-links wb-section-nav"});
  openNote(mapLinks,"编辑周计划",WEEK_PLAN);
  openNote(mapLinks,"年度生活地图",MONTH_GOAL_SOURCE);
  openNote(mapLinks,"月度生活看板","Profile/月度生活看板.md");
  openNote(mapLinks,"成长轨迹",RHYTHM);
  const planMoreBody=planResources.createEl("div",{cls:"wb-plan-more-body"});
  if(readable&&goals.main){
    const first=Date.parse(monthKey+"-01T00:00:00Z");
    const last=Date.UTC(Number(cn.year),Number(cn.month),0);
    const planMatches=weekTasks.filter(r=>{
      const n=Date.parse((r[0]||"")+"T00:00:00Z");
      return Number.isFinite(n)&&n<=last&&n+6*86400000>=first;
    }).map(r=>r.slice(1).join(" · ")).filter(t=>possiblyRelevant(goals.main,t)).slice(0,2);
    const factMatches=facts.filter(r=>possiblyRelevant(goals.main,(r[1]||"")+" "+(r[2]||"")))
      .sort((a,b)=>b[0].localeCompare(a[0])).slice(0,2);
    if(planMatches.length){
      planMoreBody.createEl("div",{cls:"wb-growth-subtitle",text:"周计划中可能相关 · 未代表完成"});
      for(const t of planMatches)planMoreBody.createEl("div",{cls:"wb-month-goal-trace",text:"· "+t});
    }
    if(factMatches.length){
      planMoreBody.createEl("div",{cls:"wb-growth-subtitle",text:"本月有日记来源的经历 · 可能相关"});
      for(const r of factMatches){
        const a=planMoreBody.createEl("a",{cls:"wb-month-goal-trace-link",text:"· "+r[0].slice(5)+" "+r[2]});
        a.href="#";a.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(r[3],"",false);});
      }
    }
    if(planMatches.length||factMatches.length)planMoreBody.createEl("div",
      {cls:"wb-month-goal-disclaimer",text:"仅按关键词提供线索：计划不是完成，记录也不能直接证明目标达成。"});
  }

  // 只展示当前北京时间时段的一餐灵感；仍校验当天全部九条及本周推荐去重。
  const mealHeading=mealArea.createEl("div",{cls:"wb-meal-heading"});
  mealHeading.createEl("div",{cls:"wb-growth-heading",text:"今天吃什么"});
  const mealOrder=["早餐","午餐","晚餐"],mealGroups=[];
  let mealReadError="";
  try{
    const mealFile=app.vault.getAbstractFileByPath("Meta/每日三餐灵感.md");
    if(!mealFile)throw Error("菜单数据尚未同步");
    const raw=await app.vault.read(mealFile);
    const records=raw.split(/\r?\n/).map(line=>{
      const m=line.match(/^- (\d{4}-\d{2}-\d{2}) \| (早餐|午餐|晚餐) \| ([^|]{1,80}) \| ([^|]{1,24})$/);
      return m?{date:m[1],kind:m[2],name:m[3].trim(),method:m[4].trim()}:null;
    }).filter(Boolean);
    const names=new Set(),thisWeek=records.filter(r=>r.date>=weekMonday&&r.date<=nowDate);
    for(const r of thisWeek){
      const key=r.name.normalize("NFKC").replace(/[\s，。、＋+（）()·\-]/g,"").toLowerCase();
      if(names.has(key))throw Error("本周推荐菜式出现重复");
      names.add(key);
    }
    const todayRecords=records.filter(r=>r.date===nowDate);
    if(todayRecords.length!==9)throw Error("今日菜单不足9个");
    for(const kind of mealOrder){
      const choices=todayRecords.filter(r=>r.kind===kind).map(r=>[r.name,r.method]);
      if(choices.length!==3)throw Error(kind+"菜单不足3个");
      mealGroups.push({title:kind,options:choices});
    }
  }catch(e){
    mealReadError=String(e?.message||"今日菜单暂不可读");
    console.warn("今日三餐推荐未就绪",e);
  }
  if(mealReadError){
    mealArea.createEl("div",{cls:"wb-meal-unavailable",
      text:"今日菜单尚未更新，暂不沿用旧菜单；稍后同步并重新打开首页。"});
  }else{
    // 当前时段：10 点前早餐，10–16 点午餐，16 点后晚餐。其他两餐不在首页铺开。
    const hour=Number(cn.hour),kind=hour<10?"早餐":hour<16?"午餐":"晚餐";
    const group=mealGroups.find(x=>x.title===kind);
    const swap=mealHeading.createEl("button",{cls:"wb-meal-heading-swap",text:"换一换 ↻",
      attr:{type:"button","aria-label":"换一道"+kind+"灵感"}});
    const current=mealArea.createEl("div",{cls:"wb-meal-current"});
    current.createEl("div",{cls:"wb-meal-current-label",text:kind+"灵感"});
    const dish=current.createEl("div",{cls:"wb-meal-dish"});
    const method=current.createEl("div",{cls:"wb-meal-method"});
    let index=0;
    const choose=n=>{
      index=((n%group.options.length)+group.options.length)%group.options.length;
      dish.setText(group.options[index][0]);
      method.setText(group.options[index][1]);
    };
    choose(0);
    swap.addEventListener("click",()=>choose(index+1));
  }

  // 两个记录按钮加相关页面入口同排；输入面板全宽，导航使用轻量下拉菜单。
  const growthShortcuts=lifeCore.createEl("div",{cls:"wb-life-quick wb-growth-shortcuts wb-action-row"});
  growthShortcuts.appendChild(diaryForm);
  const compose=growthShortcuts.createEl("div",{cls:"wb-growth-compose wb-growth-moment-compose"});
  const growthToggle=compose.createEl("button",{cls:"wb-life-quick-trigger",text:"＋ 记录成长瞬间"});
  growthToggle.type="button";growthToggle.setAttribute("aria-expanded","false");
  growthShortcuts.appendChild(planTools);
  growthShortcuts.appendChild(diaryEditor);
  const editor=growthShortcuts.createEl("div",{cls:"wb-growth-moment-editor wb-life-quick-panel"});
  editor.hidden=true;
  const setQuickOpen=(toggle,panel,open)=>{
    panel.hidden=!open;
    toggle.setAttribute("aria-expanded",String(open));
  };
  diaryToggle.addEventListener("click",()=>{
    planTools.open=false;
    const open=diaryEditor.hidden;
    setQuickOpen(growthToggle,editor,false);
    setQuickOpen(diaryToggle,diaryEditor,open);
  });
  growthToggle.addEventListener("click",()=>{
    planTools.open=false;
    const open=editor.hidden;
    setQuickOpen(diaryToggle,diaryEditor,false);
    setQuickOpen(growthToggle,editor,open);
  });
  for(const [toggle,panel] of [[diaryToggle,diaryEditor],[growthToggle,editor]]){
    panel.addEventListener("keydown",e=>{
      if(e.key==="Escape"){setQuickOpen(toggle,panel,false);toggle.focus();}
    });
  }
  planTools.addEventListener("toggle",()=>{
    if(!planTools.open)return;
    setQuickOpen(diaryToggle,diaryEditor,false);
    setQuickOpen(growthToggle,editor,false);
  });
  planTools.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&planTools.open){
      e.preventDefault();
      planTools.open=false;
      planTools.querySelector("summary")?.focus();
    }
  });
  const textarea=editor.createEl("textarea",{attr:{"aria-label":"记录成长瞬间",maxlength:"500",
    placeholder:"今天尝试了什么？发现了什么？或者哪种想法发生了变化？"}});
  textarea.rows=3;
  const save=editor.createEl("button",{text:"保存这次经历"});save.type="button";
  save.addEventListener("click",async()=>{
    const words=cleanGrowthText(textarea.value);
    if(!words)return;
    save.disabled=true;
    try{
      if(!file)throw Error("Missing growth file");
      const timestamp="m-"+Date.now().toString(36)+"-"+Math.floor(Math.random()*1000000).toString(36);
      const today=Object.fromEntries(new Intl.DateTimeFormat("en-US",
        {timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"})
        .formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
      const dayKey=[today.year,today.month,today.day].join("-");
      const fresh=await app.vault.read(file);
      const next=changeGrowthMoment(fresh,"add",timestamp,words,dayKey);
      await app.vault.modify(file,next);
      await render();
    }catch(e){
      save.disabled=false;
      editor.createEl("div",{cls:"wb-growth-error",text:"保存失败，请检查同步后重试。"});
    }
  });

}
void render().catch(e=>{
  if(rhythmActive()){
    root.empty();
    label(root,"今日概览暂时无法显示，请重新打开首页。");
  }
  console.warn("Home 生活节奏渲染失败",e);
});
```

> [!feed] 简讯
> **Xi says China ready to further develop ties with Peru**
> 中国与秘鲁讨论升级贸易合作 · 来源：CGTN
>
> 据CGTN（引述新华社）11月17日报道,习近平在深圳会见秘鲁总统藤森惠子,谈到两国已生效的自由贸易协定升级安排。「自由贸易协定」就是双方约定降低部分商品贸易门槛的规则;升级不代表所有商品立刻免税。秘鲁位于南美洲,钱凯港是中国企业参与建设、连接亚洲与南美航运的港口;APEC则是亚太经济体讨论合作的论坛,不是能强制各国执行政策的政府。影响:(推论)港口和贸易规则若持续落地,企业往返两地的运输和交易可能更方便,实际收益还取决于执行细节。
>
> ---
> **China NEV retail sales fall 13% in first 15 days of November as penetration reaches 73.2%**
> 11月上半月中国新能源车零售量同比下降,份额却上升 · 来源：CnEVPost
>
> 据CnEVPost 11月18日援引乘联会（统计国内乘用车销售的行业组织）数据,11月1日至15日中国新能源乘用车零售约44.7万辆,同比少13%;同期全部乘用车零售约61.1万辆,同比少25%。「零售」是卖到消费者手里,不是车企先卖给经销商的「批发」;「同比」是与去年同一时段比较;「渗透率73.2%」指这段时间每100辆卖出的乘用车里约73辆是新能源车,并非销量增长73.2%。影响:(推论)新能源车占比上升可能是因为传统燃油车下滑更快,不能单凭份额高就判断车市需求强劲。
>
> ---
> **EU proposes €45bn loan for Ukraine to avert cash crisis and boost defences**
> 欧盟提出向乌克兰提供450亿欧元贷款 · 来源：The Guardian
>
> 据《卫报》11月18日报道,欧盟委员会（负责提出欧盟共同政策和预算方案的机构）建议在2027年向乌克兰提供450亿欧元贷款,其中250亿用于武器、200亿用于学校医院等民生。俄乌战争持续增加防务支出,乌方预计2027年资金缺口约700亿欧元,即预计要花的钱比可筹的钱多。这里是「提议」不是钱已到账;欧盟成员国还需就安排达成一致,部分国家已表示不参与。影响:(推论)若通过,可缓解乌克兰财政和防务压力,但分歧可能拖慢落实。
>
> ---
> **Kuwait, Bahrain face new Iran attacks after US strike on Qeshm Island**
> 美国袭击伊朗岛屿后,科威特与巴林再遭攻击 · 来源：Al Jazeera
>
> 据半岛电视台与美联社11月18日报道,美军袭击伊朗格什姆岛一处导弹发射设施后,科威特称拦截了无人机,巴林也称击退了伊朗袭击。格什姆岛位于霍尔木兹海峡附近,这条狭窄航道是波斯湾油气出口的重要通道;科威特和巴林是周边海湾国家,境内有美军使用的基地。美方称打击是回应此前伊朗袭击,伊方也提出自己的报复理由,双方说法应分开看。影响:(推论)互相报复可能使停火谈判更难,也会增加当地居民、能源设施与航运的风险。

```dataviewjs
// 随机重逢:选中的笔记存 localStorage,重开页面保持不变,只有点↻才换一篇(存的那篇被删/改名则退回随机一篇)
const REUNION_KEY = "wb-reunion-pick";
const open = (path) => app.workspace.openLinkText(path, "/", false);
// 不走 dv.pages('"Notes"') 这种文件夹源:macOS 文件系统不分大小写,只改大小写的重命名
// Obsidian 监听不到,内存索引里的路径大小写会跟磁盘对不上,文件夹源就静默匹配不到任何东西
const pagesIn = (top) => {
  const prefix = top.toLowerCase() + "/";
  return dv.pages().where((p) => p.file.path.toLowerCase().startsWith(prefix));
};
const renderReunion = async (container, forceNew = false) => {
  container.innerHTML = "";
  const arr = pagesIn("Notes").array();
  if (!arr.length) return;
  let pick;
  const cur = window.localStorage.getItem(REUNION_KEY);
  if (!forceNew && cur) pick = arr.find(p => p.file.path === cur);
  if (!pick) {
    const pool = (forceNew && cur && arr.length > 1) ? arr.filter(p => p.file.path !== cur) : arr;
    pick = pool[Math.floor(Math.random() * pool.length)];
    window.localStorage.setItem(REUNION_KEY, pick.file.path);
  }
  const head = container.createEl("div", { cls: "wb-reunion-head" });
  head.createEl("span", { cls: "wb-reunion-tag", text: "🎲 随机重逢" });
  const reroll = head.createEl("button", { cls: "wb-reunion-reroll" });
  const rerollGlyph = reroll.createSpan({ cls: "wb-reroll-glyph", text: "↻" });
  container.createEl("div", { cls: "wb-reunion-title", text: pick.file.name });
  const excerptEl = container.createEl("div", { cls: "wb-reunion-excerpt" });
  const excerptTextEl = excerptEl.createEl("div", { cls: "wb-reunion-excerpt-text", text: "…" });
  container.onclick = () => open(pick.file.path);
  // 旋转用 Web Animations API 播放一次(而非 :hover——手机没有真正的 hover,会来回摆动而非持续旋转);
  // 先 await 动画播完再重建卡片内容,避免动画节点被提前销毁;结束后清掉内联 transform,把控制权交还 CSS 的 hover 效果
  reroll.onclick = async (e) => {
    e.stopPropagation();
    if (reroll.disabled) return;
    reroll.disabled = true;
    const anim = rerollGlyph.animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
      { duration: 450, easing: "ease" }
    );
    try { await anim.finished; } catch (_) { /* 动画被打断也继续换下一篇 */ }
    rerollGlyph.style.removeProperty("transform");
    renderReunion(container, true);
  };
  const raw = await dv.io.load(pick.file.path).catch(() => "");
  const body = (raw || "")
    .replace(/^---[\s\S]*?---\s*/, "")
    .replace(/^#{1,6}\s+.*$/gm, "")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/[#>*\x60_]/g, "")
    .trim();
  const para=body.split(/\n\s*\n/).map(s=>s.replace(/\s+/g," ").trim()).find(Boolean)||"";
  const firstSentence=para.match(/^.{1,180}?[。！？!?]/u)?.[0]??para.split(/[；;]/)[0];
  const snippet=firstSentence.slice(0,105).trim();
  excerptTextEl.setText(snippet+(firstSentence.length>105?"…":""));
};
// 两张卡等高现在纯靠 CSS(随机重逢绝对定位铺满画作那一行),这里不再测量。
// 旧写法是 JS 量画作高度 + ResizeObserver 追,有两个甩不掉的毛病:一是 querySelector
// 拿的是文档里第一个 .workbench,而 reading/source 两个视图容器同时在 DOM 里,可能量到
// 隐藏的那个;二是图片异步加载、面板展开都会改高度,追不齐就是一次错位。
// ⚠️ 代码块不能以行注释结尾:dataview 把代码包成 `(async () => { 代码 })()`,而它拿到的
// 代码块末尾没有换行,那句 ` })()` 会直接接在最后一行 // 后面被吃掉,报 Unexpected end of input
const explore = dv.container.createEl("section", { cls: "wb-explore" });
explore.createEl("div", { cls: "wb-explore-heading", text: "今日探索" });
const reunionEl = explore.createEl("div", { cls: "wb-reunion" });
renderReunion(reunionEl);
```

> [!draw] 🎴 今日抽卡
> #### 审美账号怎样避免变成第二份高负担工作
> [[Notes/练习/写作/小红书审美账号-三类内容五页呈现与四周八篇实验|小红书审美账号四周八篇实验]]
> 1. 这份方案为什么建议先用四周八篇做低成本试验,而不是先搭完整商业系统?
> 2. 五页内容里,哪一页要说明「为什么选A不选B」?
> 3. 复盘时除了浏览量,还要看哪两种能反映真实需求或制作负担的信号?

> [!seed] 🌱 今日延伸
> #### 痘痘的雄激素信号,也可以在皮肤局部阻断
> [[Concepts/雄激素|雄激素]]新增一条不同于口服抗雄药的证据:[事实,已联网核查]Hebert等人在2020年《JAMA Dermatology》发表两项三期随机双盲试验,共1440名痤疮患者;外用1%克拉考特酮(clascoterone,一种阻断皮肤雄激素受体的药物)12周后,达到研究定义的清除或几乎清除标准的比例约18.4%与20.3%,对照乳膏为9.0%与6.5%([原始论文](https://pmc.ncbi.nlm.nih.gov/articles/PMC7177662/))。[推论]这说明「皮脂受雄激素影响」不等于所有痘痘都要先把全身睾酮降下来;但试验不能证明它能治疗多囊卵巢综合征或脱发,也不代表个人应自行用药。

> [!read] 📖 今日一读 · 反例
> #### 示例能带偏格式,却不能替代规则的优先级
> [[Notes/练习/技术/提示词产品改不收敛-缺的是三道地基不是更好的措辞|提示词产品改不收敛]]来自一次英语口语产品反复改版的会话推演,其提示词经验原先标为未联网核查。它提出「示例比规则强」,提醒坏示例可能把输出带偏,这个提醒有价值,但把它写成普遍的强弱排名就太绝对。
>
> > [!note] 📄 一条必须加上的边界
> > [事实,已联网核查]Anthropic的[提示词实践文档](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/prompt-templates-and-variables)说明,少量相关且多样的示例能改善格式与风格一致性;但[OpenAI公开模型规范](https://model-spec.openai.com/2025-09-12.html)明确规定系统、开发者、用户等指令存在优先级,低优先级内容不能覆盖高优先级要求。两份材料谈的是不同层面:示例对输出习惯有影响,不等于示例在规则体系里有更高权限。
>
> [推论]因此,真正可靠的改版方法不是在「多给示例」和「多写禁令」之间二选一:先写清不能越过的约束,再用不同类型的示例展示期望输出,最后用过去翻车的输入重跑测试。文档提供设计原则,并未证明任何具体模型上示例总比文字规则有效。
>
> **落点：** 把「示例比规则强」改成「示例擅长教格式,硬边界仍靠明确规则和回归测试」;不要用一两个成功案例代替整个产品的验收。
