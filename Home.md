---
cssclasses: workbench
generated: 2026-11-23
painting-url: "https://commons.wikimedia.org/wiki/Special:FilePath/Lady%20with%20an%20Ermine%20-%20Leonardo%20da%20Vinci%20-%20Google%20Art%20Project.jpg?width=1280"
painting-title: "列奥纳多·达·芬奇《抱银鼠的女子》(约1489—1490年、文艺复兴)"
painting-intro: "黑色背景前，一位年轻女子侧身望向画面外，双手轻抱一只白鼬。她的目光、动物转向的头与被光照亮的手，像是在回应画外刚发生的一件事。"
painting-guide: "背景:列奥纳多约在1489—1490年的米兰绘制此肖像。画中女子通常被认作赛西莉娅·加莱拉尼，她与米兰公爵卢多维科·斯福尔扎的宫廷关系密切。原作现由波兰克拉科夫国家博物馆收藏，在恰尔托雷斯基博物馆展出。\n故事:赛西莉娅因学识和诗才受到当时宫廷人士赞赏。她怀中的白鼬可能呼应公爵获得的白鼬骑士勋章，也常被解读为贞洁象征；这些是有文献支撑的图像解释，并非能确定画中人当时在想什么。\n怎么看:先看她突然向右转去的脸和眼睛，再沿着手臂看被抱住的小动物：人和动物仿佛被同一个画外声音吸引。背景极暗，光从右上方照亮脸颊、手指和白鼬的毛，让人物从平面里显出立体感。\n画派:这是意大利文艺复兴时期的肖像画。比起当时许多人物侧面像，画家用身体与目光的转向制造正在发生的动作；所谓明暗塑形，就是靠光与阴影让脸、手和布料看起来有体积，而不是只描轮廓。\n资料:克拉科夫国家博物馆作品页 https://mnk.pl/en/collections/lady-with-an-ermine/ ; Wikimedia Commons 图像 https://commons.wikimedia.org/wiki/File:Lady_with_an_Ermine_-_Leonardo_da_Vinci_-_Google_Art_Project.jpg"
---

```dataviewjs
// 信息条：左侧问候／日期，右侧时钟。
const bar = dv.container.createEl("div", { cls: "wb-infobar" });
const left = bar.createEl("div", { cls: "wb-info-left" });
const greetEl = left.createEl("div", { cls: "wb-greet" });
const dateEl = left.createEl("div", { cls: "wb-date" });
const clockStack = bar.createEl("div", { cls: "wb-clock-stack" });
const clockEl = clockStack.createEl("div", { cls: "wb-clock" });
const wd = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const tick = () => {
  const d = new Date(), h = d.getHours();
  greetEl.setText(h < 5 ? "夜深了，Jade" : h < 11 ? "早安，Jade" : h < 13 ? "午安，Jade" : h < 18 ? "下午好，Jade" : "晚上好，Jade");
  dateEl.setText(`${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · ${wd[d.getDay()]}`);
  clockEl.setText(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
};
tick();
// 15 秒更新顶部时间和日期。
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
      ? `概念库还没到 ${CONCEPT_PICK_N} 个,全部在这了`
      : `今日概念`,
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
  const number=card.createEl("span",{cls:"wb-num"});
  number.createEl("span",{cls:"wb-line-icon wb-icon-"+icon,attr:{"aria-hidden":"true"}});
  if(num!=="")number.createEl("span",{text:String(num)});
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

addTab("note", notes.length + works.length, "笔记", notesPanel);
addTab("sprout", concepts.length, "概念", conceptsPanel);

// 双链不展开页内面板,直接跳转 Obsidian 原生图谱——图谱是独立可视化,塞进小面板意义不大
const linksCard = bar.createEl("div", { cls: "wb-card" });
linksCard.setAttribute("role", "button");linksCard.tabIndex = 0;
const graphNum=linksCard.createEl("span",{cls:"wb-num"});
graphNum.createEl("span",{cls:"wb-line-icon wb-icon-network",attr:{"aria-hidden":"true"}});
graphNum.createEl("span",{text:String(edges)});
linksCard.createEl("span", { cls: "wb-lbl", text: "双链" });
linksCard.onclick = openGraph;
linksCard.addEventListener("keydown", e => {if (e.key === "Enter" || e.key === " ") {e.preventDefault();openGraph();}});

addTab("clock", editedToday.length, "今日编辑", recentPanel);
addTab("fileplus", "", "最新笔记", latestPanel, recentLinks, "wb-recent-link");
addTab("eye", "", "最近浏览", viewedPanel, recentLinks, "wb-recent-link");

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
      const summary=det.createEl("summary",{cls:"wb-feed-native-head",attr:{"aria-label":"展开或收起简讯"}});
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
      if(kind==="draw"&&card.classList.contains("wb-explore-entry")&&card.classList.contains("wb-icons-ready"))continue;
      // 手机用原生折叠；桌面直接展示全文，不能继承手机的旧隐藏状态。
      const hasToggle=Boolean(card.querySelector(".wb-explore-native"));
      const mobile=editorialMobile();
      const hiddenBody=Array.from(card.querySelector(".callout-content")?.children||[])
        .some(node=>node.hidden&&!node.classList.contains("wb-seed-sources"));
      if(kind!=="draw"&&card.classList.contains("wb-explore-entry")
        &&(mobile?hasToggle:(!hasToggle&&card.classList.contains("wb-explore-expanded")&&!hiddenBody))&&card.classList.contains("wb-icons-ready"))continue;
      const title=card.querySelector(".callout-title"),content=card.querySelector(".callout-content");
      if(!title||!content)continue;
      try{
      // 首页统一使用单色线框图标，旧缓存中的彩色 emoji 文本同时清理。
      const heading=title.querySelector(".callout-title-inner");
      if(heading){
        const original=(heading.textContent||"").replace(/^(?:🎴|🌱|📖)\s*/u,"");
        const clean=kind==="read"?"今日一读":original;
        if(heading.textContent!==clean)heading.setText(clean);
      }
      // 仅在渲染层用徽章展示事实/推论；源文件保留原始方括号和证据文字。
      if(kind==="seed"||kind==="read"){
        for(const p of content.querySelectorAll("p")){
          const node=p.firstChild;
          if(!node||node.nodeType!==3)continue;
          const m=/^\s*\[(事实，已联网核查|推论)\]\s*/.exec(node.textContent||"");
          if(!m)continue;
          node.textContent=(node.textContent||"").slice(m[0].length);
          const badge=document.createElement("span");
          badge.className="wb-claim-badge";
          badge.textContent=m[1];
          p.insertBefore(badge,node);
          p.insertBefore(document.createTextNode(" "),node);
        }
      }
      card.classList.add("wb-icons-ready");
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
          links.forEach((a,i)=>{
            if(i)sources.appendChild(document.createTextNode(" · "));
            // 来源快捷入口只保留短标签；原文中长链接或误解析的文字不应撑开收起态。
            const link=a.cloneNode(true),original=(a.textContent||"").trim();
            link.textContent=i===0?(original.length<=12?original:"原笔记"):
              (original.length<=18?original:"参考资料");
            sources.appendChild(link);
          });
        }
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
      // 阻止 Obsidian 标题行自身的点击处理影响原生 details 开关。
      det.addEventListener("click",event=>event.stopPropagation());
      const children=Array.from(content.children),first=children.find(x=>x.tagName==="P");
      const sync=()=>{
        const open=det.open;
        card.classList.toggle("wb-explore-expanded",open);
        for(const x of children){
          const sources=x.classList.contains("wb-seed-sources");
          x.hidden=sources?open:(!open&&!(x.tagName==="H4"||x===first));
        }
        summary.setText(open?"收起 ↑":"阅读全文 ↓");
        summary.setAttribute("aria-expanded",String(open));
      };
      // 显式切换 open，避免手机端嵌套在 Callout 标题内时 summary 点击被宿主吞掉。
      summary.addEventListener("click",event=>{
        event.preventDefault();
        event.stopPropagation();
        det.open=!det.open;
        sync();
      });
      det.addEventListener("toggle",sync);
      card.classList.add("wb-explore-entry","wb-explore-"+kind);
      sync();
      }catch(e){console.warn("Home "+kind+" native details enhancement failed",e);}
    }
  }
};
// Home 的 DataviewJS 先于后面的 Markdown Callout 执行：慢渲染时「今日一读」可能
// 错过两次初始化。委托一次点击给当前 leaf，迟到的卡片点击时再原地增强，不扫描 DOM。
let exploreClickHost=null;
const handleExploreTitleClick=event=>{
  if(!editorialMobile())return;
  const title=event.target?.closest?.(".callout-title");
  const card=title?.parentElement;
  if(!card||!["seed","read"].includes(card.getAttribute("data-callout")))return;
  if(!editorialRoot().contains(card)||event.target.closest?.(".wb-explore-native"))return;
  let details=title.querySelector(".wb-explore-native");
  if(!details){
    enhanceExplore();
    details=title.querySelector(".wb-explore-native");
  }
  if(!details)return;
  event.preventDefault();
  event.stopPropagation();
  details.open=!details.open;
  details.dispatchEvent(new Event("toggle"));
};
const registerExploreClick=()=>{
  const host=editorialRoot();
  if(host===dv.container||exploreClickHost===host)return;
  exploreClickHost?.removeEventListener("click",handleExploreTitleClick);
  exploreClickHost=host;
  host.addEventListener("click",handleExploreTitleClick);
};
// Callout 与 DataviewJS 在手机端可能异步完成；简讯用当前 Home leaf 内的短生命周期 observer
// 等到 4 条 Markdown 都出现后立即增强并断开，不扫描其他 workspace，也不常驻监听。
let editorialDisposed=false,feedObserver=null,feedObserverTimer=null;
const feedReady=()=>{
  try{enhanceFeed();}catch(e){console.warn("Home feed 初始化失败",e);}
  const feeds=[...editorialRoot().querySelectorAll('.callout[data-callout="feed"]')];
  return feeds.length>0&&feeds.every(feed=>feed.classList.contains("wb-feed-native-mode"));
};
const stopFeedObserver=()=>{
  feedObserver?.disconnect();feedObserver=null;
  if(feedObserverTimer){window.clearTimeout(feedObserverTimer);feedObserverTimer=null;}
};
const ensureFeedObserver=()=>{
  if(editorialDisposed||feedReady()){stopFeedObserver();return;}
  const host=editorialRoot();
  if(host===dv.container||feedObserver)return;
  feedObserver=new MutationObserver(()=>{
    if(editorialDisposed){stopFeedObserver();return;}
    if(feedReady())stopFeedObserver();
  });
  feedObserver.observe(host,{childList:true,subtree:true});
  feedObserverTimer=window.setTimeout(stopFeedObserver,8000);
};
const mountEditorialOnce=()=>{
  if(editorialDisposed)return;
  try{setEditorialPlatform();}catch(e){console.warn("Home 平台样式初始化失败",e);}
  try{registerExploreClick();}catch(e){console.warn("Home 展开入口注册失败",e);}
  ensureFeedObserver();
  try{enhanceExplore();}catch(e){console.warn("Home explore 初始化失败",e);}
};
mountEditorialOnce();
const editorialTimers=[450,1200].map(delay=>window.setTimeout(mountEditorialOnce,delay));
dv.component?.register?.(()=>{
  editorialDisposed=true;
  editorialTimers.forEach(timer=>window.clearTimeout(timer));
  stopFeedObserver();
  exploreClickHost?.removeEventListener("click",handleExploreTitleClick);
  exploreClickHost=null;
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
function rewritePlanRows(text,section,nextRows){
  const lines=text.split(/\r?\n/),start=lines.findIndex(s=>s.trim()==="## "+section);
  if(start<0)throw Error("Missing "+section);
  let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
  const inside=lines.slice(start+1,end);
  if(inside.some(s=>s.trim()&&!/^\s*-\s+/.test(s)))throw Error("Unexpected "+section+" content");
  return lines.slice(0,start+1).concat([""],nextRows.map(rowFor),[""],lines.slice(end)).join("\n");
}
function replaceMatchingRows(rows,predicate,replacements){
  const first=rows.findIndex(predicate);
  const kept=rows.filter(r=>!predicate(r));
  const at=first<0?kept.length:Math.min(first,kept.length);
  return kept.slice(0,at).concat(replacements,kept.slice(at));
}
function openNote(parent,text,path){
  if(!path||!app.vault.getAbstractFileByPath(path))return;
  const link=parent.createEl("a",{cls:"wb-rhythm-link",text});
  link.href="#";
  link.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(path,"",false);});
}

function parseMonthlyGoal(rows,key){
 const candidates=rows.filter(r=>r[0]===key&&r[1]);
 for(const r of candidates){
   if(r[1]==="方向"||r[1]==="主线"){
     const value=r.slice(2).join("／").trim();
     if(value)return {main:value};
   }
 }
 const legacy=candidates.find(r=>r.length===2);
 return {main:legacy?(legacy[1]||"").trim():""};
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

function rewriteMonthGoals(text,key,main){
 if(!main)throw Error("Invalid monthly direction");
 const lines=text.split(/\r?\n/),start=lines.findIndex(x=>x.trim()==="## 月度目标");
 if(start<0)throw Error("Missing 月度目标");
 let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
 const kept=lines.slice(start+1,end).filter(s=>{
   if(!/^\s*-\s+/.test(s))return true;
   return s.replace(/^\s*-\s+/,"").split("|")[0].trim()!==key;
 });
 while(kept.length&&!kept[kept.length-1].trim())kept.pop();
 const inserted=[rowFor([key,"方向",main])];
 return lines.slice(0,start+1).concat(kept,["",...inserted,""],lines.slice(end)).join("\n");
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
  const todayHead=todayPlan.createEl("div",{cls:"wb-today-head"});
  const todayTitle=todayHead.createEl("div",{cls:"wb-today-title-group"});
  todayTitle.createEl("div",{cls:"wb-life-subheading wb-today-plan-heading",text:"今日计划"});
  todayTitle.createEl("span",{cls:"wb-today-date",text:String(Number(cn.day)),attr:{"aria-label":String(Number(cn.day))+"日"}});
  const todayRows=dayTasks.filter(r=>r[0]===nowDate);
  const weekRows=weekTasks.filter(r=>r[0]===weekMonday&&r.length>=3&&r.slice(2).some(Boolean));
  const todayEvents=todayRows.map(r=>r.slice(1).join("｜")).filter(Boolean);
  const weekItems=weekRows.map(r=>{
    const typed=["持续","一次"].includes(r[1]);
    return {
      type:typed?r[1]:"持续",
      text:(typed?(r[2]||""):r.slice(2).join("｜")).trim(),
      note:(typed?r.slice(3).join("｜"):"").trim()
    };
  }).filter(x=>x.text);

  // 今日计划只负责当天明确安排；本周重点是持续一整周的方向，不要求分配到某一天。
  const todayPreview=todayPlan.createEl("div",{cls:"wb-today-plan-preview",attr:{
    role:"button",tabindex:"0","aria-label":"编辑今日计划","aria-expanded":"false"
  }});
  const todayCheckItems=[];
  if(todayEvents.length){
    todayEvents.forEach(text=>{
      const line=todayPreview.createEl("div",{cls:"wb-today-check-row"});
      const check=line.createEl("input",{cls:"wb-today-check",attr:{
        type:"checkbox","aria-label":"标记今日计划已完成："+text
      }});
      const value=line.createEl("span",{cls:"wb-today-check-text",text});
      todayCheckItems.push({text,check,line,value});
      check.addEventListener("click",e=>e.stopPropagation());
      check.addEventListener("keydown",e=>e.stopPropagation());
      check.addEventListener("change",async e=>{
        e.stopPropagation();
        const wanted=check.checked;
        check.disabled=true;
        try{
          await toggleTodayCompletion(text,wanted);
          line.classList.toggle("is-completed",wanted);
        }catch(err){
          check.checked=!wanted;
          line.classList.toggle("is-completed",check.checked);
          new Notice("完成状态保存失败，请检查同步后重试。");
        }finally{check.disabled=false;}
      });
    });
  }else todayPreview.createEl("div",{cls:"wb-today-plan-empty",text:"今天没有提前安排"});
  const todayProgress=todayPlan.createEl("section",{cls:"wb-today-progress"});
  todayProgress.hidden=true;

  const todayEdit=todayPlan.createEl("div",{cls:"wb-month-inline-edit wb-today-inline-edit"});
  todayEdit.hidden=true;
  const todayList=todayEdit.createEl("div",{cls:"wb-today-edit-list"});
  const todayAdd=todayEdit.createEl("button",{cls:"wb-month-add-direction wb-today-add",text:"＋ 添加"});
  todayAdd.type="button";
  const todayError=todayEdit.createEl("div",{cls:"wb-month-edit-error",attr:{"aria-live":"polite"}});
  const todayActions=todayEdit.createEl("div",{cls:"wb-month-inline-actions"});
  const todayCancel=todayActions.createEl("button",{cls:"wb-month-cancel",text:"取消"});
  const todaySave=todayActions.createEl("button",{cls:"wb-month-save",text:"保存"});
  todayCancel.type="button";todaySave.type="button";

  let todayDraft=todayRows.map(r=>({text:r.slice(1).join("｜")}));
  const cleanPlanText=value=>String(value||"").trim().replace(/[|\r\n]+/g,"；").slice(0,120);

  const drawTodayDraft=()=>{
    todayList.empty();
    for(const item of todayDraft){
      const wrap=todayList.createEl("div",{cls:"wb-month-inline-extra-row wb-today-edit-row"});
      const field=wrap.createEl("label",{cls:"wb-today-edit-field"});
      const input=field.createEl("input",{cls:"wb-month-goal-input wb-today-edit-input",attr:{
        type:"text",maxlength:"120","aria-label":"今天事项"
      }});
      input.value=item.text;
      input.addEventListener("input",()=>{item.text=input.value;todayError.setText("");});
      const remove=wrap.createEl("button",{cls:"wb-month-inline-remove wb-today-remove",text:"×",attr:{"aria-label":"移除今天事项"}});
      remove.type="button";
      remove.addEventListener("click",()=>{
        const at=todayDraft.indexOf(item);
        if(at>=0)todayDraft.splice(at,1);
        drawTodayDraft();
      });
    }
  };
  const resetTodayDraft=()=>{
    todayDraft=todayRows.map(r=>({text:r.slice(1).join("｜")}));
    todayError.setText("");
    drawTodayDraft();
  };
  const openTodayEditor=()=>{
    if(!todayEdit.hidden)return;
    todayEdit.hidden=false;
    todayPreview.hidden=true;
    todayPreview.setAttribute("aria-expanded","true");
    drawTodayDraft();
    todayEdit.querySelector("input")?.focus();
  };
  const closeTodayEditor=()=>{
    todayEdit.hidden=true;
    todayPreview.hidden=false;
    todayPreview.setAttribute("aria-expanded","false");
  };
  todayPreview.addEventListener("click",openTodayEditor);
  todayPreview.addEventListener("keydown",e=>{
    if(e.key==="Enter"||e.key===" "){e.preventDefault();openTodayEditor();}
  });
  todayAdd.addEventListener("click",()=>{
    todayDraft.push({text:""});
    drawTodayDraft();
    const inputs=todayList.querySelectorAll("input");
    inputs[inputs.length-1]?.focus();
  });
  todayCancel.addEventListener("click",()=>{resetTodayDraft();closeTodayEditor();todayPreview.focus();});
  todayEdit.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();resetTodayDraft();closeTodayEditor();todayPreview.focus();}
  });
  todaySave.addEventListener("click",async()=>{
    const nextToday=[...new Set(todayDraft.map(x=>cleanPlanText(x.text)).filter(Boolean))];
    todaySave.disabled=true;todayCancel.disabled=true;
    try{
      const raw=await app.vault.read(weekFile);
      const liveToday=list(raw,"确定日期").filter(r=>r[0]===nowDate);
      if(JSON.stringify(liveToday)!==JSON.stringify(todayRows)){
        throw Error("计划已由其他设备修改，请刷新首页后重新编辑。");
      }
      const allFixed=list(raw,"确定日期");
      const fixedReplacement=nextToday.map(text=>[nowDate,text]);
      const next=rewritePlanRows(raw,"确定日期",
        replaceMatchingRows(allFixed,r=>r[0]===nowDate,fixedReplacement));
      if(next!==raw)await app.vault.modify(weekFile,next);
      await render();
    }catch(e){
      todayError.setText(e.message?.startsWith("计划已由其他设备修改")?e.message:"保存失败，请检查同步后重试。");
    }finally{
      todaySave.disabled=false;todayCancel.disabled=false;
    }
  });

  // 今日计划主视觉区底部：训练建议与当前餐食只作为文字辅助信息。
  const todayMeta=todayPlan.createEl("div",{cls:"wb-today-meta"});
  // 训练建议只受今天已确定的运动安排影响，不受本周其他日期或未定日期事项影响。
  const ownFitness=personalFitness(todayRows);
  const weekday=["周日","周一","周二","周三","周四","周五","周六"][day];
  const todayFitness=!ownFitness&&fitnessText?dailyFitness(fitnessText,weekday):null;
  if(todayFitness){
    const fitnessRow=todayMeta.createEl("section",{cls:"wb-meta-group wb-training-group"});
    const fitnessHead=fitnessRow.createEl("div",{cls:"wb-meta-head"});
    fitnessHead.createEl("span",{cls:"wb-meta-title",text:"训练建议"});
    if(fitnessFile){
      openNote(fitnessHead,"↗",FITNESS_NOTE);
      const trainingAction=fitnessHead.querySelector(".wb-rhythm-link");
      trainingAction?.classList.add("wb-meta-action","wb-meta-icon-action");
      trainingAction?.setAttribute("aria-label","查看训练详情");
    }
    const fitnessValue=fitnessRow.createEl("div",{cls:"wb-meta-value wb-training-value"});
    fitnessValue.createEl("span",{cls:"wb-training-task",text:todayFitness.task});
    if(todayFitness.duration!=="无需训练"){
      fitnessValue.createEl("span",{cls:"wb-training-separator",text:" · "});
      fitnessValue.createEl("span",{cls:"wb-training-duration",text:todayFitness.duration});
    }
  }
  // 饮食是单独的灵感，不把菜式当成今天已确定的计划。
  const mealArea=todayMeta.createEl("section",{cls:"wb-meta-group wb-meal-group"});
  // 右侧是同一张白色总卡里的辅助信息列，不再单独包一张卡。
  const plansArea=lifeCore.createEl("section",{cls:"wb-life-section wb-life-plan wb-life-support-panel"});
  const weekFocus=plansArea.createEl("section",{cls:"wb-week-focus wb-side-week-focus"});
  weekFocus.createEl("div",{cls:"wb-week-focus-title",text:"本周重点"});
  const progressButtons=[];
  let completedList=null,completedSection=null,completedToggle=null,completedExpanded=false,activeList=null;
  if(weekItems.length){
    activeList=weekFocus.createEl("div",{cls:"wb-week-focus-list"});
    completedSection=weekFocus.createEl("section",{cls:"wb-week-completed"});
    completedSection.hidden=true;
    completedToggle=completedSection.createEl("button",{cls:"wb-week-completed-toggle",attr:{
      type:"button","aria-expanded":"false"
    }});
    completedList=completedSection.createEl("div",{cls:"wb-week-completed-list"});
    completedToggle.addEventListener("click",()=>{
      completedExpanded=!completedExpanded;
      completedList.hidden=!completedExpanded;
      completedToggle.setAttribute("aria-expanded",String(completedExpanded));
      completedToggle.setText("已完成 "+completedList.children.length+" 项 "+(completedExpanded?"⌃":"⌄"));
    });
    weekItems.forEach(itemData=>{
      const item=activeList.createEl("div",{cls:"wb-week-focus-item"});
      const copy=item.createEl("div",{cls:"wb-week-focus-copy"});
      const ongoing=itemData.type!=="一次";
      const title=copy.createEl(ongoing?"button":"div",{cls:"wb-week-focus-text"+(ongoing?" wb-week-focus-toggle":""),text:itemData.text});
      const meta=copy.createEl("div",{cls:"wb-week-focus-meta"});
      const menu=ongoing?copy.createEl("div",{cls:"wb-week-inline-ops"}):null;
      if(menu)menu.hidden=true;
      if(ongoing){
        title.type="button";
        title.setAttribute("aria-label","展开事项操作："+itemData.text);
        title.setAttribute("aria-expanded","false");
        title.addEventListener("click",()=>{
          menu.hidden=!menu.hidden;
          title.setAttribute("aria-expanded",String(!menu.hidden));
        });
      }
      const finish=ongoing?menu.createEl("button",{cls:"wb-week-finish",text:"✓ 标记完成",attr:{
        type:"button","aria-label":"将持续事项标记为完成："+itemData.text
      }}):null;
      if(menu){
        const edit=menu.createEl("button",{cls:"wb-week-edit",text:"编辑计划 ↗",attr:{type:"button"}});
        edit.addEventListener("click",()=>app.workspace.openLinkText(WEEK_PLAN,"",false));
      }
      const controls=item.createEl("div",{cls:"wb-week-focus-actions"});
      const done=controls.createEl("button",{cls:"wb-week-progress",text:ongoing?"推进 →":"完成 ✓",attr:{
        type:"button","aria-label":ongoing?"记录今天推进："+itemData.text:"标记事项完成："+itemData.text
      }});
      const undo=controls.createEl("button",{cls:"wb-week-undo",text:"撤销 ↶",attr:{
        type:"button","aria-label":"撤销本周完成："+itemData.text
      }});
      undo.hidden=true;
      progressButtons.push({item:itemData,button:done,finish,undo,menu,title,meta,row:item});
      done.addEventListener("click",async()=>{
        done.disabled=true;
        if(finish)finish.disabled=true;
        try{
          if(ongoing)await recordWeeklyProgress(itemData.text);
          else await recordWeeklyCompletion(itemData.text);
          await syncWeeklyActivity();
          await syncTodayProgressSummary();
        }catch(e){
          done.disabled=false;
          if(finish)finish.disabled=false;
          new Notice("记录失败，请检查同步后重试。");
        }
      });
      finish?.addEventListener("click",async()=>{
        done.disabled=true;
        finish.disabled=true;
        try{
          await recordWeeklyCompletion(itemData.text);
          await syncWeeklyActivity();
          await syncTodayProgressSummary();
        }catch(e){
          done.disabled=false;
          finish.disabled=false;
          new Notice("完成状态保存失败，请检查同步后重试。");
        }
      });
      undo.addEventListener("click",async()=>{
        undo.disabled=true;
        try{
          await undoWeeklyCompletion(itemData.text);
          await syncWeeklyActivity();
          await syncTodayProgressSummary();
        }catch(e){
          undo.disabled=false;
          new Notice("撤销完成失败，请检查同步后重试。");
        }
      });
    });
  }else{
    weekFocus.createEl("div",{cls:"wb-week-focus-empty",text:"本周暂无重点"});
  }
  // 日记入口固定在今日计划标题行；编辑器仍在标题下方全宽展开。
  const diaryForm=todayHead.createEl("div",{cls:"wb-diary-compose wb-today-diary"});
  const diaryToggle=diaryForm.createEl("button",{cls:"wb-life-quick-trigger"});
  diaryToggle.createEl("span",{cls:"wb-diary-trigger-main",text:"写日记 ✎"});
  diaryToggle.type="button";diaryToggle.setAttribute("aria-expanded","false");
  const diaryEditor=diaryForm.createEl("div",{cls:"wb-diary-editor wb-life-quick-panel"});
  diaryEditor.hidden=true;
  const diaryInput=diaryEditor.createEl("textarea",{attr:{
    rows:"3",placeholder:"今天发生了什么？有什么心情、发现或变化？","aria-label":"今日日记"
  }});
  const diaryActions=diaryEditor.createEl("div",{cls:"wb-diary-actions"});
  const diarySave=diaryActions.createEl("button",{cls:"wb-diary-save",text:"保存日记"});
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
  const diaryPathFor=date=>({folder:"Diary/"+date.slice(0,4),path:"Diary/"+date.slice(0,4)+"/"+date.slice(0,7)+".md"});
  const ensureDiaryFile=async(date,entry)=>{
    if(typeof app.vault.process!=="function")throw Error("Vault.process unavailable");
    const {folder,path}=diaryPathFor(date);
    if(!app.vault.getAbstractFileByPath(folder)){
      try{await app.vault.createFolder(folder);}
      catch(e){if(!app.vault.getAbstractFileByPath(folder))throw e;}
    }
    let file=app.vault.getAbstractFileByPath(path),state="added";
    const write=raw=>{
      const heading="## "+date;
      const found=new RegExp("^## "+date+"[ \\t]*$","m").exec(raw);
      if(found){
        const dates=/^## (\d{4}-\d{2}-\d{2})[ \t]*$/gm;
        const start=found.index+found[0].length;dates.lastIndex=start;
        const next=dates.exec(raw),end=next?next.index:raw.length;
        const section=raw.slice(start,end);
        if(section.split(/\r?\n/).some(line=>line.trim()===entry.trim())){
          state="exists";return raw;
        }
      }
      return insertDiary(raw,date,entry);
    };
    if(!file){
      try{file=await app.vault.create(path,write(""));}catch(e){
        file=app.vault.getAbstractFileByPath(path);
        if(!file)throw e;
        await app.vault.process(file,write);
      }
    }else await app.vault.process(file,write);
    return {state,path};
  };
  const removeDiaryEntry=async(date,entry)=>{
    if(typeof app.vault.process!=="function")throw Error("Vault.process unavailable");
    const {path}=diaryPathFor(date),file=app.vault.getAbstractFileByPath(path);
    if(!file)return "missing";
    let removed=false;
    await app.vault.process(file,raw=>{
      const heading="## "+date;
      const found=new RegExp("^## "+date+"[ \\t]*$","m").exec(raw);
      if(!found)return raw;
      const dates=/^## (\d{4}-\d{2}-\d{2})[ \t]*$/gm;
      const start=found.index+found[0].length;dates.lastIndex=start;
      const next=dates.exec(raw),end=next?next.index:raw.length;
      const target=entry.trim();
      const section=raw.slice(start,end);
      const lines=section.split(/\r?\n/);
      const kept=lines.filter(line=>{
        if(line.trim()===target){removed=true;return false;}
        return true;
      });
      if(!removed)return raw;
      return raw.slice(0,start)+kept.join("\n")+raw.slice(end);
    });
    return removed?"removed":"missing";
  };
  const completionEntry=text=>"- 今日完成："+String(text||"").trim().replace(/[\r\n]+/g," ").slice(0,160);
  const toggleTodayCompletion=async(text,checked)=>{
    const date=beijingDay(),entry=completionEntry(text);
    if(checked){
      const {state}=await ensureDiaryFile(date,entry);
      return state;
    }
    return await removeDiaryEntry(date,entry);
  };
  const syncTodayCompletionChecks=async()=>{
    if(!todayCheckItems.length)return;
    const date=beijingDay(),{path}=diaryPathFor(date),file=app.vault.getAbstractFileByPath(path);
    if(!file)return;
    let raw="";try{raw=await app.vault.read(file);}catch(e){return;}
    const heading=new RegExp("^## "+date+"[ \\t]*$","m").exec(raw);
    if(!heading)return;
    const dates=/^## (\d{4}-\d{2}-\d{2})[ \t]*$/gm;
    const start=heading.index+heading[0].length;dates.lastIndex=start;
    const next=dates.exec(raw),end=next?next.index:raw.length;
    const lines=new Set(raw.slice(start,end).split(/\r?\n/).map(x=>x.trim()));
    for(const item of todayCheckItems){
      const checked=lines.has(completionEntry(item.text));
      item.check.checked=checked;
      item.line.classList.toggle("is-completed",checked);
    }
  };
  const progressEntry=text=>"- 实际推进："+String(text||"").trim().replace(/[\r\n]+/g," ").slice(0,160);
  const weekDoneEntry=text=>"- 周事项完成："+String(text||"").trim().replace(/[\r\n]+/g," ").slice(0,160);
  const readDiaryDayLines=async date=>{
    const {path}=diaryPathFor(date),file=app.vault.getAbstractFileByPath(path);
    if(!file)return new Set();
    let raw="";try{raw=await app.vault.read(file);}catch(e){return new Set();}
    const heading=new RegExp("^## "+date+"[ \\t]*$","m").exec(raw);
    if(!heading)return new Set();
    const dates=/^## (\d{4}-\d{2}-\d{2})[ \t]*$/gm;
    const start=heading.index+heading[0].length;dates.lastIndex=start;
    const next=dates.exec(raw),end=next?next.index:raw.length;
    return new Set(raw.slice(start,end).split(/\r?\n/).map(x=>x.trim()).filter(Boolean));
  };
  const recordWeeklyProgress=async text=>{
    const date=beijingDay(),entry=progressEntry(text);
    const {state}=await ensureDiaryFile(date,entry);
    return state;
  };
  const recordWeeklyCompletion=async text=>{
    const date=beijingDay(),entry=weekDoneEntry(text);
    const {state}=await ensureDiaryFile(date,entry);
    return state;
  };
  const weekDates=Array.from({length:7},(_,i)=>
    new Date(Date.parse(weekMonday+"T00:00:00Z")+i*86400000).toISOString().slice(0,10)
  );
  const undoWeeklyActivity=async (item,completed=false)=>{
    const date=beijingDay();
    if(completed||item.type==="一次")return await removeDiaryEntry(date,weekDoneEntry(item.text));
    return await removeDiaryEntry(date,progressEntry(item.text));
  };
  // 允许当周任意一天结项后撤销，避免只查今天导致旧的完成记录无法恢复。
  const undoWeeklyCompletion=async text=>{
    let removed=false;
    for(const date of weekDates){
      if(!(await readDiaryDayLines(date)).has(weekDoneEntry(text)))continue;
      if((await removeDiaryEntry(date,weekDoneEntry(text)))==="removed")removed=true;
    }
    if(!removed)throw Error("Missing weekly completion entry");
  };
  const syncWeeklyActivity=async()=>{
    if(!progressButtons.length)return;
    const lineSets=await Promise.all(weekDates.map(readDiaryDayLines));
    const today=beijingDay();
    const todayIndex=weekDates.indexOf(today);
    const todayLines=todayIndex>=0?lineSets[todayIndex]:await readDiaryDayLines(today);
    let completedCount=0;
    for(const entry of progressButtons){
      const {item,button,finish,undo,menu,title,meta,row}=entry;
      const completed=lineSets.some(lines=>lines.has(weekDoneEntry(item.text)));
      row.classList.toggle("is-completed",completed);
      button.hidden=completed;
      undo.hidden=!completed;
      undo.disabled=false;
      if(completed){
        completedCount++;
        completedList.appendChild(row);
        if(menu)menu.hidden=true;
        if(title.classList.contains("wb-week-focus-toggle")){
          title.disabled=true;
          title.setAttribute("aria-expanded","false");
        }
      }else{
        activeList.appendChild(row);
        button.hidden=false;
        if(title.classList.contains("wb-week-focus-toggle"))title.disabled=false;
      }
      if(item.type==="一次"){
        meta.setText([item.note,"一次性事项"].filter(Boolean).join(" · "));
        button.setText("完成 ✓");
        button.disabled=completed;
        button.setAttribute("aria-label","标记事项完成："+item.text);
      }else{
        const count=lineSets.filter(lines=>lines.has(progressEntry(item.text))).length;
        const todayRecorded=todayLines.has(progressEntry(item.text));
        meta.empty();
        if(item.note)meta.createEl("span",{cls:"wb-week-focus-note",text:item.note});
        const dots=meta.createEl("span",{cls:"wb-week-dots",attr:{
          "aria-label":"本周已推进 "+count+" 天",title:"本周已推进 "+count+" 天"
        }});
        weekDates.forEach((date,i)=>{
          const active=lineSets[i]?.has(progressEntry(item.text));
          dots.createEl("span",{cls:"wb-week-dot"+(active?" is-active":"")+(date>today?" is-future":""),
            attr:{"aria-hidden":"true"}});
        });
        button.setText(todayRecorded?"今日已推 ✓":"推进 →");
        button.classList.toggle("is-recorded",todayRecorded);
        button.disabled=completed||todayRecorded;
        if(finish)finish.disabled=completed;
        button.setAttribute("aria-label",(todayRecorded?"今日已推进：":"记录今天推进：")+item.text);
      }
    }
    completedSection.hidden=completedCount===0;
    if(completedCount){
      completedToggle.hidden=completedCount===1;
      completedList.hidden=completedCount>1&&!completedExpanded;
      completedToggle.setAttribute("aria-expanded",String(!completedList.hidden));
      completedToggle.setText("已完成 "+completedCount+" 项 "+(completedList.hidden?"⌄":"⌃"));
    }
  };
  const syncTodayProgressSummary=async()=>{
    const lines=await readDiaryDayLines(beijingDay());
    const actual=weekItems.flatMap(item=>{
      if(lines.has(weekDoneEntry(item.text)))return [{item,state:"已完成 ↶",completed:true}];
      if(item.type!=="一次"&&lines.has(progressEntry(item.text)))return [{item,state:"已推进 ↶",completed:false}];
      return [];
    });
    todayProgress.empty();
    if(!actual.length){todayProgress.hidden=true;return;}
    todayProgress.hidden=false;
    todayProgress.createEl("div",{cls:"wb-today-progress-title",text:"今日进展"});
    const list=todayProgress.createEl("div",{cls:"wb-today-progress-list"});
    actual.forEach(({item,state,completed})=>{
      const row=list.createEl("div",{cls:"wb-today-progress-row"});
      row.createEl("span",{cls:"wb-today-progress-text",text:item.text});
      // 今日进展只负责记录/撤销；真正结项在「本周重点」点任务标题展开。
      const undo=row.createEl("button",{cls:"wb-today-progress-state",text:state,attr:{
        type:"button","aria-label":"撤销"+(completed?"完成":"推进")+"："+item.text,
        title:"点击撤销"
      }});
      undo.type="button";
      undo.addEventListener("click",async()=>{
        undo.disabled=true;
        try{
          await undoWeeklyActivity(item,completed);
          await syncWeeklyActivity();
          await syncTodayProgressSummary();
        }catch(e){
          undo.disabled=false;
          new Notice("撤销失败，请检查同步后重试。");
        }
      });
    });
  };
  syncTodayCompletionChecks();
  syncWeeklyActivity();
  syncTodayProgressSummary();
  diarySave.addEventListener("click",async()=>{
    const entry=diaryInput.value;
    if(!entry.trim())return;
    diarySave.disabled=true;diaryStatus.setText("");
    try{
      const date=beijingDay();
      const {path}=await ensureDiaryFile(date,entry);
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
  // 月度层只保留一个方向。
  const monthKey=nowDate.slice(0,7);
  let goals={main:""},readable=false;
  if(monthGoalFile){
    try{
      const source=await app.vault.read(monthGoalFile);
      goals=parseMonthlyGoal(list(source,"月度目标"),monthKey);
      readable=true;
    }catch(e){}
  }
  if(thisRender!==renderSerial||!rhythmActive())return;
  const goalArea=plansArea.createEl("section",{cls:"wb-life-plan-month wb-month-goals"});
  plansArea.insertBefore(goalArea,weekFocus);

  const monthHead=goalArea.createEl("div",{cls:"wb-month-inline-head"});
  const monthLabel=monthHead.createEl("div",{cls:"wb-life-subheading",attr:{"aria-label":Number(cn.month)+"月"}});
  monthLabel.createEl("span",{cls:"wb-month-label-number",text:String(Number(cn.month))});
  monthLabel.createEl("span",{cls:"wb-month-label-unit",text:"月"});
  const monthBoardLink=monthHead.createEl("a",{cls:"wb-month-board-link",text:"月度看板 ↗",attr:{
    href:"#","aria-label":"打开"+Number(cn.month)+"月月度看板"}});
  monthBoardLink.addEventListener("click",e=>{
    e.preventDefault();e.stopPropagation();
    app.workspace.openLinkText("Profile/月度生活看板.md","",false);
  });
  const monthPreview=goalArea.createEl("div",{cls:"wb-month-preview"});
  monthPreview.createEl("div",{cls:goals.main?"wb-month-main":"wb-growth-empty",
    text:goals.main|| (readable?"这个月还没有设定方向，可以留白。":"月度方向数据暂时无法读取。")});

  if(readable){
    goalArea.classList.add("wb-month-goals-clickable");
    const editTrigger=goalArea.createEl("button",{cls:"wb-month-sticker-trigger",attr:{
      "aria-label":"编辑"+Number(cn.month)+"月方向","aria-expanded":"false"}});
    editTrigger.type="button";
    const editForm=goalArea.createEl("div",{cls:"wb-month-inline-edit"});
    editForm.hidden=true;
    editForm.createEl("div",{cls:"wb-month-inline-title",text:"编辑本月方向"});
    const mainLabel=editForm.createEl("label",{cls:"wb-month-inline-field"});
    mainLabel.createEl("span",{text:"本月方向"});
    const mainInput=mainLabel.createEl("input",{cls:"wb-month-goal-input",attr:{
      type:"text",maxlength:"100",placeholder:"这个月主要往哪里走","aria-label":"本月方向"}});
    mainInput.value=goals.main;
    const error=editForm.createEl("div",{cls:"wb-month-edit-error",attr:{"aria-live":"polite"}});
    const actions=editForm.createEl("div",{cls:"wb-month-inline-actions"});
    const cancel=actions.createEl("button",{cls:"wb-month-cancel",text:"取消"});
    const save=actions.createEl("button",{cls:"wb-month-save",text:"保存"});
    cancel.type="button";save.type="button";
    const clean=value=>value.trim().replace(/[|\r\n]+/g,"；").slice(0,100);
    const closeEditor=()=>{
      editForm.hidden=true;monthPreview.hidden=false;editTrigger.hidden=false;
      editTrigger.setAttribute("aria-expanded","false");
    };
    const resetDraft=()=>{mainInput.value=goals.main;error.setText("");};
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
      const value=clean(mainInput.value);
      if(!value){error.setText("请先填写本月方向。");mainInput.focus();return;}
      save.disabled=true;cancel.disabled=true;
      try{
        const raw=await app.vault.read(monthGoalFile);
        const current=parseMonthlyGoal(list(raw,"月度目标"),monthKey);
        if(current.main!==goals.main)throw Error("计划已由其他设备修改，请刷新首页后重新编辑。");
        const next=rewriteMonthGoals(raw,monthKey,value);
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
  const mealHead=mealArea.createEl("div",{cls:"wb-meta-head"});
  mealHead.createEl("span",{cls:"wb-meta-title",text:kind+"灵感"});
  const dish=mealArea.createEl("div",{cls:"wb-meta-value"});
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
    mealArea.classList.add("is-empty");
    dish.setText("暂无建议");
  }else{
    const swap=mealHead.createEl("button",{cls:"wb-meta-action wb-meta-icon-action",text:"↻",
      attr:{type:"button","aria-label":"换一道"+kind+"灵感"}});
    let index=0;
    const choose=n=>{
      index=((n%currentChoices.length)+currentChoices.length)%currentChoices.length;
      dish.setText(currentChoices[index][0]);
    };
    choose(0);
    swap.addEventListener("click",()=>choose(index+1));
  }
  // 单一生活记录入口：日记留在今日主卡中，记录日常、感受与成长发现。
  diaryToggle.addEventListener("click",()=>{
    const open=diaryEditor.hidden;
    diaryEditor.hidden=!open;
    diaryToggle.setAttribute("aria-expanded",String(open));
  });
  diaryEditor.addEventListener("keydown",e=>{
    if(e.key==="Escape"){
      diaryEditor.hidden=true;
      diaryToggle.setAttribute("aria-expanded","false");
      diaryToggle.focus();
    }
  });

}
// 每分钟轻量检查北京时间日期；跨日重新渲染，重置「今日已推」按钮状态。
dv.component.registerInterval(setInterval(()=>{
  if(!rhythmActive()||!lastRenderedDate)return;
  const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{
    timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"
  }).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  if([parts.year,parts.month,parts.day].join("-")!==lastRenderedDate)void render();
},60000));
void render().catch(e=>{
  if(rhythmActive()){
    root.empty();
    label(root,"今日概览暂时无法显示，请重新打开首页。");
  }
  console.warn("Home 生活节奏渲染失败",e);
});
```

> [!feed] 简讯
> **China opposes US FCC ban on Chinese telecoms' direct access to US phone numbers**
> 中国反对美方限制中国电信企业使用美国电话号码
>
> 据路透社报道，中国商务部表示反对美国联邦通信委员会（FCC）限制中国移动、中国电信和中国联通等企业直接获得美国电话号码的决定。FCC是美国负责监管广播和通信的机构；这项决定针对相关企业在美国的号码接入资格，不等于所有中美电话立刻被切断。美方以国家安全等理由推动限制，中方要求撤回，并称必要时会采取反制措施。影响:(推论)通信领域的市场准入摩擦可能继续加大，两国企业提供跨境通信服务时面临更多规则不确定性。
>
> 原文：[查看原文](https://www.reuters.com/world/china-opposes-us-fcc-ban-chinese-telecoms-direct-access-us-phone-numbers-2026-11-22/)
>
> ---
> **Nio Firefly debuts Haven special edition in Oslo, plans spring 2027 launch in Europe**
> 蔚来萤火虫在奥斯陆展示Haven特别版
>
> 据CnEVPost报道，蔚来旗下小型纯电品牌萤火虫在挪威奥斯陆展示Haven特别版，并计划于2027年春季在欧洲推出。特别版主要在外观配色、内饰面料和细节上做区别，而不是宣布一种全新的电池技术；相关车型此前已经在中国亮相。报道还提到，萤火虫10月交付量达到7,738辆。影响:(推论)中国电动车品牌进入欧洲时，正尝试通过小型车和针对当地审美的特别版扩大知名度，但发布计划不等于实际销量已经兑现。
>
> 原文：[查看原文](https://cnevpost.com/2026/11/22/nio-firefly-debuts-haven-edition-oslo-spring-2027-launch-europe/)
>
> ---
> **COP31 climate talks collapse as EU and others reject deal**
> COP31全球气候谈判未能达成总协议
>
> 据路透社报道，在土耳其举行的COP31联合国气候大会结束时，各国没能通过一份共同的最终政治协议。COP是各国每年商议减排与气候合作的会议；争议集中在是否明确减少使用煤、油、气等化石燃料，以及发达国家该怎样帮助较贫困国家应对气候变化。欧盟等方面认为拟议文本力度不足，联合国秘书长对此表示失望。影响:(推论)各国单独承诺仍可能继续推进，但缺少共同文件会让后续国际协调和责任划分更加困难。
>
> 原文：[查看原文](https://www.reuters.com/sustainability/cop/cop31-climate-talks-close-final-deal-says-summit-president-2026-11-21/)
>
> ---
> **Dollar edges off 19-month high after market rout; yen softens**
> 美元从19个月高位回落，市场重新估算美国加息幅度
>
> 据路透社报道，周一亚洲早盘美元从约19个月来的高位略有回落，因为前一周金融市场下跌后，投资者重新判断美联储12月可能加息多少。美联储是美国的中央银行，加息是提高基准借钱成本，通常会吸引资金持有美元；市场目前仍偏向预期小幅加息，但更大幅加息的押注减少。影响:(推论)利率预期改变会影响美元汇率，也会传导到跨国借贷和国际资本流动；这些仍是市场预期，不代表美联储已经宣布决定。
>
> 原文：[查看原文](https://www.reuters.com/world/middle-east/dollar-edges-off-19-month-high-after-market-rout-yen-softens-2026-11-22/)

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
  head.createEl("span", { cls: "wb-reunion-tag", text: "随机重逢" });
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

> [!draw] 今日抽卡
> #### 当审美变了，哪些选择最值得先留退路？
> [[Notes/个人/日常/家里怎么排-买大件先比较更换成本|家里怎么排：买大件先比较更换成本]]
> 1. 为什么家具和衣服不能只比买入价格，还要比搬运、处置和再次购买的费用？
> 2. 笔记把家居分成不同更换成本的层次；哪一层更适合用来尝试新的色彩与风格？
> 3. 「中性色更耐用」为什么只是可选方法，而不是强制的装修规则？

> [!seed] 今日延伸
> #### 等一等也可能是有价值的选择
> [事实，已联网核查] [[Concepts/可逆性|可逆性]] 引入经济学的「实物期权」：当投资难以撤回、未来又不确定时，暂缓决定可能保留等待更多信息的价值；但机会成本、竞争与时间限制也可能让等待变得不划算。
>
> [推论] 把它迁移到家具或职业选择时，除了问「做错了能不能撤销」，还应问「等一个月能获得什么新信息，会失去什么机会」；这是帮助比较的类比，不能直接套用企业投资公式。
>
> 参考研究：[Dixit 与 Pindyck 的实物期权框架](https://www.nber.org/system/files/working_papers/w6373/w6373.pdf)

> [!read] 今日一读 · 核查
> #### 人的认知能力真的在二十多岁一起走下坡吗？
> [[Notes/思考/认知/缺的是建构不是批判-长出自己框架的四个动作与踩坑型学习的分类用法|缺的是建构不是批判]]来自与AI的讨论，起点是本人担心容易接受外部框架、想练习自己提出判断。原笔记为了把「聪明」拆开，顺手写下「流体智力峰值在二十多岁后下降」，但这句话原来并未核查。
>
> > [!note] 旧文与新的证据
> > 旧文把流体智力、晶体智力、工作记忆和加工速度并列，却把流体智力的年龄轨迹说得像一条统一曲线。Hartshorne 与 Germine 2015年在《Psychological Science》综合标准化测验与网络认知任务后发现，不同能力的最高表现时间差别很大：有些很早达到高峰，有些进入三十多岁才开始变化，还有些到四十岁之后才达到高峰。
>
> [事实，已联网核查] 研究支持「不同认知能力不能用同一个年龄节点概括」，却不意味着任何一种能力都不会随年龄变化；不同任务、样本与研究方法仍会影响估计。原文「二十多岁后统一下降」已经在宿主笔记中改成较准确的表述。
>
> [推论] 本人真正想解决的，是能否自己先形成判断，而不是给自己贴上「过了某个认知黄金年龄」的标签。这一问题更适合看先写答案、再比对证据时是否能发现可修正的差异，而不是套用一条平均年龄曲线。
>
> 参考研究：[Hartshorne 与 Germine（2015）原论文](https://pmc.ncbi.nlm.nih.gov/articles/PMC4441622/)
>
> **落点：** 别用「二十多岁后就开始退步」给学习能力下判决；把任务拆成具体能力，才知道该练哪一部分、如何检验进步。
