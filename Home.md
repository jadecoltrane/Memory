---
cssclasses: workbench
generated: 2026-11-24
painting-url: "https://commons.wikimedia.org/wiki/Special:FilePath/Gustav%20Klimt%2C%201907%2C%20Adele%20Bloch-Bauer%20I%2C%20Neue%20Galerie%20New%20York.jpg?width=1280"
painting-title: "古斯塔夫·克里姆特《阿黛尔·布洛赫-鲍尔夫人肖像 I》(1907年、新艺术运动)"
painting-intro: "金色几何纹样几乎吞没衣服、座椅和背景，只留下阿黛尔的脸、肩与交叠的双手。真实的人像像从一整片金色装饰中浮出来，既华丽又有一点不安定。"
painting-guide: "背景:克里姆特1903年开始构思，1907年完成。纽约新画廊资料指出，这是他为阿黛尔·布洛赫-鲍尔画的第一幅全身肖像；他在拉文纳看到圣维塔莱教堂的拜占庭马赛克后，把金、银和珠宝般的装饰带进画面。\n故事:1938年纳粹夺走布洛赫-鲍尔家族收藏，这幅画后来长期在维也纳展出。经过多年追索，奥地利仲裁在2005年决定归还继承人；2006年罗纳德·劳德购入，并由纽约新画廊永久展出。\n怎么看:先看脸和手——它们画得最像真实皮肤；再看周围，衣服、椅子和背景几乎融成同一片金色。三角形里的眼睛、披风上的“AB”字母和旋涡，让人物既像坐着又像被装饰托起来。\n画派:这幅画常被视为克里姆特“黄金风格”的代表，也属于维也纳新艺术运动的装饰性方向。传统肖像强调立体空间，这里却把空间压平，用金属光泽、重复图案和轮廓把人物变成画面的一部分。\n资料:Neue Galerie New York《The Woman in Gold》作品与来源说明；Wikimedia Commons《Portrait of Adele Bloch-Bauer I》作品页。"
---

```dataviewjs
// 信息条：只显示问候与日期，不再创建时钟。
const bar = dv.container.createEl("div", { cls: "wb-infobar" });
const left = bar.createEl("div", { cls: "wb-info-left" });
const greetEl = left.createEl("div", { cls: "wb-greet" });
const dateEl = left.createEl("div", { cls: "wb-date" });
const wd = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const tick = () => {
  const d = new Date(), h = d.getHours();
  greetEl.setText(h < 5 ? "夜深了，Jade" : h < 11 ? "早安，Jade" : h < 13 ? "午安，Jade" : h < 18 ? "下午好，Jade" : "晚上好，Jade");
  dateEl.setText(`${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · ${wd[d.getDay()]}`);
};
tick();
// 保留问候与日期自动更新。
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
  // 四张统计卡只显示数字；近期入口保留原生彩色 Emoji。
  number.setText(style==="wb-card"?String(num):icon);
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

addTab("", notes.length + works.length, "笔记", notesPanel);
addTab("", concepts.length, "概念", conceptsPanel);

// 双链不展开页内面板,直接跳转 Obsidian 原生图谱——图谱是独立可视化,塞进小面板意义不大
const linksCard = bar.createEl("div", { cls: "wb-card" });
linksCard.setAttribute("role", "button");linksCard.tabIndex = 0;
linksCard.createEl("span",{cls:"wb-num",text:String(edges)});
linksCard.createEl("span", { cls: "wb-lbl", text: "双链" });
linksCard.onclick = openGraph;
linksCard.addEventListener("keydown", e => {if (e.key === "Enter" || e.key === " ") {e.preventDefault();openGraph();}});

addTab("", editedToday.length, "今日编辑", recentPanel);
addTab("🌱", "", "最新笔记", latestPanel, recentLinks, "wb-recent-link");
addTab("👀", "", "最近浏览", viewedPanel, recentLinks, "wb-recent-link");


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
  const todayTitle=todayHead.createEl("div",{cls:"wb-today-title-group wb-date-pair"});
  todayTitle.createEl("span",{cls:"wb-today-date wb-date-number",text:String(Number(cn.day)),attr:{"aria-label":String(Number(cn.day))+"日"}});
  const todayTitleTrigger=todayTitle.createEl("button",{cls:"wb-life-subheading wb-today-plan-heading",text:"今日计划",attr:{
    type:"button","aria-label":"编辑今日计划","aria-expanded":"false"
  }});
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
  let todayEmpty=null;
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
  }else todayEmpty=todayPreview.createEl("div",{cls:"wb-today-plan-empty",text:"今天没有提前安排"});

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

  // 今日战果固定在编辑块之后：打开编辑时，编辑器始终位于战果上方。
  const todayProgress=todayPlan.createEl("section",{cls:"wb-today-progress"});
  todayProgress.hidden=true;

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
    todayTitleTrigger.setAttribute("aria-expanded","true");
    drawTodayDraft();
    todayEdit.querySelector("input")?.focus();
  };
  const closeTodayEditor=()=>{
    todayEdit.hidden=true;
    todayPreview.hidden=false;
    todayPreview.setAttribute("aria-expanded","false");
    todayTitleTrigger.setAttribute("aria-expanded","false");
  };
  todayTitleTrigger.addEventListener("click",()=>{
    if(todayEdit.hidden)openTodayEditor();
    else{
      resetTodayDraft();
      closeTodayEditor();
      todayTitleTrigger.focus();
    }
  });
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
  todayCancel.addEventListener("click",()=>{resetTodayDraft();closeTodayEditor();todayTitleTrigger.focus();});
  todayEdit.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();resetTodayDraft();closeTodayEditor();todayTitleTrigger.focus();}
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
    fitnessHead.createEl("span",{cls:"wb-meta-title",text:"🩰 训练建议"});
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
      const done=controls.createEl("button",{cls:"wb-week-progress wb-action-pill",text:ongoing?"推进 →":"完成 ✓",attr:{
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
      if(lines.has(weekDoneEntry(item.text)))return [{item,completed:true}];
      if(item.type!=="一次"&&lines.has(progressEntry(item.text)))return [{item,completed:false}];
      return [];
    });
    todayProgress.empty();
    if(!actual.length){
      todayProgress.hidden=true;
      if(todayEmpty)todayEmpty.hidden=false;
      return;
    }
    if(todayEmpty)todayEmpty.hidden=true;
    todayProgress.hidden=false;
    todayProgress.createEl("div",{cls:"wb-today-progress-title",text:"今日战果"});
    const list=todayProgress.createEl("div",{cls:"wb-today-progress-list"});
    actual.forEach(({item,completed})=>{
      const row=list.createEl("div",{cls:"wb-today-progress-row"});
      row.createEl("span",{cls:"wb-today-progress-check",text:"✓",attr:{"aria-hidden":"true"}});
      row.createEl("span",{cls:"wb-today-progress-text",text:item.text});
      // 今日战果只做结果回显和快速撤销；真正的周重点操作仍留在右侧「本周重点」。
      const undo=row.createEl("button",{cls:"wb-today-progress-state",text:"↶",attr:{
        type:"button","aria-label":"撤销"+(completed?"完成":"推进")+"："+item.text,
        title:"撤销"+(completed?"完成":"推进")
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
  const monthLabel=readable
    ?monthHead.createEl("button",{cls:"wb-life-subheading wb-month-label-trigger wb-date-pair",attr:{
      type:"button","aria-label":"编辑"+Number(cn.month)+"月方向","aria-expanded":"false"
    }})
    :monthHead.createEl("div",{cls:"wb-life-subheading wb-date-pair",attr:{"aria-label":Number(cn.month)+"月"}});
  monthLabel.createEl("span",{cls:"wb-month-label-number wb-date-number",text:String(Number(cn.month))});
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
      monthLabel.setAttribute("aria-expanded","false");
    };
    const resetDraft=()=>{mainInput.value=goals.main;error.setText("");};
    const openEditor=()=>{
      editForm.hidden=false;monthPreview.hidden=true;editTrigger.hidden=true;
      editTrigger.setAttribute("aria-expanded","true");
      monthLabel.setAttribute("aria-expanded","true");
      mainInput.focus();
    };
    const toggleEditor=()=>{
      if(editForm.hidden)openEditor();
      else{
        resetDraft();
        closeEditor();
        monthLabel.focus();
      }
    };
    editTrigger.addEventListener("click",openEditor);
    monthLabel.addEventListener("click",e=>{e.stopPropagation();toggleEditor();});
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
  const mealEmoji={早餐:"🥐",午餐:"🍚",晚餐:"🍲"}[kind]||"🍽️";
  mealHead.createEl("span",{cls:"wb-meta-title",text:mealEmoji+" "+kind+"灵感"});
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
> **Second China-built large cruise ship makes maiden commercial voyage**
> 中国第二艘国产大型邮轮开启商业首航
>
> 分类：商业
>
> 据CGTN报道（稿源注明新华社），中国第二艘国产大型邮轮“爱达·花城号”从广州开启首次商业航行，首航是6天5晚，停靠香港和越南顺化，搭载超过3800名乘客。大型邮轮可以理解成一座会移动的海上度假酒店，既要解决船舶航行，也要同时容纳大量住宿、餐饮和娱乐设施，因此建造和运营都很复杂。报道说这艘船长341米，最多可容纳5232名乘客。影响:(推论)这意味着国产大型邮轮从“造出来”继续走到实际载客运营阶段，也会增加广州母港和周边邮轮旅游的航线供给。
>
> 原文：[查看原文](https://news.cgtn.com/news/2026-11-23/Second-China-built-large-cruise-ship-makes-maiden-commercial-voyage-1Siz5Z2Z0nm/p.html)
>
> ---
> **BYD's mass-produced foldable steering wheel traces back to E-SEED GT concept 7 years ago**
> 比亚迪把七年前概念车的折叠方向盘做成量产配置
>
> 分类：汽车
>
> 据CnEVPost报道，比亚迪方程豹钛9顶配版把2019年E-SEED GT概念车上的可折叠方向盘做成了量产配置。它采用线控转向，也就是方向盘的动作通过电子信号传给转向系统，不再要求一根机械转向柱始终连接；车辆必须完全停稳并挂入P挡后，方向盘才允许折叠，行驶中不能操作。折起后能给驾驶位多腾出约25厘米腿部空间，比亚迪也把它称为未来更高等级自动驾驶的技术储备。影响:(推论)这让座舱在停车休息时更容易腾出空间，也说明线控转向正在把过去的概念设计变成量产功能；但“技术储备”不等于车辆现在已经可以合法无人驾驶。
>
> 原文：[查看原文](https://cnevpost.com/2026/11/23/byd-foldable-steering-wheel-traces-back-to-e-seed-gt-concept/)
>
> ---
> **US escalates sanctions on Iran, targets ‘shadow banking’ networks**
> 美国扩大对伊朗制裁，瞄准“影子银行”网络
>
> 分类：国际
>
> 据半岛电视台报道，美国财政部对二十多家伊朗兑换机构、空壳公司和相关人员追加制裁，称目标是切断伊朗在既有制裁下获取外汇和进行国际交易的“影子银行”网络。这里的“影子银行”不是普通居民存钱的银行，而是通过兑换机构、前台公司等绕开常规金融渠道转移资金的网络；制裁则意味着这些对象更难使用与美国金融体系有关的资产和交易渠道。报道同时把这轮措施放在美伊持续冲突与外交斡旋的背景下。影响:(推论)如果这些支付和换汇通道被进一步压缩，伊朗获得外汇和进行跨境结算会更困难，也可能让美伊谈判与地区紧张局势承受更大压力。
>
> 原文：[查看原文](https://www.aljazeera.com/news/2026/11/23/us-escalates-sanctions-on-iran-targets-shadow-banking-networks)
>
> ---
> **South Korea vows to stabilise stock market after KOSPI drops 5%**
> 韩国股市盘中跌5%，政府称必要时将出手稳定市场
>
> 分类：财经
>
> 据CNA报道，韩国KOSPI指数周一盘中一度下跌5%，收盘仍跌3.31%，创1月13日以来最低收盘位。KOSPI可以理解成韩国最主要的一篮子股票指数，三星电子、SK海力士等大型公司涨跌会明显影响它；这轮下跌与人工智能相关交易降温和全球科技股抛售有关。韩国政府表示，如果市场继续恶化，会立即动用稳定市场的资金，也就是用政策支持的资金缓和恐慌性下跌。影响:(推论)韩国股市高度受半导体和科技公司影响，若这类波动持续，可能进一步放大企业融资、投资者信心和韩国整体金融市场的震荡。
>
> 原文：[查看原文](https://www.channelnewsasia.com/business/south-korea-vows-stabilise-stock-market-kospi-drops-6573771)
```dataviewjs
// 随机重逢:选中的笔记存 localStorage,重开页面保持不变,只有点↻才换一篇(存的那篇被删/改名则退回随机一篇)
// 新闻和探索的独立渲染控制器；仅当前 Home 视图，不依赖统计或随机笔记数据。
const editorialRoot=()=>dv.container.closest(".workbench")||
  dv.container.closest(".workspace-leaf")||dv.container;
const editorialSelector='.callout[data-callout="feed"],.callout[data-callout="draw"],.callout[data-callout="seed"],.callout[data-callout="read"]';
let expectedFeedCount=4;
const feedSourceShape=raw=>{
  const block=raw.match(/^> \[!feed\][+-]? 简讯\s*\n((?:>[^\n]*(?:\n|$))*)/m)?.[1]||"";
  return (block.match(/^> \*\*[^\n]+\*\*\s*$/gm)||[]).length;
};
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
// NEWS：保留四条原始 Markdown，横向吸附分页；分类、来源从原数据读取。
const feedCategory=node=>{
  if(node.tagName!=="P")return "";
  return (/^(?:分类|category|tag|topic)\s*[:：]\s*([\u3400-\u9fff]{2})\s*$/i.exec((node.textContent||"").trim())||[])[1]||"";
};
// 只提取明确的句首报道归属；无法可靠分离时保留原文，不推测媒体名称。
const splitFeedAttribution=text=>{
  const match=/^((?:据|根据)[^，,。！？；：\n]{1,100}?(?:报道|消息|发布的消息|公布的消息|发布的公告)(?:（[^）\n]{1,120}）|\([^)\n]{1,120}\))?)[，,]\s*/u.exec(text);
  if(!match||!text.slice(match[0].length).trim())return {source:"",summary:text};
  return {source:match[1],summary:text.slice(match[0].length).trim()};
};

const feedReducedMotion=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
const feedTracks=new WeakSet();
const enhanceFeed=()=>{
  for(const feed of editorialRoot().querySelectorAll('.callout[data-callout="feed"]')){
    const title=feed.querySelector(":scope > .callout-title");
    const titleInner=title?.querySelector(".callout-title-inner");
    const content=feed.querySelector(":scope > .callout-content");
    if(!title||!titleInner||!content)continue;
    if(titleInner.textContent!=="NEWS")titleInner.textContent="NEWS";
    const oldTrack=content.querySelector(":scope > .wb-feed-track");
    const rawHeadings=[...content.children].some(node=>node.tagName==="P"&&node.firstElementChild?.tagName==="STRONG");
    if(oldTrack&&feedTracks.has(oldTrack)&&!rawHeadings)continue;
    // 旧版横轨也必须迁移，否则只更新 CSS 后会出现双卡 + 四个分页点。
    // 迁移原详情与原文链接（来源已分离时单独保留），不重新生成新闻。
    const oldItems=[...(oldTrack||content).querySelectorAll(":scope > .wb-feed-item")];
    let groups=[],nodes=[],initialIndex=0;
    if(!rawHeadings&&oldItems.length===expectedFeedCount&&oldItems.length>0){
      if(oldTrack){
        const edge=oldTrack.getBoundingClientRect().left+(parseFloat(getComputedStyle(oldTrack).paddingLeft)||0);
        initialIndex=oldItems.reduce((best,item,i)=>Math.abs(item.getBoundingClientRect().left-edge)<Math.abs(oldItems[best].getBoundingClientRect().left-edge)?i:best,0);
      }
      groups=oldItems.map(item=>{
        const body=item.querySelector(".wb-feed-detail-body")||item.querySelector(".wb-feed-detail-inner");
        const sourceRow=item.querySelector(".wb-feed-source");
        const sourceLinks=sourceRow&&!body?.contains(sourceRow)?[...sourceRow.querySelectorAll(":scope > p")]:[];
        return {headline:item.querySelector(".wb-feed-headline")?.textContent?.trim()||"",
          category:item.dataset.category||"",attribution:sourceRow?.querySelector(".wb-feed-attribution")?.textContent||"",
          body:[...(body?.children||[]),...sourceLinks]};
      });
    }else{
      for(const legacy of [...content.querySelectorAll(":scope > .wb-feed-native")]){
        const summary=legacy.querySelector(":scope > summary"),heading=summary?.querySelector(":scope > p");
        if(heading)content.insertBefore(heading,legacy);
        for(const node of [...legacy.children])if(node!==summary)content.insertBefore(node,legacy);
        legacy.remove();
      }
      nodes=[...content.children];
      for(const el of nodes){
        if(el.tagName==="P"&&el.firstElementChild?.tagName==="STRONG"){
          const copy=el.cloneNode(true);
          copy.querySelector("strong")?.remove();
          copy.querySelectorAll("br").forEach(node=>node.remove());
          const heading=(copy.textContent||"").replace(/\s+/g," ").trim();
          const attribution=/^(.*?)\s*[·•]\s*来源[:：]\s*(.+)$/u.exec(heading);
          groups.push({headline:attribution?attribution[1].trim():heading,category:"",attribution:attribution?.[2]||"",body:[]});
        }else if(groups.length&&el.tagName!=="HR")groups[groups.length-1].body.push(el);
      }
    }
    // 只提交完整分组；允许源文件经校验合法少于四条，不提前吞掉异步到达的末条。
    if(!expectedFeedCount||groups.length!==expectedFeedCount||groups.some(group=>!group.headline||
      !group.body.some(node=>node.tagName==="P"&&!feedCategory(node)&&!/^原文[:：]/.test((node.textContent||"").trim())&&(node.textContent||"").trim())||
      (!group.attribution&&!group.body.some(node=>node.tagName==="P"&&/^原文[:：]/.test((node.textContent||"").trim())&&node.querySelector("a[href]")))))continue;
    // 在离屏副本构造全部卡片后一次替换；中途异常不得破坏原始 Markdown 渲染。
    groups=groups.map(group=>({...group,body:group.body.map(node=>node.cloneNode(true))}));
    const counter=document.createElement("span");counter.className="wb-feed-counter";
    const current=counter.createEl("span",{cls:"wb-feed-counter-current",text:"1"});
    const total=counter.createEl("span",{cls:"wb-feed-counter-total",text:" / "+groups.length});
    const track=document.createElement("div");track.className="wb-feed-track";
    track.setAttribute("role","region");track.setAttribute("aria-label","新闻横向浏览");track.tabIndex=0;
    const pagination=document.createElement("div");pagination.className="wb-feed-pagination";
    pagination.setAttribute("role","group");pagination.setAttribute("aria-label","新闻分页");
    const items=[],dots=[];
    // CSS 正文容器查询直接控制卡宽；JS 读取实际吸附布局而不是另行判断设备/宽度。
    const sizer=feed.closest(".markdown-preview-sizer");
    const view=feed.ownerDocument.defaultView||window;
    const pageSize=()=>{
      if(items.length<2||!track.clientWidth)return 1;
      const second=items[1],style=view.getComputedStyle(second);
      const gap=parseFloat(view.getComputedStyle(track).columnGap)||0;
      const twoFit=items[0].offsetWidth+second.offsetWidth+gap<=track.clientWidth+2;
      return style.scrollSnapAlign==="none"&&twoFit?2:1;
    };
    let active=initialIndex,frame=0,lastWidth=0,lastSize=0;
    const setOpen=(item,open)=>{
      item.classList.toggle("is-open",open);
      item.querySelector(".wb-feed-head").setAttribute("aria-expanded",String(open));
      item.querySelector(".wb-feed-toggle").textContent=open?"收起":"展开";
      item.querySelector(".wb-feed-detail").setAttribute("aria-hidden",String(!open));
      item.querySelector(".wb-feed-detail-inner").toggleAttribute("inert",!open);
    };
    const offset=item=>item.getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft-(parseFloat(getComputedStyle(track).paddingLeft)||0);
    const updatePage=()=>{
      frame=0;
      if(!track.isConnected||!track.clientWidth)return;
      const size=pageSize();
      let nearest=0,best=Infinity;
      for(let i=0;i<items.length;i+=size){
        const distance=Math.abs(offset(items[i])-track.scrollLeft);
        if(distance<best){best=distance;nearest=i;}
      }
      active=nearest;
      current.textContent=String(Math.floor(active/size)+1);
      total.textContent=" / "+Math.ceil(items.length/size);
      dots.forEach((dot,i)=>{
        const visible=i%size===0;
        dot.hidden=false; // 可见性只由 CSS 容器查询控制
        dot.tabIndex=visible?0:-1;
        if(visible){
          dot.removeAttribute("aria-hidden");
          dot.setAttribute("aria-label",size===2?"第 "+(i/size+1)+" 页新闻":"第 "+(i+1)+" 条新闻");
        }else dot.setAttribute("aria-hidden","true");
        dot.classList.toggle("is-active",i===active);
        if(i===active)dot.setAttribute("aria-current","true");else dot.removeAttribute("aria-current");
      });
      // 同页两卡可以任选一张展开；仅离开当前页时收起旧详情。
      for(let i=0;i<items.length;i++)if((i<active||i>=active+size)&&items[i].classList.contains("is-open"))setOpen(items[i],false);
    };
    const go=(index,instant=false)=>{
      const size=pageSize(),start=Math.floor(Math.max(0,Math.min(items.length-1,index))/size)*size;
      const item=items[start];
      if(item)track.scrollTo({left:offset(item),behavior:instant||feedReducedMotion()?"auto":"smooth"});
    };
    groups.forEach((group,index)=>{
      const item=track.createEl("section",{cls:"wb-feed-item"});
      const head=item.createEl("button",{cls:"wb-feed-head",attr:{type:"button","aria-expanded":"false","aria-label":group.headline}});
      const meta=head.createEl("span",{cls:"wb-feed-card-meta"});
      const left=meta.createEl("span",{cls:"wb-feed-card-meta-left"});
      left.createEl("span",{cls:"wb-feed-card-index",text:String(index+1).padStart(2,"0"),attr:{"aria-hidden":"true"}});
      const category=group.category||group.body.map(feedCategory).find(Boolean)||"";
      item.dataset.category=category;
      if(category){
        left.createEl("span",{cls:"wb-feed-card-dot",text:"·",attr:{"aria-hidden":"true"}});
        left.createEl("span",{cls:"wb-feed-card-category",text:category});
      }
      meta.createEl("span",{cls:"wb-feed-toggle",text:"展开",attr:{"aria-hidden":"true"}});
      head.createEl("span",{cls:"wb-feed-headline",text:group.headline});
      const paragraph=group.body.find(node=>node.tagName==="P"&&!feedCategory(node)&&!/^原文[:：]/.test((node.textContent||"").trim())&&(node.textContent||"").trim());
      const raw=(paragraph?.textContent||"").replace(/\s+/g," ").trim();
      const {source,summary}=splitFeedAttribution(raw);
      head.createEl("span",{cls:"wb-feed-preview",text:summary,attr:{"aria-hidden":"true"}});
      const detail=item.createEl("div",{cls:"wb-feed-detail",attr:{"aria-hidden":"true"}});
      const inner=detail.createEl("div",{cls:"wb-feed-detail-inner",attr:{inert:""}});
      const body=inner.createEl("div",{cls:"wb-feed-detail-body"});
      const sourceRow=inner.createEl("div",{cls:"wb-feed-source"});
      // 仅在纯文本段落中移出明确归属；复杂 Markdown 原样保留，避免破坏链接或强调。
      if(group.attribution){
        sourceRow.createEl("span",{cls:"wb-feed-attribution",text:group.attribution});
      }else if(source&&paragraph&&paragraph.childNodes.length===1&&paragraph.firstChild.nodeType===3){
        paragraph.textContent=summary;
        sourceRow.createEl("span",{cls:"wb-feed-attribution",text:source});
      }
      for(const node of group.body){
        if(feedCategory(node)){node.remove();continue;}
        if(node.tagName==="P"&&/^原文[:：]/.test((node.textContent||"").trim())){
          node.classList.add("wb-feed-source-link");sourceRow.appendChild(node);
        }else body.appendChild(node);
      }
      const toggle=()=>{
        const willOpen=!item.classList.contains("is-open");
        for(const other of items)setOpen(other,false);
        setOpen(item,willOpen);
        if(willOpen&&(index<active||index>=active+pageSize()))go(index);
      };
      head.addEventListener("click",event=>{event.stopPropagation();toggle();});
      // 卡片空白和详情正文也可点击；保留原文链接、文本选择及按钮的原生行为。
      item.addEventListener("click",event=>{
        if(event.target.closest?.("a,button,input,textarea,select")||String(window.getSelection?.()||""))return;
        toggle();
      });
      items.push(item);
      setOpen(item,false);
      const dot=pagination.createEl("button",{cls:"wb-feed-page-dot"+(index===0?" is-active":""),attr:{type:"button","aria-label":"第 "+(index+1)+" 条新闻"}});
      if(index===0)dot.setAttribute("aria-current","true");
      dot.addEventListener("click",()=>go(index));dots.push(dot);
    });
    // 仅手机末尾补足可滚动空间；桌面两卡一页无需占位。
    track.createEl("span",{cls:"wb-feed-end-spacer",attr:{"aria-hidden":"true"}});
    content.replaceChildren(track,pagination);
    title.querySelector(":scope > .wb-feed-counter")?.remove();
    title.appendChild(counter);
    feed.classList.remove("wb-feed-native-mode","wb-feed-two-up");
    feed.classList.add("wb-feed-frontpage-mode","wb-feed-carousel-mode");
    feedTracks.add(track);
    const syncLayout=()=>{
      if(!track.isConnected)return;
      const width=track.clientWidth,size=pageSize();
      if(!width)return;
      if(width!==lastWidth||size!==lastSize){
        lastWidth=width;lastSize=size;
        active=Math.floor(active/size)*size;
        go(active,true);
        updatePage();
      }
    };
    track.addEventListener("scroll",()=>{if(!frame)frame=requestAnimationFrame(updatePage);},{passive:true});
    track.addEventListener("keydown",event=>{
      if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();go(active+(event.key==="ArrowRight"?pageSize():-pageSize()));}
      else if(event.key==="Home"||event.key==="End"){event.preventDefault();go(event.key==="Home"?0:items.length-1);}
    });
    // 监听器仅绑定本卡轨道/节点，无全局滚动监听；节点移除后不继续工作。
    if(typeof ResizeObserver==="function"){
      const resize=new ResizeObserver(()=>{
        if(!track.isConnected){resize.disconnect();return;}
        syncLayout();
      });
      resize.observe(track);
      if(sizer)resize.observe(sizer);
      dv.component?.register?.(()=>{resize.disconnect();if(frame)cancelAnimationFrame(frame);});
    }else{
      window.addEventListener("resize",syncLayout);
      dv.component?.register?.(()=>window.removeEventListener("resize",syncLayout));
    }
    syncLayout();
    // 初次渲染或 CSS 同步稍晚时，在下一帧重新读取实际布局；无需轮询。
    const initialFrame=view.requestAnimationFrame(syncLayout);
    dv.component?.register?.(()=>view.cancelAnimationFrame(initialFrame));
  }
};
// 今日抽卡：明确清除旧版可见文字，按钮内部始终只留与长文相同形状的箭头。
const normalizeDrawButton=button=>{
  if(!button.matches(".wb-draw-answer-toggle"))return;
  const icon=button.querySelector(":scope > .wb-draw-chevron");
  if(!icon||button.childNodes.length!==1){
    button.replaceChildren();
    button.createEl("span",{cls:"wb-draw-chevron",attr:{"aria-hidden":"true"}});
  }
  const open=button.getAttribute("aria-expanded")==="true";
  const label=open?"收起答案":"查看答案";
  button.setAttribute("aria-label",label);
  button.setAttribute("title",label);
  // 旧渲染节点原有监听器可能仍会调用 setText；点击结束时立即恢复纯图标。
  if(button.dataset.wbDrawIconReady!=="true"){
    button.dataset.wbDrawIconReady="true";
    button.addEventListener("click",()=>normalizeDrawButton(button));
  }
};
// 今日抽卡只展开与首页第一题对应的参考答案；不从其他问题或标题猜答案。
const drawBindings=new WeakMap();
const enhanceDraw=(card,title,content)=>{
  const existing=title.querySelector(".wb-draw-answer-toggle");
  const existingPanel=content.querySelector(":scope > .wb-draw-answer-panel");
  const ol=content.querySelector(":scope > ol");
  let question=ol?.firstElementChild;
  if(!question)return;
  const source=Array.from(content.children).find(x=>x.tagName==="P"&&x.querySelector("a.internal-link[href],a[data-href]"));
  const link=source?.querySelector("a[href],a[data-href]");
  let row=content.querySelector(".wb-draw-sources");
  if(link&&!row){
    row=content.createEl("div",{cls:"wb-seed-sources wb-draw-sources"});
    row.createEl("span",{text:"来源 · "});row.appendChild(link.cloneNode(true));
    source.classList.add("wb-draw-original-source");
  }
  if(ol)Array.from(ol.children).slice(1).forEach(x=>{x.hidden=true;});
  const binding=existing&&drawBindings.get(existing);
  if(existingPanel&&binding?.panel===existingPanel&&binding.question===question){
    normalizeDrawButton(existing);
    card.classList.add("wb-explore-entry","wb-explore-draw");
    return;
  }
  // 标题或正文单独重建时，取回旧答案、替换旧问题监听节点，确保新旧控制器不双重响应。
  const wasOpen=Boolean(existingPanel&&card.classList.contains("wb-draw-answer-open"));
  const restoredAnswer=existingPanel?.querySelector(".wb-draw-answer-body > p");
  if(restoredAnswer)content.insertBefore(restoredAnswer,existingPanel);
  existingPanel?.remove();
  existing?.remove();
  card.classList.remove("wb-draw-answer-open");
  if(question.classList.contains("wb-draw-question-toggle")){
    const cleanQuestion=question.cloneNode(true);
    question.replaceWith(cleanQuestion);
    question=cleanQuestion;
  }
  const answer=Array.from(content.children).find(x=>x.tagName==="P"&&/^参考答案[:：]\s*\S/.test((x.textContent||"").trim()));
  if(!answer)return;
  card.classList.add("wb-explore-entry","wb-explore-draw");
  const button=title.createEl("button",{cls:"wb-action-pill wb-draw-answer-toggle",attr:{
    type:"button","aria-expanded":"false","aria-label":"查看答案",title:"查看答案"
  }});
  const panel=document.createElement("div");panel.className="wb-draw-answer-panel";panel.setAttribute("aria-hidden","true");
  const inner=panel.createEl("div",{cls:"wb-draw-answer-inner",attr:{inert:""}});
  const body=inner.createEl("div",{cls:"wb-draw-answer-body"});
  // 答案只移动渲染后的节点，原始 Markdown 保留；来源行始终放在答案后。
  body.appendChild(answer);
  if(row)content.insertBefore(panel,row);else ol.after(panel);
  const setOpen=open=>{
    card.classList.toggle("wb-draw-answer-open",open);
    button.setAttribute("aria-expanded",String(open));
    normalizeDrawButton(button);
    question.setAttribute("aria-expanded",String(open));
    panel.setAttribute("aria-hidden",String(!open));
    inner.toggleAttribute("inert",!open);
  };
  const toggle=event=>{event.preventDefault();event.stopPropagation();setOpen(!card.classList.contains("wb-draw-answer-open"));};
  button.addEventListener("click",toggle);
  question.setAttribute("role","button");question.tabIndex=0;
  question.classList.add("wb-draw-question-toggle");
  question.addEventListener("click",event=>{if(!event.target.closest("a[href]"))toggle(event);});
  question.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" ")toggle(event);});
  drawBindings.set(button,{panel,question});
  setOpen(wasOpen);
};
// 今日探索仍沿用自身原生 details；按真实 DOM 重新同步，避免迟到的正文漏掉。
const readingSync=new WeakMap();
const enhanceExplore=()=>{
  for(const kind of ["draw","seed","read"]){
    for(const card of editorialRoot().querySelectorAll('.callout[data-callout="'+kind+'"]')){
      const title=card.querySelector(":scope > .callout-title"),content=card.querySelector(":scope > .callout-content");
      if(!title||!content)continue;
      try{
      if(kind==="read"){
        const label=title.querySelector(".callout-title-inner");
        if(label){
          const visible="📖 今日一读";
          if(label.textContent!==visible)label.textContent=visible;
          label.setAttribute("aria-label",visible);
          label.classList.add("wb-read-label-ready");
        }
      }
      if(kind==="draw"){
        enhanceDraw(card,title,content);
        continue;
      }
      // 每次正文到达都去掉可见核查标签；不依赖旧 wb-icons-ready 标记。
      for(const badge of card.querySelectorAll(".wb-claim-status"))badge.remove();
      for(const meta of card.querySelectorAll(".wb-claim-meta")){
        if(!meta.textContent.trim()&&!meta.querySelector("a"))meta.remove();
      }
      for(const p of content.querySelectorAll("p")){
        const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
        let node;
        while((node=walker.nextNode())&&!(node.textContent||"").trim()){}
        if(!node)continue;
        const m=/^\s*\[(?:事实(?:[，,]\s*已联网核查)?|推论)\]\s*/.exec(node.textContent||"");
        if(m)node.textContent=(node.textContent||"").slice(m[0].length);
      }
      if(!content.querySelector(":scope > h4")||!content.querySelector(":scope > p"))continue;
      if((kind==="seed"||kind==="read")&&!content.querySelector(".wb-seed-sources")){
        const links=[...content.querySelectorAll("a[href]")].slice(0,2);
        if(links.length){
          const sources=content.createEl("div",{cls:"wb-seed-sources"+(kind==="read"?" wb-read-sources":"")});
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
      const previous=title.querySelector(".wb-explore-native");
      const existingSync=previous&&readingSync.get(previous);
      if(existingSync?.content===content){existingSync.sync();continue;}
      const wasOpen=Boolean(previous?.open);
      previous?.remove();
      // 桌面不设置 hidden，按容器宽度用 CSS 控制；手机沿用逐段显隐。
      for(const node of Array.from(content.children))node.hidden=false;
      card.classList.remove("wb-explore-expanded");
      const det=title.createEl("details",{cls:"wb-explore-native"});
      det.open=wasOpen;
      const summary=det.createEl("summary",{cls:"wb-action-pill"});
      summary.setAttribute("aria-label","阅读全文");
      summary.setAttribute("title","阅读全文");
      // 阻止 Obsidian 标题行自身的点击处理影响原生 details 开关。
      det.addEventListener("click",event=>event.stopPropagation());
      const sync=()=>{
        const children=Array.from(content.children),first=children.find(x=>x.tagName==="P");
        const open=det.open,currentMobile=editorialMobile();
        card.classList.toggle("wb-explore-expanded",open);
        for(const x of children){
          const sources=x.classList.contains("wb-seed-sources");
          x.hidden=currentMobile&&(sources?(open||kind==="read"):(!open&&!(x.tagName==="H4"||x===first)));
        }
        summary.setAttribute("aria-label",open?"收起正文":"阅读全文");
        summary.setAttribute("title",open?"收起正文":"阅读全文");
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
      card.classList.add("wb-explore-entry","wb-explore-"+kind,"wb-icons-ready");
      readingSync.set(det,{content,sync});
      sync();
      }catch(e){console.warn("Home "+kind+" native details enhancement failed",e);}
    }
  }
};
// 手机可能在首次成功后因切换视图/滚动而重新创建 Callout。只观察当前 Home 视图内
// 有关四个模块的结构变化，合并到下一帧；处理自身 DOM 变更时暂停观察，避免自激循环。
let editorialDisposed=false,editorialHost=null,editorialObserver=null,editorialFrame=0;
const editorialOwner=Symbol.for("jade.home.editorial.controller");
// 探索区平衡 Masonry：四个模块可以完整比较所有两列分配，避免贪心把长文堆到同侧。
// 随机重逢固定左上；各列内部保持源顺序，不移动、复制宿主节点。
const packExplorationMasonry=(heights,gap)=>{
  if(!heights.length)return {items:[],height:0};
  const place=assignment=>{
    const bottoms=[0,0],counts=[0,0];
    const items=heights.map((height,index)=>{
      const column=assignment[index];
      const top=bottoms[column];
      bottoms[column]=top+height+gap;
      counts[column]++;
      return {column,top,height};
    });
    const ends=bottoms.map((bottom,column)=>counts[column]?bottom-gap:0);
    return {items,height:Math.max(...ends),imbalance:Math.abs(ends[0]-ends[1])};
  };
  // 先保留原来的逐项短列方案；如果已最优，不改变位置。
  const bottoms=[0,0];
  const greedy=heights.map(height=>{
    const column=bottoms[0]<=bottoms[1]?0:1;
    bottoms[column]+=height+gap;
    return column;
  });
  let best=place(greedy),bestChanges=0;
  // 只有四项，共七种有效分配；全量比较不是随机瀑布流或固定 2×2。
  for(let mask=1;mask<(1<<(heights.length-1));mask++){
    const assignment=heights.map((_,i)=>i===0?0:(mask>>(i-1))&1);
    const candidate=place(assignment);
    const changes=assignment.filter((column,i)=>column!==greedy[i]).length;
    if(candidate.height<best.height-0.5||
      (Math.abs(candidate.height-best.height)<=0.5&&
        (candidate.imbalance<best.imbalance-0.5||
          (Math.abs(candidate.imbalance-best.imbalance)<=0.5&&changes<bestChanges)))){
      best=candidate;bestChanges=changes;
    }
  }
  return {items:best.items,height:best.height};
};
let explorationColumns=null,explorationResize=null,explorationFrame=0;
const masonryProperty=(node,name,value)=>{
  if(node.style.getPropertyValue(name)!==value)node.style.setProperty(name,value);
};
const clearExplorationMasonry=()=>{
  if(!explorationColumns)return;
  const [sizer,origin,...items]=explorationColumns;
  sizer.classList.remove("wb-explore-masonry");
  sizer.style.removeProperty("--wb-masonry-column-width");
  origin.classList.remove("wb-masonry-origin");
  origin.style.removeProperty("--wb-masonry-reserve");
  for(const node of items){
    node.classList.remove("wb-masonry-item");
    node.style.removeProperty("--wb-masonry-x");
    node.style.removeProperty("--wb-masonry-y");
    node.style.removeProperty("--wb-explore-column-offset");
  }
};
const resetExplorationColumns=()=>{
  if(explorationFrame)window.cancelAnimationFrame(explorationFrame);
  explorationFrame=0;
  explorationResize?.disconnect();explorationResize=null;
  clearExplorationMasonry();
  explorationColumns=null;
};
const measureExplorationColumns=()=>{
  explorationFrame=0;
  if(editorialDisposed||!explorationColumns)return;
  const [sizer,origin,draw,seed,read]=explorationColumns;
  if(!explorationColumns.every(node=>node.isConnected)||editorialMobile()||sizer.clientWidth<768||!sizer.getClientRects().length){
    clearExplorationMasonry();return;
  }
  const reunion=origin.querySelector(".wb-explore .wb-reunion");
  if(!reunion){clearExplorationMasonry();return;}
  const columns=[draw,seed,read];
  // 同一帧完成尺寸准备、测量和定位；失败就回退到正常流，不留下悬空内容。
  try{
    origin.classList.add("wb-masonry-origin");
    columns.forEach(node=>node.classList.add("wb-masonry-item"));
    sizer.classList.add("wb-explore-masonry");
    const reunionRect=reunion.getBoundingClientRect();
    const originRect=origin.getBoundingClientRect(),sizerRect=sizer.getBoundingClientRect();
    const width=reunionRect.width;
    const gap=32,rowGap=28;
    if(width<=0||reunionRect.height<=0||width*2+gap>originRect.width+2){
      clearExplorationMasonry();return;
    }
    masonryProperty(sizer,"--wb-masonry-column-width",width+"px");
    // 宽度固定后再读自然高度；此时位置不影响换行或内容高度。
    const heights=[reunionRect.height,...columns.map(node=>node.getBoundingClientRect().height)];
    if(heights.some(height=>!Number.isFinite(height)||height<=0)){clearExplorationMasonry();return;}
    const packed=packExplorationMasonry(heights,rowGap);
    const left=reunionRect.left-sizerRect.left-sizer.clientLeft+sizer.scrollLeft;
    const top=reunionRect.top-sizerRect.top-sizer.clientTop+sizer.scrollTop;
    columns.forEach((node,i)=>{
      const item=packed.items[i+1];
      masonryProperty(node,"--wb-masonry-x",(left+item.column*(width+gap))+"px");
      masonryProperty(node,"--wb-masonry-y",(top+item.top)+"px");
    });
    // 正常流仅由首个宿主保留整块真实高度，后续页面内容不重叠。
    masonryProperty(origin,"--wb-masonry-reserve",Math.ceil(reunionRect.top-originRect.top+packed.height)+"px");
  }catch(error){clearExplorationMasonry();console.warn("Home masonry placement failed",error);}
};
const queueExplorationMeasure=()=>{
  if(!editorialDisposed&&!explorationFrame)explorationFrame=window.requestAnimationFrame(measureExplorationColumns);
};
const syncExplorationColumns=()=>{
  if(editorialMobile()||typeof ResizeObserver!=="function"){resetExplorationColumns();return;}
  const reunion=editorialRoot().querySelector(".wb-explore");
  const sizer=reunion?.closest(".markdown-preview-sizer");
  if(!sizer){resetExplorationColumns();return;}
  const roots=["draw","seed","read"].map(kind=>sizer.querySelector('.callout[data-callout="'+kind+'"]'));
  const direct=node=>[...sizer.children].find(child=>node&&child!==node&&child.contains(node));
  const blocks=[reunion,...roots].map(direct);
  if(blocks.some(node=>!node)||new Set(blocks).size!==4){resetExplorationColumns();return;}
  const positions=blocks.map(node=>Array.prototype.indexOf.call(sizer.children,node));
  // 只接受连续的四个宿主；中间若混有其他内容，保持安全的原始布局。
  if(positions.some((position,i)=>i>0&&position!==positions[0]+i)){resetExplorationColumns();return;}
  const next=[sizer,...blocks];
  if(!explorationColumns||next.some((node,i)=>node!==explorationColumns[i])){
    resetExplorationColumns();
    explorationColumns=next;
    explorationResize=new ResizeObserver(queueExplorationMeasure);
    // 观察每项自然高度、正文宽度及前置模块的高度；不用轮询或固定共同行高。
    const watched=[sizer,reunion,...blocks.slice(1),...Array.from(sizer.children).slice(0,positions[0])];
    [...new Set(watched)].forEach(node=>explorationResize.observe(node));
  }
  queueExplorationMeasure();
};

const isEditorialMutation=record=>{
  const target=record.target.nodeType===1?record.target:record.target.parentElement;
  // 分页数字、折叠控件和生成的内容的正常交互不触发重新初始化。
  if(target?.closest(".wb-feed-track,.wb-feed-pagination,.wb-feed-counter,.wb-explore-native,.wb-draw-answer-toggle,.wb-seed-sources,.wb-draw-answer-panel"))return false;
  if(target?.closest(editorialSelector))return true;
  return [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1&&
    (node.matches(editorialSelector+",.wb-explore")||node.querySelector(editorialSelector+",.wb-explore")));
};
const handleExploreTitleClick=event=>{
  const card=event.target?.closest?.(editorialSelector);
  if(!card||!editorialHost?.contains(card))return;
  const kind=card.getAttribute("data-callout");
  if(kind==="feed"){
    if(!card.querySelector(".wb-feed-track"))mountEditorialOnce();
    return;
  }
  if(kind==="draw"){
    if(!card.querySelector(".wb-draw-answer-toggle"))mountEditorialOnce();
    return;
  }
  const title=event.target.closest(".callout-title");
  if(!title||event.target.closest(".wb-explore-native"))return;
  if(!editorialMobile()&&(card.closest(".markdown-preview-sizer")?.clientWidth||0)<768)return;
  let details=title.querySelector(".wb-explore-native");
  if(!details){mountEditorialOnce();details=title.querySelector(".wb-explore-native");}
  if(!details)return;
  event.preventDefault();
  event.stopPropagation();
  details.open=!details.open;
  details.dispatchEvent(new Event("toggle"));
};
const queueEditorial=()=>{
  if(editorialDisposed||editorialFrame)return;
  editorialFrame=window.requestAnimationFrame(()=>{editorialFrame=0;mountEditorialOnce();});
};
const detachEditorialHost=()=>{
  resetExplorationColumns();
  editorialObserver?.disconnect();editorialObserver=null;
  if(editorialHost){
    editorialHost.removeEventListener("click",handleExploreTitleClick);
    if(editorialHost[editorialOwner]===disposeEditorial)delete editorialHost[editorialOwner];
  }
  editorialHost=null;
};
const disposeEditorial=()=>{
  if(editorialDisposed)return;
  editorialDisposed=true;
  if(editorialFrame)window.cancelAnimationFrame(editorialFrame);
  editorialFrame=0;
  editorialTimers.forEach(timer=>window.clearTimeout(timer));
  detachEditorialHost();
};
const mountEditorialOnce=()=>{
  if(editorialDisposed)return;
  const host=editorialRoot();
  if(host===dv.container||!host.isConnected)return;
  if(host!==editorialHost){
    detachEditorialHost();
    const previous=host[editorialOwner];
    if(previous&&previous!==disposeEditorial)previous();
    editorialHost=host;
    host[editorialOwner]=disposeEditorial;
    host.addEventListener("click",handleExploreTitleClick);
    if(typeof MutationObserver==="function")editorialObserver=new MutationObserver(records=>{
      if(!editorialDisposed&&records.some(isEditorialMutation))queueEditorial();
    });
  }
  editorialObserver?.disconnect();
  try{
    try{setEditorialPlatform();}catch(e){console.warn("Home 平台样式初始化失败",e);}
    try{enhanceFeed();}catch(e){console.warn("Home feed 初始化失败",e);}
    try{enhanceExplore();}catch(e){console.warn("Home explore 初始化失败",e);}
    try{syncExplorationColumns();}catch(e){console.warn("Home exploration layout failed",e);resetExplorationColumns();}
  }finally{
    if(!editorialDisposed&&editorialHost?.isConnected)editorialObserver?.observe(editorialHost,{childList:true,subtree:true,characterData:true});
  }
};
// 仅用于宿主尚未挂载时的有限启动兜底；挂载后由事件驱动，不做轮询。
const editorialTimers=[450,1200,4000].map(delay=>window.setTimeout(mountEditorialOnce,delay));
dv.component?.register?.(disposeEditorial);
mountEditorialOnce();
// 从当前源文件识别合法的少于四条新闻，不依赖 RSS、网络或任何统计卡。
Promise.resolve().then(async()=>{
  const file=app.vault.getAbstractFileByPath(dv.current().file.path);
  if(!file)return;
  const raw=await app.vault.cachedRead(file);
  if(editorialDisposed)return;
  const count=feedSourceShape(raw);
  if(count>=0&&count<=4&&count!==expectedFeedCount){
    expectedFeedCount=count;
    queueEditorial();
  }
}).catch(e=>console.warn("Home news source shape unavailable",e));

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
  const reroll = head.createEl("button", { cls: "wb-reunion-reroll", attr: { type: "button", "aria-label": "换一篇随机重逢" } });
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
queueEditorial();
```

> [!draw] 🎴 今日抽卡
> #### “瘦多囊”为什么不能靠体型和感觉自己分型？
> [[Notes/个人/身体/瘦多囊未必是胰岛素抵抗也可能是肾上腺压力型或炎症型|瘦多囊的代谢风险与鉴别]]
> 1. 为什么餐后犯困、头晕或饿，不能只凭感觉判断自己发生了反应性低血糖？
> 2. “肾上腺型／炎症型／下丘脑型”为什么不能当作2023国际PCOS指南里的正式分型？
> 3. 对PCOS的血糖状态评估，为什么指南更看重OGTT，而不是把空腹胰岛素或HOMA-IR当成常规必查？
>
> 参考答案：仅凭餐后犯困、头晕或饥饿，不能确认血糖真的降低。原笔记指出，医学评估需要确认症状是否与实际低血糖同时出现，以及血糖回升后症状是否缓解；餐后不适还可能有其他原因，不能预设一定是胰岛素过量所致。

> [!seed] 🌱 今日延伸
> #### 一条证据有多强，要看它更支持哪一种解释
> [事实，已联网核查] [[Concepts/先验|先验]] 在贝叶斯定理里不只是“原来的看法”。用赔率形式写，就是“后验赔率 = 先验赔率 × 似然比”；似然比比较的是：同一条证据在两种竞争解释下，分别有多容易出现。也就是说，证据不是只有“支持／不支持”，还有强弱。
>
> [推论] 放到日常判断里，不必真的算概率。可以先问：“如果A是真的，这个现象常见吗？如果B是真的，它也一样常见吗？”如果两边都很容易出现，这条证据就没有第一眼看起来那么有分量。
>
> 参考研究：[Stanford Encyclopedia of Philosophy：贝叶斯定理的赔率形式](https://plato.stanford.edu/entries/legal-probabilism/)

> [!read] 📖 今日一读 · 复核
> #### 刷短视频伤的到底是“多巴胺”，还是不停切换？
> [[Notes/思考/认知/主动发散探索与刷短视频的本质区别-主控权建构性与廉价多巴胺|主动发散探索 vs 刷短视频]]来自Gemini对话导出，原始内容没有交叉核实。它把刷完后的疲惫主要解释成“廉价多巴胺”“绕过前额叶”和“上下文切换残余”，后来虽然给部分措辞打了折扣，但“多巴胺”仍占了太大解释权。
>
> > [!note] 📄 旧文与新的证据
> > 旧文的直觉是：短视频不断换内容，会让人更累、更难重新集中。这个方向有实验支持，但实验真正测到的是“切换之后某些任务表现变差”，并没有直接测出“多巴胺耗尽”或“受体被刷坏”。
>
> [事实，已联网核查] Barton与Smyth 2025年让45名参与者处在“可无限切换短视频”“限制切换”或“不看短视频”三种条件中。无限切换组之后的前瞻记忆——也就是“记得稍后要做某件事”的能力——变差；限制切换组反而改善。Tam与Inzlicht 2024年的7项实验（共1223人）还发现，在视频之间来回切换会增加无聊、降低满意度和当下注意。这些结果更直接指向“高频切换”本身，而不是所谓“廉价多巴胺”。
>
> [事实，已联网核查] 2026年的一项预注册在线研究用502名18至24岁参与者的设备屏幕时间做比较：短视频使用量和持续注意任务表现没有显著关联，但使用更多的人在情景记忆测试上表现较差。它是相关性研究，不能证明短视频造成了长期记忆损伤；反过来也提醒我们，不能把所有认知问题都概括成“注意力被刷短了”。
>
> [推论] 因此，原笔记里最值得留下的不是“多巴胺”这个解释，而是一个更可验证的行为变量：你是不是在很短时间里不断换上下文。把“刷短视频”和“主动发散探索”区分开，可以先看切换方式、任务目的和之后的具体表现，不需要先假定大脑发生了某种神经化学损伤。
>
> 参考研究：[Barton & Smyth（2025）](https://pubmed.ncbi.nlm.nih.gov/40553577/)；[Tam & Inzlicht（2024）](https://pubmed.ncbi.nlm.nih.gov/39158465/)；[The Cost to Scroll（2026）](https://pubmed.ncbi.nlm.nih.gov/42999165/)
>
> **落点：** 别用“多巴胺被刷坏了”吓自己。现有证据更适合支持一个窄得多的结论：快速、连续的内容切换会在部分任务里影响记忆、注意和主观体验；真正值得管理的是切换行为，而不是给自己下一个“多巴胺耐受”的诊断。