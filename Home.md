---
cssclasses: workbench
generated: 2026-11-20
almanac-day: "2026-11-20"
almanac-yi: "有疑问先问清楚"
almanac-ji: "没核实就下结论"
painting-url: "https://commons.wikimedia.org/wiki/Special:FilePath/Las%20Meninas%2C%20by%20Diego%20Vel%C3%A1zquez%2C%20from%20Prado%20in%20Google%20Earth.jpg?width=1280"
painting-title: "委拉斯开兹《宫女》(巴洛克艺术、1656年)"
painting-intro: "中央的玛格丽特公主被侍女围绕,画家站在左侧巨大画布旁,后墙的小镜子映出国王和王后。看画的人仿佛也走进了宫廷房间。"
painting-guide: "背景:1656年,西班牙宫廷画家委拉斯开兹创作《宫女》,描绘腓力四世宫廷中的一幕;现藏马德里普拉多博物馆。\n故事:画家把自己画在左侧,仿佛正在作画;后墙镜中出现国王与王后。镜子究竟反映了画外的人,还是画中画布的内容,长期有不同解释,不宜断言唯一答案。\n怎么看:先看中央穿浅色裙子的玛格丽特公主和两旁侍女,再找左侧握画笔的画家、远处敞开的门和门口的人;最后看后墙中央的小镜子,想想谁在画外看着这一幕。\n画派:巴洛克艺术常用光影、深远空间和人物动作制造现场感。这里右侧光线照亮公主,画家与后方人物则处于半暗处;镜子和视线让观众也成为画面问题的一部分。\n资料:普拉多博物馆作品介绍 https://www.elmuseodelprado.es/obras/las-meninas.htm ; Wikimedia Commons 图像 https://commons.wikimedia.org/wiki/File:Las_Meninas,_by_Diego_Velázquez,_from_Prado_in_Google_Earth.jpg"
---

```dataviewjs
// 信息条：左侧问候／日期，右侧时钟；YES / NO 只显示北京时间今天的数据。
const bar = dv.container.createEl("div", { cls: "wb-infobar" });
const left = bar.createEl("div", { cls: "wb-info-left" });
const greetEl = left.createEl("div", { cls: "wb-greet" });
const dateEl = left.createEl("div", { cls: "wb-date" });
const clockStack = bar.createEl("div", { cls: "wb-clock-stack" });
const clockEl = clockStack.createEl("div", { cls: "wb-clock" });
const topData=dv.current()||{};
const postedDay=String(topData["almanac-day"]??"").slice(0,10);
const yi=String(topData["almanac-yi"]??"").trim();
const ji=String(topData["almanac-ji"]??"").trim();
const topAlmanac=clockStack.createEl("div",{cls:"wb-mini-almanac wb-top-almanac",attr:{"aria-label":"今日 YES / NO"}});
for(const [kind,words] of [["YES",yi],["NO",ji]]){
  const item=topAlmanac.createEl("div",{cls:"wb-almanac-item"});
  item.createEl("span",{cls:"wb-almanac-label",text:kind});
  item.createEl("span",{cls:"wb-almanac-text",text:words});
}
const wd = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const tick = () => {
  const d = new Date(), h = d.getHours();
  greetEl.setText(h < 5 ? "夜深了,Jade" : h < 11 ? "早安,Jade" : h < 13 ? "午安,Jade" : h < 18 ? "下午好,Jade" : "晚上好,Jade");
  dateEl.setText(`${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · ${wd[d.getDay()]}`);
  clockEl.setText(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
  const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{
    timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"
  }).formatToParts(d).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));
  const todayCN=[p.year,p.month,p.day].join("-");
  topAlmanac.hidden=!(postedDay===todayCN&&yi&&ji);
};
tick();
// 15 秒更新顶部时间、日期与 YES / NO 的当日有效性。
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
    // 可见栏目名用英文；原始 Markdown 仍保留「简讯」供日更与机器校验识别。
    const title=feed.querySelector(".callout-title-inner");
    if(title&&title.textContent!=="NEWS")title.textContent="NEWS";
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
        if(label&&label.textContent!=="📖 今日一读")label.textContent="📖 今日一读";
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
// 仅做两次有上限的延迟初始化。绝不监听整个 workspace leaf，
// 避免其他 Dataview 区块、标题文本或页面重排引发重复全页扫描。
let editorialDisposed=false;
const mountEditorialOnce=()=>{
  if(editorialDisposed)return;
  try{setEditorialPlatform();}catch(e){console.warn("Home 平台样式初始化失败",e);}
  for(const [name,fn] of [["feed",enhanceFeed],["explore",enhanceExplore]]){
    try{fn();}catch(e){console.warn("Home "+name+" 初始化失败",e);}
  }
};
const editorialTimers=[450,1200].map(delay=>window.setTimeout(mountEditorialOnce,delay));
dv.component?.register?.(()=>{
  editorialDisposed=true;
  editorialTimers.forEach(timer=>window.clearTimeout(timer));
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
// 所有日期使用 Asia/Shanghai 北京时间；未指定日期的周事项与当天安排一起显示在「今日计划」中。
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
  const words=/(运动|健身|锻炼|训练|力量[ABＡＢ]?|爬坡|快走|慢跑|跑步|游泳|骑行|瑜伽|普拉提|拉伸|有氧|体能|跳操|跳舞|舞蹈|攀岩|深蹲|俯卧撑|划船)/;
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
  // EVERYDAY 使用「今日主视觉卡 + 月度辅助信息面板」；数据来源和交互逻辑保持不变。
  root.createEl("div",{cls:"wb-life-editorial-heading",text:"EVERYDAY"});
  const lifeCore=root.createEl("div",{cls:"wb-life-core wb-life-mockup-layout"});
  const todayArea=lifeCore.createEl("section",{cls:"wb-life-section wb-life-today wb-life-primary-card"});
  const todayPlan=todayArea.createEl("section",{cls:"wb-today-plan"});
  todayPlan.createEl("div",{cls:"wb-life-subheading wb-today-plan-heading",text:"今日计划"});
  const todayRows=dayTasks.filter(r=>r[0]===nowDate);
  const todayEvents=todayRows.map(r=>r.slice(1).join("｜")).filter(Boolean);
  const undatedWeekItems=weekTasks.filter(r=>r[0]===weekMonday&&r.length>=3&&r.slice(2).some(Boolean))
    .map(r=>r.slice(2).join("｜")).filter(Boolean);
  if(todayEvents.length||undatedWeekItems.length){
    todayEvents.forEach(x=>row(todayPlan,"",x));
    undatedWeekItems.forEach(x=>row(todayPlan,"",x));
  }else{
    todayPlan.createEl("div",{cls:"wb-today-plan-empty",text:"今天暂无确定日期的安排"});
  }
  // 今日计划主视觉区底部：训练建议与当前餐食只作为文字辅助信息。
  const todayMeta=todayPlan.createEl("div",{cls:"wb-today-meta"});
  // 训练建议只受今天已确定的运动安排影响，不受本周其他日期或未定日期事项影响。
  const ownFitness=personalFitness(todayRows);
  const weekday=["周日","周一","周二","周三","周四","周五","周六"][day];
  const todayFitness=!ownFitness&&fitnessText?dailyFitness(fitnessText,weekday):null;
  if(todayFitness){
    const schedule=todayFitness.duration==="无需训练"?todayFitness.task:todayFitness.task+" · "+todayFitness.duration;
    const fitnessRow=todayMeta.createEl("section",{cls:"wb-meta-group wb-training-group"});
    const fitnessHead=fitnessRow.createEl("div",{cls:"wb-meta-head"});
    fitnessHead.createEl("span",{cls:"wb-meta-title",text:"训练建议"});
    if(fitnessFile){
      openNote(fitnessHead,"训练详情 ↗",FITNESS_NOTE);
      fitnessHead.querySelector(".wb-rhythm-link")?.classList.add("wb-meta-action");
    }
    fitnessRow.createEl("div",{cls:"wb-meta-value",text:schedule});
  }
  // 饮食是单独的灵感，不把菜式当成今天已确定的计划。
  const mealArea=todayMeta.createEl("section",{cls:"wb-meta-group wb-meal-group"});
  // 标题、换一道与菜名锁在同一个原子内容块里：外层 Grid 即使行高异常，
  // 也无法再把早餐标题与菜式分到不同的网格行。
  const mealPair=mealArea.createEl("div",{cls:"wb-meal-atomic-pair"});
  mealPair.style.setProperty("display","flex","important");
  mealPair.style.setProperty("flex-direction","column","important");
  mealPair.style.setProperty("align-items","stretch","important");
  mealPair.style.setProperty("justify-content","flex-start","important");
  mealPair.style.setProperty("gap","2px","important");
  mealPair.style.setProperty("min-height","0","important");
  // 右侧是同一张白色总卡里的辅助信息列，不再单独包一张卡。
  const plansArea=lifeCore.createEl("section",{cls:"wb-life-section wb-life-plan wb-life-support-panel"});
  // 保留当日日记写入逻辑，完成布局后移动到底部快捷操作行。
  const diaryForm=lifeCore.createEl("div",{cls:"wb-diary-compose"});
  const diaryToggle=diaryForm.createEl("button",{cls:"wb-life-quick-trigger",text:"写日记"});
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
  plansArea.prepend(goalArea);
  // 本月主线独立成块，固定置于右侧栏顶部。
  const monthHead=goalArea.createEl("div",{cls:"wb-month-inline-head"});
  const monthLabel=monthHead.createEl("div",{cls:"wb-life-subheading",attr:{"aria-label":Number(cn.month)+"月"}});
  monthLabel.createEl("span",{cls:"wb-month-label-number",text:String(Number(cn.month))});
  monthLabel.createEl("span",{cls:"wb-month-label-unit",text:"月"});
  const monthPreview=goalArea.createEl("div",{cls:goals.main?"wb-month-main":"wb-growth-empty",
    text:goals.main|| (readable?"本月还没有设定主线，可以留白。":"月度目标数据暂时无法读取。")});
  // 整张贴条作为编辑入口；主线与最多两条补充方向共用本地草稿，取消时不写文件。
  if(readable){
    goalArea.classList.add("wb-month-goals-clickable");
    const editTrigger=goalArea.createEl("button",{cls:"wb-month-sticker-trigger",attr:{
      "aria-label":"编辑"+Number(cn.month)+"月主线","aria-expanded":"false"}});
    editTrigger.type="button";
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
      editForm.hidden=true;monthPreview.hidden=false;editTrigger.hidden=false;
      editTrigger.setAttribute("aria-expanded","false");
    };
    const resetDraft=()=>{
      mainInput.value=goals.main;draftExtras=[...goals.extras];drawExtras();error.setText("");
    };
    editTrigger.addEventListener("click",()=>{
      if(editForm.hidden){
        editForm.hidden=false;monthPreview.hidden=true;editTrigger.hidden=true;
        editTrigger.setAttribute("aria-expanded","true");
        mainInput.focus();
      }
    });
    cancel.addEventListener("click",()=>{resetDraft();closeEditor();editTrigger.focus();});
    mainInput.addEventListener("input",()=>error.setText(""));
    editForm.addEventListener("keydown",e=>{
      if(e.key==="Escape"){e.preventDefault();resetDraft();closeEditor();editTrigger.focus();}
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
  // 相关页面改为右侧底部的平铺文字链接，不再使用折叠层级。

  // 当前北京时间时段的餐次标题始终显示；只使用今天已经完整写入的该餐3条推荐。
  // 今天尚未生成时不沿用昨天，正文显示「暂无建议」，并隐藏「换一换」。
  const mealOrder=["早餐","午餐","晚餐"];
  const hour=Number(cn.hour),kind=hour<10?"早餐":hour<16?"午餐":"晚餐";
  const mealHead=mealPair.createEl("div",{cls:"wb-meta-head"});
  mealHead.style.setProperty("position","static","important");
  mealHead.style.setProperty("margin","0","important");
  mealHead.style.setProperty("padding","0","important");
  mealHead.createEl("span",{cls:"wb-meta-title",text:kind+"灵感"});
  const dish=mealPair.createEl("div",{cls:"wb-meta-value"});
  dish.style.setProperty("margin","0","important");
  dish.style.setProperty("padding","0","important");
  let currentChoices=[];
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
    const todayKindRows=records.filter(r=>r.date===nowDate&&r.kind===kind);
    if(todayKindRows.length===3)currentChoices=todayKindRows.map(r=>[r.name,r.method]);
  }catch(e){
    console.warn("今日"+kind+"灵感未就绪",e);
  }
  if(currentChoices.length!==3){
    dish.setText("暂无建议");
  }else{
    const swap=mealHead.createEl("button",{cls:"wb-meta-action",text:"换一换 ↻",
      attr:{type:"button","aria-label":"换一道"+kind+"灵感"}});
    let index=0;
    const choose=n=>{
      index=((n%currentChoices.length)+currentChoices.length)%currentChoices.length;
      dish.setText(currentChoices[index][0]);
    };
    choose(0);
    swap.addEventListener("click",()=>choose(index+1));
  }
  // 手机端在渲染时直接设置布局：即使 Obsidian 尚未重新加载 CSS snippet，
  // 也不让旧版共享 grid 行轨道拉开「早餐灵感」与菜名。
  // 桌面端仍由 CSS 保持训练/餐食双栏，且不额外注册观察器或轮询。
  const compactMealLayout=app.isMobile===true||document.body.classList.contains("is-mobile")||
    (window.matchMedia?.("(max-width: 520px)")?.matches??false);
  if(!compactMealLayout){
    // 桌面保留左右两栏；早餐内部不参与训练/早餐之间的共享网格轨道。
    mealPair.style.setProperty("grid-column","2");
    mealPair.style.setProperty("grid-row","1 / 3");
    mealPair.style.setProperty("align-self","start");
  }
  if(compactMealLayout){
    todayMeta.style.setProperty("display","flex","important");
    todayMeta.style.setProperty("flex-direction","column","important");
    todayMeta.style.setProperty("align-items","stretch");
    todayMeta.style.setProperty("row-gap","14px");
    for(const group of todayMeta.querySelectorAll(".wb-meta-group")){
      group.style.setProperty("display","flex","important");
      group.style.setProperty("flex-direction","column","important");
      group.style.setProperty("align-items","stretch");
      group.style.setProperty("justify-content","flex-start");
      group.style.setProperty("gap","2px");
      group.style.setProperty("min-height","0");
      for(const item of group.children){
        item.style.setProperty("margin","0","important");
        item.style.setProperty("padding","0","important");
        item.style.setProperty("flex","0 0 auto");
        item.style.setProperty("min-height","0");
        if(item.classList.contains("wb-meta-head"))item.style.setProperty("top","0","important");
      }
    }
  }
  // 两个记录入口保留在右侧月份信息下方；每日提示已移到顶部时钟下方。
  const growthShortcuts=plansArea.createEl("div",{cls:"wb-life-actions wb-life-quick wb-growth-shortcuts wb-action-row"});
  growthShortcuts.appendChild(diaryForm);
  const compose=growthShortcuts.createEl("div",{cls:"wb-growth-compose wb-growth-moment-compose"});
  const growthToggle=compose.createEl("button",{cls:"wb-life-quick-trigger",text:"记录成长瞬间"});
  growthToggle.type="button";growthToggle.setAttribute("aria-expanded","false");
  lifeCore.appendChild(diaryEditor);
  const editor=lifeCore.createEl("div",{cls:"wb-growth-moment-editor wb-life-quick-panel"});
  editor.hidden=true;
  const relatedLinks=plansArea.createEl("nav",{cls:"wb-life-related-links",attr:{"aria-label":"相关页面"}});
  openNote(relatedLinks,"年度地图",MONTH_GOAL_SOURCE);
  openNote(relatedLinks,"月度看板","Profile/月度生活看板.md");
  openNote(relatedLinks,"轨迹",RHYTHM);
  const setQuickOpen=(toggle,panel,open)=>{
    panel.hidden=!open;
    toggle.setAttribute("aria-expanded",String(open));
  };
  diaryToggle.addEventListener("click",()=>{
    const open=diaryEditor.hidden;
    setQuickOpen(growthToggle,editor,false);
    setQuickOpen(diaryToggle,diaryEditor,open);
  });
  growthToggle.addEventListener("click",()=>{
    const open=editor.hidden;
    setQuickOpen(diaryToggle,diaryEditor,false);
    setQuickOpen(growthToggle,editor,open);
  });
  for(const [toggle,panel] of [[diaryToggle,diaryEditor],[growthToggle,editor]]){
    panel.addEventListener("keydown",e=>{
      if(e.key==="Escape"){setQuickOpen(toggle,panel,false);toggle.focus();}
    });
  }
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
> **China, Russia and US agree peace declaration with no mention of Ukraine and Iran wars**
> 中美俄发表和平声明,但未提乌克兰和伊朗战争 · 来源：Guardian China
>
> 据《卫报》11月19日报道,中国、美国和俄罗斯领导人在深圳亚太经合组织(APEC,各经济体讨论贸易合作的论坛)峰会期间会谈并发表声明,提出联合国改革、能源供应与降低核战争风险等方向,却没有提及乌克兰和伊朗战争。声明说核战争不应发生,但没有提出具体核裁军协议。「联合声明」表达立场,不等于已经签订能落实的停战协议。影响:(推论)三方愿意对话有外交意义,真正能否减少冲突仍要看后续措施。
>
> ---
> **Leapmotor starts pre-sales of updated Lafa 5 ahead of November 27 launch at Guangzhou Auto Show**
> 零跑新款Lafa 5开启预售,主打高压快充 · 来源：CnEVPost
>
> 据CnEVPost 11月19日报道,零跑新款Lafa 5预售价10.58万元起,计划11月27日在广州车展正式上市。新车改用800伏高压平台,厂家称电量从30%充到80%约需16分钟,按CLTC(中国实验室工况续航测试标准)标称最长续航640公里。预售价不是最终成交价,实验室续航也不等于所有路况都能跑这么远。影响:(推论)快充和续航的竞争会继续影响用户选车,实际体验还要看温度、充电桩与实测。
>
> ---
> **World reacts to ICJ finding Myanmar guilty of genocide against Rohingya**
> 国际法院裁定缅甸对罗兴亚人犯下种族灭绝罪 · 来源：Al Jazeera
>
> 据半岛电视台11月19日报道,联合国国际法院(ICJ,负责裁决国家间法律争端,不是审判个人的刑事法庭)认定缅甸2017年针对罗兴亚人的行动构成种族灭绝,这是该法院首次作出国家承担此类责任的判决。冈比亚2019年提起诉讼;法院要求缅甸承担赔偿等义务,具体执行仍是难题。影响:(推论)判决为受害者追索权利提供法律依据,但不等于难民立刻能够安全返乡。
>
> ---
> **AI demand will push up interest rates around the world, IMF head warns**
> 国际货币基金组织负责人警告AI热潮可能推高利率 · 来源：Guardian Business
>
> 据《卫报》11月19日报道,国际货币基金组织(IMF,观察全球经济并向成员提供金融支持的机构)总裁格奥尔基耶娃表示,AI设备需求和中东战争带来的能源冲击正在推高通胀压力,多国央行可能需要提高利率。「通胀」是物价整体上涨;「加息」是提高借钱的成本,可能抑制消费和投资。这是经济形势判断,不是各国已经统一宣布加息。影响:(推论)AI投资既能推动增长,也可能增加企业融资和家庭贷款压力。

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
explore.createEl("div", { cls: "wb-explore-heading", text: "TODAY'S EXPLORATION" });
const reunionEl = explore.createEl("div", { cls: "wb-reunion" });
renderReunion(reunionEl);
```

> [!draw] 🎴 今日抽卡
> #### 温柔有力量,怎样避免变成新的每日考核?
> [[Notes/个人/日常/温柔有力量的优雅-低负担养成与验收|温柔有力量的优雅]]
> 1. 笔记把「礼貌」「边界」「锋芒」分别放在什么位置?
> 2. 想阴阳怪气或发脾气时,先做哪一步,再用什么表达替代讽刺?
> 3. 最近四次有练习机会的周都做到后,「已养成」还需要谁来确认?

> [!seed] 🌱 今日延伸
> #### 一个先验还没碰到现实,也能先做压力测试
> [[Concepts/先验|先验]]新增「先验预测检验」:[事实,已联网核查]统计软件Stan的[官方指南](https://mc-stan.org/docs/stan-users-guide/posterior-predictive-checks.html)建议先用先验分布模拟可能的数据,看看它是否会产生离谱的预测,再决定这份先验是否合理。[推论,个人应用未验证]对「我不适合某种工作」这类初始判断,可以先写下它预期会出现的具体证据和反例,而不是等所有经历都被解释成它的证明。个人观察并非严格的概率模型,这只是帮助提出可证伪问题的类比。

> [!read] 📖 今日一读 · 对撞
> #### 有房子的伴侣,就一定能一起拥有「我的家」吗?
> [[Notes/个人/我要什么/城市职业与伴侣一起算-不太累也要亲手装修的家|城市、职业与伴侣一起算]]追求的是一间能亲手设计、有居住决定权的家,同时也在意职业退路、生活质量与储蓄。[[Notes/个人/我要什么/一个人就能做到是角色设计-要收回的是批准权不是帮忙|一个人就能做到是角色设计]]则区分「需要别人的资源」与「把决定权交给别人」:接受帮助并不自动丧失自主。这两篇表面上分别在问「要不要找有房的人」和「能不能独立」,实际碰到同一个容易混淆的前提:拥有住房资源的人,是否必然也会给共同生活的选择权?
>
> > [!note] 📄 不能合并的三笔账
> > **法律产权**:《[民法典](https://guangdong.chinatax.gov.cn/gdsw/zjfg/2025-12/31/content_e7421485693c4f7397f13c58d1bb0600.shtml)》第1063条原则上把一方婚前财产列为个人财产;第1065条允许双方书面约定财产归属。**生活决定权**:装修风格、预算、是否能长期住、父母能否干预,需要双方明确协商,不能由房产证自动推导。**互相支持**:对方愿意帮忙、共同承担压力,不等于自己必须放弃工作、储蓄或退出选择。2025年[最高法婚姻家庭编解释(二)](https://www.court.gov.cn/zixun/xiangqing/452771.html)还区分了父母出资、赠与约定等具体情形;法律结果取决于事实,不能把这些条文当成个案保证。
>
> [推论]更有用的筛选不是只问「有没有房」,而是在关系发展到合适阶段核实三件事:谁拥有产权并承担贷款;装修和居住安排谁能共同拍板;自己投入资金时如何留凭证、约定权益与退出方式。**有房不保证尊重,没有现房也不排除共同建家。**这不是让人现在就决定婚姻门槛,而是把愿望拆成可谈、可查的条件。
>
> **落点：** 要的是能参与设计、能安心居住、又不失去退路的家;「有房」只是其中一种资源,不是整张答卷。
