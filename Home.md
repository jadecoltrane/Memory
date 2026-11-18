---
cssclasses: workbench
generated: 2026-11-18
painting-url: "https://commons.wikimedia.org/wiki/Special:FilePath/Modigliani%20-%20Nu%20couch%C3%A9.jpg?width=1280"
painting-title: "阿梅代奥·莫迪利亚尼《侧卧的裸女》(1917年)"
painting-intro: "女子横卧在深红色床褥上,蓝色枕垫衬出暖色的身体。画家把轮廓拉长,让手臂与腿部延伸到画框之外;人物直视观众,既安静又不回避目光。"
painting-guide: "背景:意大利画家莫迪利亚尼1917年在巴黎创作《侧卧的裸女》,属于画商兹博罗夫斯基支持的裸女系列。作品为布面油画,现由私人收藏。\n故事:1917年莫迪利亚尼首次个人画展因展窗中裸女作品引发围观,警方要求关展。此画在2015年纽约佳士得拍卖以约1.704亿美元成交,买家为刘益谦;这不是所有同名《卧姿裸女》中的另一幅。\n怎么看:先看深红床褥与蓝绿枕垫的对比,再顺着肩、腰、腿的长弧线看过去。身体被画框裁切,视线因此停在人物面部和身体曲线上;她的目光也直面观众。\n画派:属于20世纪初巴黎画派语境中的现代主义人物画。莫迪利亚尼借鉴古典卧姿裸女传统,却以拉长的轮廓、平面色块和简化背景改变了传统的理想化处理;「巴黎画派」不是统一笔法的单一画派。\n资料:佳士得2015年拍卖记录 https://www.christies.com/en/stories/modigliani-nu-couche-reclining-nude-leads-a-night-of-records-in-new-york-8e69a9e7b7a946c6b02fe926ebad92a0 ;Wikimedia Commons https://commons.wikimedia.org/wiki/File:Modigliani_-_Nu_couch%C3%A9.jpg"
---

```dataviewjs
// 顶部只保留问候、日期与时间；年度/月度入口统一放在「本月主线」底部。
const bar = dv.container.createEl("div", { cls: "wb-infobar" });
const left = bar.createEl("div", { cls: "wb-info-left" });
const greetEl = left.createEl("div", { cls: "wb-greet" });
const dateEl = left.createEl("div", { cls: "wb-date" });
const clockEl = bar.createEl("div", { cls: "wb-clock" });
const wd = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const tick = () => {
  const d = new Date(), h = d.getHours();
  greetEl.setText(h < 5 ? "夜深了,Jade" : h < 11 ? "早安,Jade" : h < 13 ? "午安,Jade" : h < 18 ? "下午好,Jade" : "晚上好,Jade");
  dateEl.setText(`${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · ${wd[d.getDay()]}`);
  clockEl.setText(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
};
tick();
// registerInterval(而非裸 setInterval)把计时器生命周期绑定到本次渲染,组件卸载时自动清理,避免切页再回来时计时器叠加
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
// 画作独占整行：画布在左、介绍与可展开导览在右；全部由 CSS 处理响应式。
const imgWrap = banner.createEl("div", { cls: "wb-daily-painting-imgwrap" });
const bimg = imgWrap.createEl("img", { cls: "wb-daily-painting-img" });
if (p["painting-url"]) bimg.src = p["painting-url"];
// 画作保持原始比例，不裁切、不绘制灰底。
const caption = banner.createEl("div", { cls: "wb-daily-painting-side" });
caption.createEl("div", { cls: "wb-daily-painting-name", text: p["painting-title"] ?? "" });
caption.createEl("div", { cls: "wb-daily-painting-desc", text: p["painting-intro"] ?? "" });
// 导览默认收起:手机上卡片本来就占满一屏,展开与否由用户决定。每行「标签:正文」,标签加粗
const guide = String(p["painting-guide"] ?? "").trim();
if (guide) {
  const det = caption.createEl("details", { cls: "wb-painting-guide" });
  det.createEl("summary", { text: "📖 看懂这幅画" });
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
root.createEl("div",{cls:"wb-rhythm-loading",text:"正在加载近期安排…",attr:{"aria-live":"polite"}});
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
  // 异步读取时保留现有内容或加载提示，只有成功拿到最新数据才清屏重画。
  if(!file){root.empty();label(root,"请先同步生活节奏文件。");return;}
  let echoReplies,growthMoments,noteThoughts,weekTasks,dayTasks,fitnessText="";
  try{
    if(!weekFile)throw Error("Missing weekly file");
    const [raw,weekly]=await Promise.all([app.vault.read(file),app.vault.read(weekFile)]);
    echoReplies=list(raw,"成长回声回应");growthMoments=list(raw,"成长瞬间");noteThoughts=list(raw,"成长笔记回望");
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
  // 养火小黄历：北京时间按日轮换生活灵感，不是传统择日/吉凶预测；跨日重开 Home 时刷新。
  const firePairs=[
    ["白天出门见光十五分钟","把一整天都留给屏幕和暗屋"],
    ["快走一小段，或跳一首歌","久坐到忘了起身"],
    ["把一个想法说出来","在脑海里排练却迟迟不开口"],
    ["用一抹暖色点亮穿搭","为了「补火」冲动购物"],
    ["认真吃一顿热乎的正餐","靠猛吃辣椒硬补"],
    ["主动约人聊聊天","把想见的人一直留在待办里"],
    ["动手推进一件事十分钟","只修改计划，不迈第一步"],
    ["整理一处明亮舒服的角落","靠熬夜换取独处时间"],
    ["写一小段喜欢的文字","把创作也变成绩考核"],
    ["体验一件新鲜的小事","等万事俱备才肯开始"],
    ["走出门，换一个街区看看","一整天无意识地刷短视频"],
    ["主动表达一次感谢","把想说的好话全收回去"],
    ["做一组轻松的身体活动","拿出汗多少衡量运动成效"],
    ["晚饭后慢慢散个步","临睡前又给自己加任务"]
  ];
  const fireTip=firePairs[Math.floor(dateUTC/86400000)%firePairs.length];
  let lunarLabel="";
  try{
    const parts=new Intl.DateTimeFormat("zh-CN-u-ca-chinese",{
      timeZone:"Asia/Shanghai",month:"long",day:"numeric"
    }).formatToParts(new Date());
    const m=parts.find(x=>x.type==="month")?.value||"";
    const n=Number(parts.find(x=>x.type==="day")?.value||0);
    const digits=["","一","二","三","四","五","六","七","八","九"];
    const name=n===10?"初十":n<10?"初"+digits[n]:
      n===20?"二十":n<20?"十"+digits[n-10]:
      n===30?"三十":"廿"+digits[n-20];
    if(m&&n>=1&&n<=30)lunarLabel="农历 "+m+name;
  }catch(e){/* 不支持农历日历时只隐藏农历副标题，宜忌仍可用。 */}
  const almanac=root.createEl("section",{cls:"wb-almanac",attr:{"aria-label":"今日养火宜忌"}});
  const almanacHead=almanac.createEl("div",{cls:"wb-almanac-head"});
  almanacHead.createEl("span",{cls:"wb-almanac-title",text:"今日宜忌 · 养火版"});
  if(lunarLabel)almanacHead.createEl("span",{cls:"wb-almanac-date",text:lunarLabel});
  const almanacPair=almanac.createEl("div",{cls:"wb-almanac-pair"});
  for(const [mark,copy] of [["宜",fireTip[0]],["忌",fireTip[1]]]){
    const item=almanacPair.createEl("div",{cls:"wb-almanac-item"});
    item.createEl("span",{cls:"wb-almanac-mark"+(mark==="忌"?" wb-almanac-avoid":""),text:mark});
    item.createEl("span",{cls:"wb-almanac-text",text:copy});
  }
  almanac.createEl("div",{cls:"wb-almanac-foot",text:"按北京时间每日更换 · 生活灵感，不作吉凶预测"});

  // 第一列：近期安排与本月主线；第二列：成长轨迹。
  const lifeCore=root.createEl("div",{cls:"wb-life-core"});
  lifeCore.createEl("div",{cls:"wb-growth-heading wb-today-heading",text:"近期安排"});
  const todayEvents=dayTasks.filter(r=>r[0]===nowDate).map(r=>r.slice(1).join("｜"));
  if(todayEvents.length)todayEvents.forEach(x=>row(lifeCore,"",x));
  const todayWeekEnd=new Date(Date.parse(weekMonday+"T00:00:00Z")+6*86400000).toISOString().slice(0,10);
  const thisWeekFitness=weekTasks.filter(r=>r[0]===weekMonday).concat(dayTasks.filter(r=>r[0]>=weekMonday&&r[0]<=todayWeekEnd));
  const ownFitness=personalFitness(thisWeekFitness);
  const weekday=["周日","周一","周二","周三","周四","周五","周六"][day];
  const todayFitness=!ownFitness&&fitnessText?dailyFitness(fitnessText,weekday):null;
  if(todayFitness){
    const schedule=todayFitness.duration==="无需训练"?todayFitness.task:todayFitness.task+" · "+todayFitness.duration;
    row(lifeCore,"运动参考",schedule);
  }
  if(!todayEvents.length&&!todayFitness)label(lifeCore,"今天自由安排");
  // 仅未分配具体日期的「周重点」进入本周待定；已定日期只在当天出现在近期安排。
  const focus=weekTasks.filter(r=>r[0]===visibleMonday&&r.length>=3&&r.slice(2).some(x=>x));
  if(focus.length){
    const weeklyHead=lifeCore.createEl("div",{text:previewNext?"下周待定":"本周待定"});
    weeklyHead.style.cssText="border-top:1px solid var(--background-modifier-border);padding-top:13px;margin:6px 0 7px;font-weight:650;";
    focus.slice(0,4).forEach(r=>row(lifeCore,r[1]||"",r.slice(2).join("｜")));
    if(focus.length>4)label(root,"还有 "+(focus.length-4)+" 件待定，详见每周计划。");
  }
  // 写日记独立一行，不和训练详情、周计划导航混排；只写当天 Diary 原文。
  const diaryRow=lifeCore.createEl("div",{cls:"wb-diary-row wb-action-row"});
  const diaryForm=diaryRow.createEl("details",{cls:"wb-diary-compose"});
  diaryForm.createEl("summary",{text:"＋ 写日记"});
  const diaryEditor=diaryForm.createEl("div",{cls:"wb-diary-editor"});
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
  const tools=lifeCore.createEl("div",{cls:"wb-rhythm-links wb-section-nav"});
  if(todayFitness&&fitnessFile)openNote(tools,"训练详情 ↗",FITNESS_NOTE);
  openNote(tools,"编辑周计划 ↗",WEEK_PLAN);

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
  const goalArea=lifeCore.createEl("section",{cls:"wb-growth wb-month-goals"});
  goalArea.createEl("div",{cls:"wb-growth-heading",text:"本月主线 · "+Number(cn.month)+"月"});
  if(goals.main)goalArea.createEl("div",{cls:"wb-month-main",text:goals.main});
  else goalArea.createEl("div",{cls:"wb-growth-empty",text:readable?"本月还没有设定主线，可以留白。":"月度目标数据暂时无法读取。"});
  if(goals.extras.length){
    goalArea.createEl("div",{cls:"wb-growth-subtitle",text:"可选的其他方向"});
    const extras=goalArea.createEl("div",{cls:"wb-month-goal-list"});
    for(const name of goals.extras.slice(0,2)){
      const item=extras.createEl("div",{cls:"wb-month-goal"});
      item.createEl("span",{cls:"wb-month-goal-text",text:name});
      const del=item.createEl("button",{cls:"wb-month-goal-remove",text:"移除"});
      del.type="button";del.setAttribute("aria-label","移除补充方向："+name);
      del.addEventListener("click",async()=>{
        del.disabled=true;
        try{
          const text=await app.vault.read(monthGoalFile);
          const current=parseMonthlyGoal(list(text,"月度目标"),monthKey);
          if(current.extras.length>2||!current.main)throw Error("Invalid goals");
          const next=rewriteMonthGoals(text,monthKey,current.main,current.extras.filter(x=>x!==name));
          if(next!==text)await app.vault.modify(monthGoalFile,next);
          await render();
        }catch(e){del.disabled=false;item.createEl("span",{cls:"wb-growth-error",text:"暂时无法移除。"});}
      });
    }
  }
  if(readable){
    const goalActions=goalArea.createEl("div",{cls:"wb-month-goal-actions wb-action-row"});
    const editor=goalActions.createEl("details",{cls:"wb-growth-compose wb-month-goal-compose"});
    editor.createEl("summary",{text:goals.main?"✎ 调整主线":"＋ 写下主线"});
    const form=editor.createEl("div",{cls:"wb-growth-editor"});
    const mainInput=form.createEl("input",{attr:{type:"text",maxlength:"100",
      placeholder:"这个月最想推进的一件事","aria-label":"本月主线"}});
    mainInput.classList.add("wb-month-goal-input");mainInput.value=goals.main;
    const save=form.createEl("button",{text:"保存主线"});save.type="button";
    save.addEventListener("click",async()=>{
      const value=mainInput.value.trim().replace(/[|\r\n]+/g,"；").slice(0,100);
      if(!value)return;
      save.disabled=true;
      try{
        const text=await app.vault.read(monthGoalFile);
        const current=parseMonthlyGoal(list(text,"月度目标"),monthKey);
        if(current.extras.length>2)throw Error("Too many extras");
        const next=rewriteMonthGoals(text,monthKey,value,current.extras);
        if(next!==text)await app.vault.modify(monthGoalFile,next);
        await render();
      }catch(e){save.disabled=false;form.createEl("div",{cls:"wb-growth-error",text:"保存失败，请重试。"});}
    });
    if(goals.main&&goals.extras.length<2){
      const extra=goalActions.createEl("details",{cls:"wb-growth-compose wb-month-goal-compose"});
      extra.createEl("summary",{text:"＋ 添加方向"});
      const inner=extra.createEl("div",{cls:"wb-growth-editor"});
      const input=inner.createEl("input",{attr:{type:"text",maxlength:"100",
        placeholder:"另一个想保留空间的方向","aria-label":"可选月度方向"}});
      input.classList.add("wb-month-goal-input");
      const add=inner.createEl("button",{text:"添加"});add.type="button";
      add.addEventListener("click",async()=>{
        const value=input.value.trim().replace(/[|\r\n]+/g,"；").slice(0,100);
        if(!value)return;
        add.disabled=true;
        try{
          const text=await app.vault.read(monthGoalFile);
          const current=parseMonthlyGoal(list(text,"月度目标"),monthKey);
          if(!current.main||current.extras.length>=2)throw Error("Limit");
          if(![current.main,...current.extras].includes(value)){
            const next=rewriteMonthGoals(text,monthKey,current.main,[...current.extras,value]);
            if(next!==text)await app.vault.modify(monthGoalFile,next);
          }
          await render();
        }catch(e){add.disabled=false;inner.createEl("div",{cls:"wb-growth-error",text:"暂时无法添加，请重试。"});}
      });
    }
    if(goals.main){
      const first=Date.parse(monthKey+"-01T00:00:00Z");
      const last=Date.UTC(Number(cn.year),Number(cn.month),0);
      const planMatches=weekTasks.filter(r=>{
        const n=Date.parse((r[0]||"")+"T00:00:00Z");
        return Number.isFinite(n)&&n<=last&&n+6*86400000>=first;
      }).map(r=>r.slice(1).join(" · ")).filter(t=>possiblyRelevant(goals.main,t)).slice(0,2);
      const factMatches=facts.filter(r=>possiblyRelevant(goals.main,(r[1]||"")+" "+(r[2]||"")))
        .sort((a,b)=>b[0].localeCompare(a[0])).slice(0,2);
      if(planMatches.length){
        goalArea.createEl("div",{cls:"wb-growth-subtitle",text:"周计划中可能相关 · 未代表完成"});
        for(const t of planMatches)goalArea.createEl("div",{cls:"wb-month-goal-trace",text:"· "+t});
      }
      if(factMatches.length){
        goalArea.createEl("div",{cls:"wb-growth-subtitle",text:"本月有日记来源的经历 · 可能相关"});
        for(const r of factMatches){
          const a=goalArea.createEl("a",{cls:"wb-month-goal-trace-link",text:"· "+r[0].slice(5)+" "+r[2]});
          a.href="#";a.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(r[3],"",false);});
        }
      }
      if(planMatches.length||factMatches.length)goalArea.createEl("div",
        {cls:"wb-month-goal-disclaimer",text:"仅按关键词提供线索：计划不是完成，记录也不能直接证明目标达成。"});
    }
  }
  const mapLinks=goalArea.createEl("div",{cls:"wb-month-map-links wb-section-nav"});
  openNote(mapLinks,"年度生活地图 ↗",MONTH_GOAL_SOURCE);
  openNote(mapLinks,"月度生活看板 ↗","Profile/月度生活看板.md");


  // 三餐是每天可交换的参考选项，不是打卡或限定星期；只在打开工作台时按北京时间轮换灵感。
  const mealChoices=[
    ["早餐 · 5分钟",[
      "茶叶蛋2个＋无糖豆浆＋全麦面包＋橙子（便利店）",
      "鸡蛋＋蒸红薯＋无糖豆浆＋猕猴桃",
      "即食燕麦＋牛奶/豆浆＋鸡蛋＋香蕉",
      "全麦鸡蛋三明治＋豆浆＋水果"
    ]],
    ["午餐 · 外卖",[
      "青椒牛肉饭＋青菜",
      "青椒肉丝饭＋青菜",
      "鸡腿饭＋西兰花",
      "鸭血豆腐麻辣烫＋米饭/粉＋青菜",
      "烤鱼定食＋米饭＋蔬菜"
    ]],
    ["晚餐 · 外卖/10分钟",[
      "花蛤豆腐汤＋米饭＋青菜（外卖）",
      "番茄虾仁滑蛋＋米饭＋青菜（10分钟）",
      "鸡腿饭＋蔬菜（外卖）",
      "豆腐鸡蛋汤＋米饭＋青菜（10分钟）",
      "牛肉粉＋青菜＋卤蛋（外卖）",
      "清蒸鱼套餐＋米饭＋蔬菜（外卖）"
    ]]
  ];
  const mealArea=lifeCore.createEl("section",{cls:"wb-growth wb-meal-options"});
  mealArea.createEl("div",{cls:"wb-growth-heading",text:"今天吃什么 · 随时换"});
  for(let i=0;i<mealChoices.length;i++){
    const [mealName,choices]=mealChoices[i];
    row(mealArea,mealName,choices[(day+i*2)%choices.length]);
  }
  const mealMore=mealArea.createEl("details",{cls:"wb-meal-more"});
  mealMore.createEl("summary",{text:"全部备选 · 不按星期固定"});
  for(const [mealName,choices] of mealChoices){
    mealMore.createEl("div",{cls:"wb-growth-subtitle",text:mealName});
    for(const choice of choices){
      mealMore.createEl("div",{cls:"wb-month-goal-trace",text:"· "+choice});
    }
  }
  mealMore.createEl("div",{cls:"wb-month-goal-disclaimer",
    text:"只是吃饭灵感：想吃什么就换什么。尽量有主食、蛋白质和蔬菜；含铁餐配水果，吃够不刻意节食。反复怕冷仍需按情况检查血常规、铁蛋白和甲功。"});

  // 成长轨迹：只取近三个月内有本人来源的核心记录，按日期新到旧显示最多两条。
  const noteDate=pg=>{
    if(!pg.created)return "";
    if(typeof pg.created.toISODate==="function")return pg.created.toISODate()||"";
    const m=String(pg.created).match(/\d{4}-\d{2}-\d{2}/);return m?m[0]:"";
  };
  const fromMe=src=>/(用户自述|本人自述|用户原话|本人原话|用户亲历|本人亲历|亲身经历|用户提问|本人提问|起点是自述|起点是.{0,12}自述|用户.{0,16}(明确表达|回忆|观察|选择|亲口说|提出|追问)|来自用户.{0,12}(经历|观点|表达))/.test(src);
  const startOfWindow=new Date(dateUTC),monthDay=startOfWindow.getUTCDate();
  startOfWindow.setUTCDate(1);startOfWindow.setUTCMonth(startOfWindow.getUTCMonth()-3);
  const lastOfMonth=new Date(Date.UTC(startOfWindow.getUTCFullYear(),startOfWindow.getUTCMonth()+1,0)).getUTCDate();
  startOfWindow.setUTCDate(Math.min(monthDay,lastOfMonth));
  const cutoff=startOfWindow.toISOString().slice(0,10);
  const recent=dv.pages('"Notes"').array().filter(pg=>{
    const path=String(pg.file?.path||""),date=noteDate(pg);
    return (path.startsWith("Notes/个人/")||path.startsWith("Notes/思考/")||
      path.startsWith("Notes/练习/"))&&pg.file.name.toLowerCase()!=="readme"&&
      date&&date>=cutoff&&date<=nowDate&&String(pg.tier||"").trim()==="核心"&&
      fromMe(String(pg.source||""));
  }).sort((a,b)=>noteDate(b).localeCompare(noteDate(a))||a.file.path.localeCompare(b.file.path)).slice(0,2);
  // 成长轨迹始终可记录，不以是否有新笔记为前提。
  const growth=root.createEl("section",{cls:"wb-growth wb-growth-side"});
  growth.createEl("div",{cls:"wb-growth-heading",text:"成长轨迹"});
  if(recent.length){
    // 手工核对过的 AI 回望优先；其他笔记仅从正文摘一句，不假定属于本人原话。
    // 数据列：原 Notes 路径 | 完整 AI 回望 | 当时本人思考的首页短句（可选）。
    const summaries=new Map(noteThoughts.filter(r=>r.length>=2&&r[0]&&r[1])
      .map(r=>[r[0],{full:r[1],short:r[2]||""}]));
    const notes=growth.createEl("div",{cls:"wb-growth-notes"});
    for(const pg of recent){
      const reviewed=summaries.get(pg.file.path);
      let thought=reviewed?.short||"";
      if(!thought&&reviewed?.full){
        // 旧数据没有短句时，去掉 AI 推演，优先保留本人当时的关注点。
        const own=reviewed.full.split(/；\s*AI(?:进一步)?(?:提出|认为|推断|建议)/)[0]
          .replace(/^那时你(?:发现|在困惑|注意到|想知道)[，,:：]?/,"").trim();
        thought=own.length>48?own.slice(0,48)+"…":own;
      }
      if(!thought){
        try{
          const source=app.vault.getAbstractFileByPath(pg.file.path);
          const text=source?await app.vault.read(source):"";
          const body=text.replace(/^---\s*\n[\s\S]*?\n---\s*\n/,"")
            .replace(/^#\s+[^\n]*\n/,"").trim();
          const intro=body.split(/\n\s*\n/).map(t=>t.trim())
            .find(t=>t&&!/^(?:#|>|-|[*]\s|[|])/.test(t))||"";
          const clean=intro.replace(/[*_#]/g,"").replace(/\s+/g," ").trim();
          thought=clean.slice(0,46)+(clean.length>46?"…":"");
        }catch(e){}
      }
      // 首页只放两条短想法；点击直接阅读 Notes，完整 AI 回望留在档案页。
      const link=notes.createEl("a",{cls:"wb-growth-note",attr:{href:"#",title:"查看原笔记："+pg.file.name}});
      link.createEl("span",{cls:"wb-growth-note-title",text:thought||pg.file.name});
      link.createEl("span",{cls:"wb-growth-note-date",text:noteDate(pg).slice(5)});
      link.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(pg.file.path,"/",false);});
    }
  }
  // 最近30个自然日的本人记录才出现在 Home；其余原文仍在 Profile/成长轨迹.md。
  const allMoments=growthMoments.filter(r=>r.length>=3&&/^m-[a-z0-9-]+$/.test(r[0])&&
    /^\d{4}-\d{2}-\d{2}$/.test(r[1])&&r.slice(2).some(Boolean))
    .sort((a,b)=>b[1].localeCompare(a[1])||b[0].localeCompare(a[0]));
  const momentCutoff=new Date(dateUTC-29*86400000).toISOString().slice(0,10);
  const moments=allMoments.filter(r=>r[1]>=momentCutoff&&r[1]<=nowDate);
  const createMoment=(parent,r)=>{
    const [id,date]=r,words=r.slice(2).join("／");
    const item=parent.createEl("div",{cls:"wb-growth-moment"});
    const line=item.createEl("div",{cls:"wb-growth-moment-line"});
    line.createEl("div",{cls:"wb-growth-moment-text",text:words});
    line.createEl("time",{cls:"wb-growth-moment-date",text:date.slice(5),attr:{datetime:date}});
    const menu=line.createEl("button",{cls:"wb-growth-moment-action",text:"⋯",
      attr:{type:"button","aria-label":"管理这条成长瞬间","aria-expanded":"false"}});
    // 平时只显示正文和日期；点击更多后才展开修改与删除。
    const editBox=item.createEl("div",{cls:"wb-growth-moment-editor wb-growth-moment-editor-inline"});
    editBox.hidden=true;
    const input=editBox.createEl("textarea",{attr:{"aria-label":"修改成长瞬间",maxlength:"500"}});
    input.rows=3;input.value=words;
    const controls=editBox.createEl("div",{cls:"wb-growth-moment-editor-actions"});
    const save=controls.createEl("button",{cls:"wb-growth-moment-save",text:"保存"});save.type="button";
    const cancel=controls.createEl("button",{cls:"wb-growth-moment-cancel",text:"取消"});cancel.type="button";
    const remove=controls.createEl("button",{cls:"wb-growth-moment-remove",text:"删除"});remove.type="button";
    remove.setAttribute("aria-label","删除 "+date+" 的成长瞬间");
    let deletionConfirmed=false;
    const close=()=>{
      editBox.hidden=true;menu.setAttribute("aria-expanded","false");
      input.value=words;deletionConfirmed=false;remove.setText("删除");
    };
    menu.addEventListener("click",()=>{
      if(editBox.hidden){
        editBox.hidden=false;menu.setAttribute("aria-expanded","true");
        input.focus();
      }else close();
    });
    cancel.addEventListener("click",close);
    save.addEventListener("click",async()=>{
      const value=cleanGrowthText(input.value);
      if(!value)return;
      save.disabled=true;
      try{
        const fresh=await app.vault.read(file),next=changeGrowthMoment(fresh,"edit",id,value);
        if(next!==fresh)await app.vault.modify(file,next);
        await render();
      }catch(e){
        save.disabled=false;
        editBox.createEl("div",{cls:"wb-growth-error",text:"未能修改，请重试。"});
      }
    });
    remove.addEventListener("click",async()=>{
      if(!deletionConfirmed){
        deletionConfirmed=true;
        remove.setText("确认删除");
        remove.setAttribute("aria-label","确认删除这条成长瞬间");
        return;
      }
      remove.disabled=true;
      try{
        const fresh=await app.vault.read(file),next=changeGrowthMoment(fresh,"delete",id);
        if(next!==fresh)await app.vault.modify(file,next);
        await render();
      }catch(e){
        remove.disabled=false;
        editBox.createEl("div",{cls:"wb-growth-error",text:"未能删除，请重试。"});
      }
    });
  };
  if(moments.length){
    growth.createEl("div",{cls:"wb-growth-moment-label",text:"我的记录 · 近30天"});
    const listEl=growth.createEl("div",{cls:"wb-growth-moments"});
    moments.slice(0,3).forEach(r=>createMoment(listEl,r));
    if(moments.length>3){
      const more=growth.createEl("details",{cls:"wb-growth-moment-more"});
      more.createEl("summary",{text:"查看近30天另外 "+(moments.length-3)+" 条"});
      const rest=more.createEl("div",{cls:"wb-growth-moments"});
      moments.slice(3).forEach(r=>createMoment(rest,r));
    }
  }
  const growthActions=growth.createEl("div",{cls:"wb-growth-actions wb-action-row"});
  const compose=growthActions.createEl("details",{cls:"wb-growth-compose wb-growth-moment-compose"});
  compose.createEl("summary",{text:"＋ 留下一个成长瞬间"});
  const editor=compose.createEl("div",{cls:"wb-growth-moment-editor"});
  const textarea=editor.createEl("textarea",{attr:{"aria-label":"记录成长瞬间",maxlength:"500",
    placeholder:"今天尝试了什么？发现了什么？或者哪种想法发生了变化？"}});
  textarea.rows=3;
  const save=editor.createEl("button",{text:"保存这次经历"});save.type="button";
  save.addEventListener("click",async()=>{
    const words=cleanGrowthText(textarea.value);
    if(!words)return;
    save.disabled=true;
    try{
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
      editor.createEl("div",{cls:"wb-growth-error",text:"保存失败，请重试。"});
    }
  });
  // 完整成长记录由一份数据维护，不依赖首页30天筛选。
  const archive=growth.createEl("div",{cls:"wb-growth-archive-link wb-section-nav"});
  openNote(archive,"完整成长记录 ↗",RHYTHM);
}
void render().catch(e=>{
  if(rhythmActive()){
    root.empty();
    label(root,"近期安排暂时无法显示，请重新打开首页。");
  }
  console.warn("Home 生活节奏渲染失败",e);
});
```

> [!feed] 简讯
> **APEC CEO Summit 2026 kicks off in Shenzhen with focus on regional cooperation, future prosperity**
> 深圳APEC工商领导人峰会开幕,讨论贸易与人工智能合作 · 来源：CGTN
>
> 据CGTN 11月17日报道,亚太经合组织(APEC,让亚太经济体商量贸易与投资合作的论坛,不是统一立法的政府)的工商领导人峰会在深圳开幕,吸引来自21个成员经济体和13个非成员经济体的逾2000名代表。「工商峰会」主要让企业和政策制定者对话,不同于11月18日至19日的领导人会议。与会者讨论跨境贸易、人工智能和绿色发展,拟发布深圳倡议,但目前尚不是已执行的共同政策。影响:(推论)可能推动企业交流与规则协调,真正减少贸易障碍仍需各经济体后续落实。
>
> ---
> **BYD Denza enters India with D9 and Z9GT EVs**
> 比亚迪旗下腾势品牌携两款纯电车进入印度 · 来源：CnEVPost
>
> 据CnEVPost 11月17日报道,比亚迪的高端品牌腾势在印度推出D9七座MPV(可理解为注重多人乘坐的厢式车)和Z9GT五座电动车,当地发布活动于11月13日举行。报道列出的展厅前价格分别约为900万和1568万印度卢比;「展厅前价格」不含上牌、保险等最终购车费用。印度对进口汽车征收较高关税(跨境进口时加收的税),并限制部分外国投资,所以品牌进入市场不等于已在当地建厂。影响:(推论)这是比亚迪争夺印度高端消费者的一步,销量能否扩大仍取决于价格与进口限制。
>
> ---
> **Serbia’s Student List candidates sworn in as MPs after election triumph**
> 塞尔维亚学生运动支持的议员就职,开始组建新政府 · 来源：The Guardian
>
> 据《卫报》11月17日报道,塞尔维亚「学生名单」运动支持的140名当选者宣誓成为议员。议员就是由选民选出、负责立法和监督政府的代表;这支运动由学生抗议发展而来,在10月议会选举中击败长期执政的武契奇阵营。议会就职不等于新政府已经成立,现有看守内阁(正式新政府产生前暂时维持行政运作的班子)仍在任,新总理人选尚未确定。影响:(推论)选举胜利开始进入实际治理考验,新团队能否协调政策和完成组阁,比庆祝胜选更关键。
>
> ---
> **Tankers hit in Strait of Hormuz as drone raises alarm at Iraq gas field**
> 霍尔木兹海峡油轮遇袭,伊拉克气田也出现无人机警报 · 来源：Al Jazeera
>
> 据半岛电视台与路透社11月17日报道,英国海上贸易行动办公室报告,霍尔木兹海峡有油轮遇袭并发生机舱火灾;伊朗方面称另有油轮触雷,但船名和部分说法尚无法独立核实。霍尔木兹海峡是波斯湾通向外海的狭窄航道,大量石油与天然气要从这里运出;「触雷」指船碰到水中爆炸装置。伊拉克北部一处供当地发电的气田也出现无人机警报,此次未报告新损坏。影响:(推论)运输风险可能抬高保险与运费,进一步影响国际能源价格,但不能把未经核实的触雷说法当作定论。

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
> #### 不露脸的审美品牌,真正能积累的是什么
> [[Notes/个人/我要什么/能放大的不是劳动力-不露脸的审美发现品牌|不露脸的审美发现品牌]]
> 1. 为什么你希望投入能沉淀为自己的资产,而不只是完成一次设计交付?
> 2. 推荐一件商品时,你提出了哪三种必须区分的证据来源?
> 3. 不露脸、低运营的选品媒体想真正形成收入,哪两项商业假设仍需要小规模实测?

> [!seed] 🌱 今日延伸
> #### 走神的47%,不能直接换算成默认模式网络的活跃时间
> [[Concepts/默认模式网络|默认模式网络]]补充一条测量边界:[事实,已联网核查] Killingsworth与Gilbert在2010年《Science》研究中,通过手机随机询问2250名成人正在做什么、想什么、心情如何,发现46.9%的回答报告正在想别的事([哈佛大学原研究档案](https://dash.harvard.edu/entities/publication/73120378-d8a3-6bd4-e053-0100007fdf3b))。研究没有测量脑成像或默认模式网络(DMN);Raichle 2015年的神经科学综述指出,DMN在任务中通常相对降低活动,而不是彻底关机([综述](https://doi.org/10.1146/annurev-neuro-071013-014030))。[推论]「走神多少」与「DMN何时活跃」不能画等号,更不能凭这项自报调查判断某个人睡前DMN过度活跃。

> [!read] 📖 今日一读 · 旧信
> #### 热情可以点火,但不必替长期选择签字
> [[Notes/个人/动机与改变/热情是一种天赋|热情是一种天赋]]是一份用户手写的自我鼓励,来源日期细节不详。里面写「不要把事物的成败当做此路不通的牌子」,也允许探索与「浪费」。把这段话当成当时对过度结果审判的一次松绑,比把它读成科学定义更贴切。
>
> > [!note] 📄 后来给这句话加过使用边界
> > 同一篇笔记后续留下了用户自己的裁决:「跟着热情走」主要是能鼓舞行动的口号,不能真的单靠一时热情决定核心方向。这里的「后来」是笔记中的后续讨论,不是对现在状态的推断。
>
> [推论] 这两层并不矛盾:允许浪费,是允许探索阶段不必立即证明回报;但投入长期项目后,仍要靠事先约定的最小行动、反馈与止损线来判断去留。热情负责让人愿意开始,不必负责替每一次中途想退出作最终裁决。
>
> **落点：** 下次遇到一件新兴趣,先问它是可以随时放养的游乐场,还是要承担长期回报的核心盘;前者放心试,后者给自己一个短期可检验的行动约定,再决定是否继续。
