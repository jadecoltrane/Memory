---
cssclasses: workbench
generated: 2026-11-17
painting-url: "https://commons.wikimedia.org/wiki/Special:FilePath/Church%20Heart%20of%20the%20Andes.jpg?width=1280"
painting-title: "弗雷德里克·埃德温·丘奇《安第斯之心》(美国风景画,1859年)"
painting-intro: "雪山在远方发亮,中景的河流与瀑布一路流向眼前的热带树林。丘奇把安第斯山脉从温暖低地到寒冷高峰的风景压缩进一张宽阔的画布,让人像站在一扇面向南美的窗前。"
painting-guide: "背景:美国画家弗雷德里克·埃德温·丘奇1859年完成《安第斯之心》。他1853年和1857年到南美旅行,将厄瓜多尔的多幅写生整合为一幅画;现藏纽约大都会艺术博物馆。\n故事:1859年展出时,丘奇把画装进像窗户一样的巨框,在暗室里用隐藏灯光照亮,还建议观众拿歌剧望远镜看细节。博物馆记载,每月约有一万二至一万三千人付25美分排队观看。\n怎么看:先看远处的雪山和云,再沿着画面中部的瀑布、河流看向近处的树叶与草木。高山积雪和热带植物同时出现,像是把从山脚到山顶的长途旅行放进一幅画里。\n画派:属于美国「哈德逊河画派」的壮阔风景画。这个画派把自然当主角,既细画树叶、水流,又用辽阔的远景制造敬畏感;这幅画的细密前景与宏大雪山就是例子。\n资料:纽约大都会艺术博物馆 https://www.metmuseum.org/art/collection/search/10481 ;Wikimedia Commons https://commons.wikimedia.org/wiki/File:Church_Heart_of_the_Andes.jpg"
---

🎴 11/17 旅行先保住舒适底盘 #工作台
· 预算不够时,为什么宁可少玩两天,也不要压低住宿与交通舒适度?
📖 串线
​
​

```dataviewjs
// 一个信息区负责问候、日期、时间以及年/月生活导航。
const bar = dv.container.createEl("div", { cls: "wb-infobar" });
const left = bar.createEl("div", { cls: "wb-info-left" });
const greetEl = left.createEl("div", { cls: "wb-greet" });
const dateEl = left.createEl("div", { cls: "wb-date" });
const clockEl = bar.createEl("div", { cls: "wb-clock" });
const lifeNav = bar.createEl("nav", { cls: "wb-life-nav" });
lifeNav.setAttribute("aria-label", "生活地图导航");
for (const [label, path] of [
  ["年度生活地图", "Profile/2027年度生活地图.md"],
  ["月度生活看板", "Profile/月度生活看板.md"],
]) {
  const link = lifeNav.createEl("a", { cls: "wb-life-nav-link", text: label });
  link.href = "#";
  link.addEventListener("click", (event) => {
    event.preventDefault();
    app.workspace.openLinkText(path, "/", false);
  });
}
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
// 日记按 Diary/<年>/<年>-<月>.md 一月一个文件、每天一个 ## 段(见 Diary/README.md),
// 所以这个按钮不新建文件,只保证当月文件和今天那段存在,然后把光标放到段末
const newDiary = async () => {
  const now = new Date();
  const y = String(now.getFullYear()), m = String(now.getMonth() + 1).padStart(2, "0");
  const today = `${y}-${m}-${String(now.getDate()).padStart(2, "0")}`;
  const heading = `## ${today}`;
  if (!app.vault.getAbstractFileByPath(`Diary/${y}`)) await app.vault.createFolder(`Diary/${y}`);
  const path = `Diary/${y}/${y}-${m}.md`;
  let file = app.vault.getAbstractFileByPath(path);
  if (!file) {
    file = await app.vault.create(path, `${heading}\n\n`);
  } else {
    const text = await app.vault.read(file);
    if (!new RegExp(`^${heading}\\s*$`, "m").test(text)) {
      await app.vault.append(file, `${text.endsWith("\n\n") ? "" : text.endsWith("\n") ? "\n" : "\n\n"}${heading}\n\n`);
    }
  }
  const leaf = app.workspace.getLeaf(true);
  await leaf.openFile(file);
  const ed = leaf.view?.editor;
  if (!ed) return;
  const lines = ed.getValue().split("\n");
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start < 0) return;
  let end = lines.length - 1;
  for (let i = start + 1; i < lines.length; i++) if (/^## /.test(lines[i])) { end = i - 1; break; }
  ed.setCursor({ line: end, ch: lines[end].length });
  ed.scrollIntoView({ from: { line: end, ch: 0 }, to: { line: end, ch: 0 } }, true);
};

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

const notesPanel = async (host) => {
  const groups = new Map();
  for (const pg of notes) {
    const seg = pg.file.folder.split("/");
    const cat = seg.length > 1 ? seg[1] : "未分类";
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(pg);
  }
  if (works.length) groups.set(WORKS_CAT, works.array());
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
  await buildNotesBase(sorted);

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

const bar = dv.container.createEl("div", { cls: "wb-cards" });
const panel = dv.container.createEl("div", { cls: "wb-panel" });
panel.style.display = "none";

let activeCard = null;
const addTab = (icon, num, lbl, render) => {
  const card = bar.createEl("div", { cls: "wb-card" });
  card.createEl("span", { cls: "wb-num", text: num === "" ? icon : `${icon} ${num}` });
  card.createEl("span", { cls: "wb-lbl", text: lbl });
  card.onclick = () => {
    panel.innerHTML = "";
    if (activeCard === card) {
      activeCard = null;
      card.classList.remove("is-active");
      panel.style.display = "none";
      return;
    }
    if (activeCard) activeCard.classList.remove("is-active");
    activeCard = card;
    card.classList.add("is-active");
    panel.style.display = "";
    render(panel);
  };
};

addTab("📝", notes.length + works.length, "笔记", notesPanel);
addTab("🌿", concepts.length, "概念", conceptsPanel);

// 双链不展开页内面板,直接跳转 Obsidian 原生图谱——图谱是独立可视化,塞进小面板意义不大
const linksCard = bar.createEl("div", { cls: "wb-card" });
linksCard.createEl("span", { cls: "wb-num", text: `🕸️ ${edges}` });
linksCard.createEl("span", { cls: "wb-lbl", text: "双链" });
linksCard.onclick = openGraph;

addTab("🕘", editedToday.length, "今日编辑", recentPanel);
addTab("🌱", "", "最新笔记", latestPanel);
addTab("👀", "", "最近浏览", viewedPanel);

// 「写日记」挂进页面最后那个 📔 日记井,而不是写进 markdown——日更每天会重写这个井,
// 写进去的按钮会被当成用户手写的日记正文原文归档掉(见 Meta/WORKBENCH.md 归档流程第 2 条)
const wbRoot = dv.container.closest(".workbench") ?? document;
const mountDiaryBtn = () => {
  const well = [...wbRoot.querySelectorAll('.callout[data-callout="write"]')].find((el) =>
    // 认 📔 而不是认标题文字:标题措辞改过一轮,认死文字的话按钮会静默不出现
    // (不报错、就是不出来)。write 类 callout 里只有日记井带这个 emoji
    el.querySelector(".callout-title-inner")?.textContent.includes("📔")
  );
  if (!well) return false;
  const host = well.querySelector(".callout-content") ?? well;
  if (host.querySelector(".wb-diary-btn")) return true;
  // 不写"写日记":井本身就是写日记的地方,这条是另一条路(直接进当月文件),
  // 两个入口叠在一起容易让人以为点了才能在上面的井里写
  const btn = host.createEl("button", { cls: "wb-diary-btn" });
  btn.createEl("span", { text: "有什么新鲜事呀" });
  btn.createEl("span", { cls: "wb-diary-btn-arrow", text: "→" });
  btn.onclick = (e) => { e.stopPropagation(); newDiary(); };
  return true;
};

// 原来是轮询 34 次(约 5 秒)找不到就放弃,结果按钮经常不出现:阅读视图对屏幕外的内容是
// 懒渲染的,而这个井在整页最底下——不滚到那儿它根本不在 DOM 里,5 秒当然等不到。
// 改成 MutationObserver 一直盯着,井什么时候进 DOM 就什么时候挂;而且不 disconnect,
// 滚走再滚回来井被重新渲染时还能再挂一次(mountDiaryBtn 自身幂等,不会挂重复)
// 所有长内容默认保留在 Markdown 原文里，只在渲染层提供按需阅读。
const enhanceFeed = () => {
  const feed = wbRoot.querySelector('.callout[data-callout="feed"]');
  if (!feed || feed.querySelector(".wb-feed-toggle")) return;
  const content = feed.querySelector(".callout-content");
  const title = feed.querySelector(".callout-title");
  if (!title || !content || !content.querySelector("p > strong:first-child")) return;
  feed.classList.add("wb-feed-compact");
  const button = title.createEl("button", { cls: "wb-feed-toggle", text: "展开解读 ↓" });
  button.type = "button";
  button.setAttribute("aria-expanded", "false");
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const expanded = feed.classList.toggle("wb-feed-expanded");
    button.setAttribute("aria-expanded", String(expanded));
    button.setText(expanded ? "收起解读 ↑" : "展开解读 ↓");
  });
};
const enhanceExplore = () => {
  for (const kind of ["draw", "seed", "read"]) {
    const card = wbRoot.querySelector(`.callout[data-callout="${kind}"]`);
    if (!card || card.querySelector(".wb-explore-toggle")) continue;
    const title = card.querySelector(".callout-title");
    if (!title || !card.querySelector(".callout-content")) continue;
    card.classList.add("wb-explore-entry");
    const button = title.createEl("button", { cls: "wb-explore-toggle", text: "展开 ↓" });
    button.type = "button";
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const expanded = card.classList.toggle("wb-explore-expanded");
      button.setAttribute("aria-expanded", String(expanded));
      button.setText(expanded ? "收起 ↑" : "展开 ↓");
    });
  }
};
const mountEditorial = () => { mountDiaryBtn(); enhanceFeed(); enhanceExplore(); };
mountEditorial();
if (window.MutationObserver) {
  const mo = new MutationObserver(mountEditorial);
  mo.observe(wbRoot, { childList: true, subtree: true });
  dv.component.register(() => mo.disconnect());
}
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
// 画作是首页唯一保留的视觉主卡；完整画面用 contain，不裁切作品。
banner.style.cssText = "display:flex;flex-direction:column;gap:12px;height:auto;box-sizing:border-box;min-height:0;max-height:none;overflow:visible;padding:14px;";
const imgWrap = banner.createEl("div", { cls: "wb-daily-painting-imgwrap" });
imgWrap.style.cssText = "width:100%;text-align:center;";
const bimg = imgWrap.createEl("img", { cls: "wb-daily-painting-img" });
if (p["painting-url"]) bimg.src = p["painting-url"];
bimg.style.cssText = "display:block;width:100%;max-height:290px;aspect-ratio:16/9;object-fit:contain;object-position:center;border-radius:12px;background:var(--wb-sunken);";
const caption = banner.createEl("div", { cls: "wb-daily-painting-side" });
caption.style.cssText = "min-width:0;";
const paintingHead = caption.createEl("div", { cls: "wb-painting-head" });
paintingHead.createEl("span", { cls: "wb-reunion-tag wb-painting-tag", text: "🖼 今日画作" });
const titleEl = caption.createEl("div", { cls: "wb-daily-painting-name", text: p["painting-title"] ?? "" });
titleEl.style.cssText = "font-weight:600; font-size:1.05em; line-height:1.4; margin-bottom:8px; position:static; background:none; text-shadow:none;";
const introEl = caption.createEl("div", { cls: "wb-daily-painting-desc", text: p["painting-intro"] ?? "" });
introEl.style.cssText = "font-size:0.92em;line-height:1.65;opacity:0.75;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;";
// 导览默认收起:手机上卡片本来就占满一屏,展开与否由用户决定。每行「标签:正文」,标签加粗
const guide = String(p["painting-guide"] ?? "").trim();
if (guide) {
  const det = caption.createEl("details", { cls: "wb-painting-guide" });
  det.style.cssText = "margin-top:10px; font-size:0.9em; line-height:1.65; position:static;";
  const sum = det.createEl("summary", { text: "📖 看懂这幅画" });
  sum.style.cssText = "cursor:pointer; font-weight:600; color:var(--wb-accent-text); padding:4px 0;";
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
const RHYTHM="Profile/习惯打卡.md";
const WEEK_PLAN="Profile/每周计划.md";
const FITNESS_NOTE="Notes/个人/身体/公司健身房四周入门计划-每周两次力量两次爬坡.md";
// 所有日期使用 Asia/Shanghai 北京时间，周日17:00之后预览下周重点。
const file=app.vault.getAbstractFileByPath(RHYTHM),weekFile=app.vault.getAbstractFileByPath(WEEK_PLAN),fitnessFile=app.vault.getAbstractFileByPath(FITNESS_NOTE);
const root=dv.container.createEl("div",{cls:"wb-habits"});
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
let lastRenderedDate=null;
function changeSectionRow(text,section,test,newRow){
  const lines=text.split(/\r?\n/),heading="## "+section;
  const start=lines.findIndex(line=>line.trim()===heading);
  if(start<0)throw Error("Missing section: "+section);
  let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
  const kept=lines.slice(start+1,end).filter(line=>{
    if(!/^\s*-\s+/.test(line))return true;
    const parts=line.replace(/^\s*-\s+/,"").split("|").map(s=>s.trim());
    return !test(parts);
  });
  while(kept.length&&!kept[kept.length-1].trim())kept.pop();
  if(newRow)kept.push("",newRow);
  kept.push("");
  return lines.slice(0,start+1).concat(kept,lines.slice(end)).join("\n");
}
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
async function render(){
  // 选择一个方向后保留已展开的选择面板，方便连续选择或取消其他方向。
  const keepPickerOpen=Boolean(root.querySelector(".wb-growth-picker[open]"));
  root.empty();
  if(!file){label(root,"请先同步生活节奏文件。");return;}
  let allDirections,selectedDirections,weekFeedback,weekTasks,dayTasks,fitnessText="";
  try{
    if(!weekFile)throw Error("Missing weekly file");
    const [raw,weekly]=await Promise.all([app.vault.read(file),app.vault.read(weekFile)]);
    allDirections=list(raw,"成长模块");selectedDirections=list(raw,"当前成长方向");weekFeedback=list(raw,"成长实践反馈");
    weekTasks=list(weekly,"周重点");dayTasks=list(weekly,"确定日期");
    if(fitnessFile)try{fitnessText=await app.vault.read(fitnessFile);}catch(e){}
  }catch(e){label(root,"生活节奏暂时无法读取，请确认「每周计划」已同步。");return;}
  const cn=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  const nowDate=[cn.year,cn.month,cn.day].join("-"),dateUTC=Date.parse(nowDate+"T00:00:00Z");
  if(lastRenderedDate!==nowDate)lastRenderedDate=nowDate;
  const day=new Date(dateUTC).getUTCDay();
  const title=root.createEl("div",{cls:"wb-reunion-head"});
  title.createEl("span",{cls:"wb-reunion-tag",text:"🌿 生活节奏"});
  const weekMonday=new Date(dateUTC-((day+6)%7)*86400000).toISOString().slice(0,10);
  const previewNext=day===0&&Number(cn.hour)>=17;
  const visibleMonday=previewNext?new Date(Date.parse(weekMonday+"T00:00:00Z")+7*86400000).toISOString().slice(0,10):weekMonday;
  const todayLabel=root.createEl("div",{text:"今日安排"});todayLabel.style.cssText="font-weight:650;margin:10px 0 7px;";
  const todayEvents=dayTasks.filter(r=>r[0]===nowDate).map(r=>r.slice(1).join("｜"));
  if(todayEvents.length)todayEvents.forEach(x=>row(root,"",x));
  const todayWeekEnd=new Date(Date.parse(weekMonday+"T00:00:00Z")+6*86400000).toISOString().slice(0,10);
  const thisWeekFitness=weekTasks.filter(r=>r[0]===weekMonday).concat(dayTasks.filter(r=>r[0]>=weekMonday&&r[0]<=todayWeekEnd));
  const ownFitness=personalFitness(thisWeekFitness);
  const weekday=["周日","周一","周二","周三","周四","周五","周六"][day];
  const todayFitness=!ownFitness&&fitnessText?dailyFitness(fitnessText,weekday):null;
  if(todayFitness){
    const schedule=todayFitness.duration==="无需训练"?todayFitness.task:todayFitness.task+" · "+todayFitness.duration;
    row(root,"运动参考",schedule);
  }
  if(!todayEvents.length&&!todayFitness)label(root,"今天自由安排");
  // 仅未分配具体日期的「周重点」进入本周待定；已定日期只在当天出现在今日安排。
  const focus=weekTasks.filter(r=>r[0]===visibleMonday&&r.length>=3&&r.slice(2).some(x=>x));
  if(focus.length){
    const weeklyHead=root.createEl("div",{text:previewNext?"下周待定":"本周待定"});
    weeklyHead.style.cssText="border-top:1px solid var(--background-modifier-border);padding-top:13px;margin:6px 0 7px;font-weight:650;";
    focus.slice(0,4).forEach(r=>row(root,r[1]||"",r.slice(2).join("｜")));
    if(focus.length>4)label(root,"还有 "+(focus.length-4)+" 件待定，详见每周计划。");
  }
  const tools=root.createEl("div",{cls:"wb-rhythm-links"});
  if(todayFitness&&fitnessFile)openNote(tools,"训练详情 ↗",FITNESS_NOTE);
  openNote(tools,"编辑周计划 ↗",WEEK_PLAN);

  // 成长方向由本人在 Home 选定（最多3个），绝不从 AI 每周建议推定。
  const topicById=new Map(allDirections.filter(r=>r.length>=3).map(r=>[r[0],r]));
  const active=selectedDirections.filter(r=>topicById.has(r[0])).slice(0,3);
  const feedback=weekFeedback.filter(r=>r.length>=4&&r.slice(3).some(Boolean))
    .sort((a,b)=>b[2].localeCompare(a[2]));
  const noteDate=pg=>{
    if(!pg.created)return "";
    if(typeof pg.created.toISODate==="function")return pg.created.toISODate()||"";
    const match=String(pg.created).match(/\d{4}-\d{2}-\d{2}/);
    return match?match[0]:"";
  };
  // 仅「核心」且 source 明确包含本人自述/原话的个人笔记；来自AI的理论摘录不算成长。
  const hasPersonalOrigin=src=>/(用户自述|本人自述|用户原话|本人原话|亲身经历|用户亲历|本人亲历|起点是自述|起点是.{0,12}自述|用户.{0,16}(明确表达|回忆|观察|选择|亲口说|提出)|来自用户.{0,12}(经历|观点|表达))/.test(src);
  // 主题匹配只根据已有方向ID与笔记名称、标签做关键词比对，不假装AI读懂了整篇内容。
  const terms={
    portfolio:["作品集","职业","工作","求职","设计判断","专业表达","方案沟通"],
    design:["设计","审美","视觉","界面","交互","美感"],
    creative:["创作","输出","写作","表达","内容","作品"],
    english:["英语","英文","口语","语言表达"],
    posture:["仪态","姿态","优雅","穿搭","气质"],
    emotion:["情绪","表达","愤怒","反应","沟通"],
    boundary:["边界","拒绝","自主","主体性","关系"],
    etiquette:["礼仪","倾听","关系","交流"],
    fitness:["健身","锻炼","运动","力量训练","身体"],
    reading:["阅读","思考","认知","读书","学习"],
    routine:["秩序","习惯","日常","生活方式"],
    culture:["文化","展览","艺术","建筑","旅行","城市"]
  };
  const minDate=new Date(dateUTC-120*86400000).toISOString().slice(0,10);
  const recentNotes=dv.pages('"Notes"').array()
    .filter(pg=>{
      const path=String(pg.file?.path||"");
      const date=noteDate(pg);
      return path.startsWith("Notes/")&&
        (path.startsWith("Notes/个人/")||path.startsWith("Notes/思考/")||
         path.startsWith("Notes/练习/"))&&
        pg.file.name.toLowerCase()!=="readme"&&date&&date>=minDate&&date<=nowDate&&
        String(pg.tier||"").trim()==="核心"&&
        hasPersonalOrigin(String(pg.source||""));
    })
    .map(pg=>{
      const tagText=Array.isArray(pg.tags)?pg.tags.join(" "):String(pg.tags||"");
      const hay=[pg.file.name,pg.file.path,tagText].join(" ").toLowerCase();
      const related=active.some(r=>(terms[r[0]]||[]).some(term=>hay.includes(term.toLowerCase())));
      return {pg,related};
    })
    .sort((a,b)=>{
      if(active.length&&a.related!==b.related)return Number(b.related)-Number(a.related);
      return noteDate(b.pg).localeCompare(noteDate(a.pg))||
        a.pg.file.path.localeCompare(b.pg.file.path);
    }).slice(0,2);
  const growth=root.createEl("section",{cls:"wb-growth"});
  growth.createEl("div",{cls:"wb-growth-heading",text:"✦ 我的成长轨迹"});
  growth.createEl("div",{cls:"wb-growth-subtitle",text:"正在培养"});
  if(active.length){
    const items=growth.createEl("div",{cls:"wb-growth-axes"});
    for(const [id,focusText] of active){
      const t=topicById.get(id);
      const item=items.createEl("div",{cls:"wb-growth-axis"});
      item.createEl("div",{cls:"wb-growth-axis-title",text:t[2]});
      if(focusText)item.createEl("div",{cls:"wb-growth-axis-focus",text:focusText});
      const edit=item.createEl("details",{cls:"wb-growth-axis-edit"});
      edit.createEl("summary",{text:focusText?"修改关注点":"写一句当前关注点"});
      const field=edit.createEl("input",{attr:{type:"text",placeholder:"例如：让判断更有说服力",maxlength:"100","aria-label":t[2]+"的当前关注点"}});
      field.value=focusText||"";
      const save=edit.createEl("button",{text:"保存"});save.type="button";
      save.addEventListener("click",async()=>{
        save.disabled=true;
        try{
          const fresh=await app.vault.read(file);
          if(!list(fresh,"当前成长方向").some(r=>r[0]===id))throw Error("Direction changed");
          const value=field.value.trim().replace(/[|\r\n]+/g,"；").slice(0,100);
          const next=changeSectionRow(fresh,"当前成长方向",r=>r[0]===id,rowFor([id,value]));
          if(next!==fresh)await app.vault.modify(file,next);
          await render();
        }catch(e){
          save.disabled=false;
          edit.createEl("span",{cls:"wb-growth-error",text:"未保存，请重试。"});
        }
      });
    }
  }else{
    growth.createEl("div",{cls:"wb-growth-empty",text:"还没有选择成长方向；可以从下面挑选最多3个。"});
  }
  const picker=growth.createEl("details",{cls:"wb-growth-picker"});
  picker.open=keepPickerOpen;
  picker.createEl("summary",{text:"选择成长方向 · "+active.length+"/3"});
  for(const group of ["能力与创造","气质与关系","生活与内在"]){
    const topics=allDirections.filter(r=>r[1]===group&&r.length>=3);
    if(!topics.length)continue;
    picker.createEl("div",{cls:"wb-growth-picker-group",text:group});
    const buttons=picker.createEl("div",{cls:"wb-growth-choices"});
    for(const t of topics){
      const id=t[0],chosen=active.some(r=>r[0]===id);
      const btn=buttons.createEl("button",{cls:"wb-growth-choice",text:(chosen?"✓ ":"＋ ")+t[2]});
      btn.type="button";btn.setAttribute("aria-pressed",String(chosen));
      if(!chosen&&active.length>=3)btn.disabled=true;
      btn.addEventListener("click",async()=>{
        btn.disabled=true;
        try{
          const fresh=await app.vault.read(file);
          if(!list(fresh,"成长模块").some(r=>r[0]===id))throw Error("Direction no longer exists");
          const rows=list(fresh,"当前成长方向"),on=rows.some(r=>r[0]===id);
          if(!on&&rows.length>=3)throw Error("Limit three");
          const next=changeSectionRow(fresh,"当前成长方向",r=>r[0]===id,on?null:rowFor([id,""]));
          if(next!==fresh)await app.vault.modify(file,next);
          await render();
        }catch(e){
          btn.disabled=false;
          picker.createEl("div",{cls:"wb-growth-error",text:"无法修改，请确认最多选择3个方向。"});
        }
      });
    }
  }
  if(feedback.length){
    const latest=feedback[0];
    const reflection=growth.createEl("div",{cls:"wb-growth-reflection"});
    reflection.createEl("div",{cls:"wb-growth-subtitle",text:"自己写下的发现 · "+latest[2]});
    reflection.createEl("div",{text:latest.slice(3).join("／")});
  }
  growth.createEl("div",{cls:"wb-growth-subtitle",text:"近期值得回看的个人沉淀"});
  if(recentNotes.length){
    const listEl=growth.createEl("div",{cls:"wb-growth-notes"});
    for(const {pg,related} of recentNotes){
      const link=listEl.createEl("a",{cls:"wb-growth-note",attr:{href:"#",title:pg.file.name}});
      link.createEl("span",{cls:"wb-growth-note-title",text:pg.file.name});
      const meta=link.createEl("span",{cls:"wb-growth-note-date"});
      meta.setText((related?"相关 · ":"")+noteDate(pg).slice(5));
      link.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(pg.file.path,"/",false);});
    }
  }else{
    growth.createEl("div",{cls:"wb-growth-empty",text:"近期还没有符合个人来源条件的核心笔记。"});
  }
  growth.createEl("div",{cls:"wb-growth-filter-hint",text:"从近120天核心笔记中筛选：来源须明确包含本人自述；优先与你选择的方向相关的记录。AI讨论整理不等于已实践。"});
  const actions=growth.createEl("div",{cls:"wb-growth-actions"});
  const form=actions.createEl("details",{cls:"wb-growth-compose"});
  form.createEl("summary",{text:"＋ 记下一次真实发现"});
  const editor=form.createEl("div",{cls:"wb-growth-editor"});
  const input=editor.createEl("textarea");input.rows=2;input.maxLength=200;
  input.placeholder="最近你观察到什么变化？只记录真实发生的事。";
  input.setAttribute("aria-label","真实发现");
  const save=editor.createEl("button",{text:"保存发现"});save.type="button";
  save.addEventListener("click",async()=>{
    const words=input.value.trim().replace(/[|\r\n]+/g,"；").slice(0,200);
    if(!words)return;
    save.disabled=true;
    try{
      const fresh=await app.vault.read(file);
      const id="reflection-"+nowDate;
      const newRow=rowFor([weekMonday,id,nowDate,words]);
      const next=changeSectionRow(fresh,"成长实践反馈",r=>r[1]===id,newRow);
      if(next!==fresh)await app.vault.modify(file,next);
      await render();
    }catch(e){
      save.disabled=false;
      editor.createEl("div",{cls:"wb-growth-error",text:"暂时无法保存，请重试。"});
    }
  });
  openNote(actions,"查看成长记录 ↗",RHYTHM);
}
void render();
if(dv.component?.registerInterval)dv.component.registerInterval(setInterval(()=>{
  const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  if(lastRenderedDate&&[parts.year,parts.month,parts.day].join("-")!==lastRenderedDate)void render();
},60000));
```

> [!feed] 📰 简讯
> **First 300-MW artificial cavern compressed air energy storage station operational**
> 甘肃300兆瓦人工洞穴压缩空气储能电站并网 · [原文](https://news.cgtn.com/news/2026-11-16/First-300-MW-artificial-cavern-CAES-station-operational-1S7JZ9OQo24/p.html)
>
> 据CGTN 11月16日报道,甘肃酒泉的「元储一号」人工洞穴压缩空气储能电站首次并网发电。「储能」就是在电力有富余时先存起来,需要时再放出来;这座电站把空气压进地下洞穴,发电时让高压空气推动机器。报道所说的300兆瓦是同时能输出多大功率,1800兆瓦时是一次能储存多少电,设计上可连续放电六小时。影响:(推论)这类设施有望在无风或无阳光时补充供电,帮助电网接纳更多风电和光伏,但实际效益仍取决于长期运行成本与稳定性。
>
> ---
> **China steps up supplier payment oversight covering 17 automakers including BYD, Nio and Xiaomi**
> 中国将核查17家车企是否按承诺及时向供应商付款 · [原文](https://cnevpost.com/2026/11/16/china-steps-up-supplier-payment-oversight/)
>
> 据CnEVPost北京时间11月16日报道,中国汽车工业协会受工信部委托,将检查比亚迪、蔚来、小米等17家车企是否兑现向零部件供应商60天内付款的承诺。「供应商」是给整车厂提供电池、座椅等零件的企业;车厂拖着货款不付,小企业就可能没钱支付工资和采购材料。协会计划每家随机抽查至少15家供应商,车企须在2027年1月31日前提交首批报告。影响:(推论)从口头承诺转为报告和抽查,可能减轻供应链被大企业占款的压力;但是否真缩短付款时间,要看公开的核查结果。
>
> ---
> **Five EU states announce plans for immigration ‘return hubs’ in Rwanda**
> 欧盟五国拟在卢旺达设立移民遣返中转中心 · [原文](https://www.theguardian.com/world/2026/nov/16/eu-states-immigration-return-hubs-rwanda)
>
> 据《卫报》11月16日报道,德国、奥地利、荷兰、丹麦和希腊宣布,拟在非洲国家卢旺达设立「遣返中转中心」,并将启动谈判。欧盟是欧洲多国共同制定部分法律和政策的组织;「遣返」是把没有合法居留资格的人送离所在国,这项计划针对庇护申请已被拒绝或没有居留权的成年人,不是还在等待庇护审查的人。参与国希望明年先以约100人试行,支持者称可减少非法移民,批评者担忧被送往第三国的人权保障。影响:(推论)它将考验欧盟新遣返规则能否合法落地,并可能引发跨国法律争议;宣布计划不等于中心已经投入使用。
>
> ---
> **Ukraine hits Kerch bridge between Russia and occupied Crimea**
> 乌克兰无人机袭击连接俄罗斯与克里米亚的刻赤大桥 · [原文](https://www.theguardian.com/world/2026/nov/16/ukraine-drone-kerch-bridge-russia-occupied-crimea)
>
> 据《卫报》11月16日报道,乌克兰无人机袭击刻赤大桥后,桥上道路交通一度受限,损坏程度仍不清楚。克里米亚原属乌克兰,目前由俄罗斯控制;刻赤大桥把它和俄罗斯本土连起来,既是普通人通行的道路,也是重要运输通道。俄方承认遭到袭击,但称损坏较轻;关于桥梁结构受损的更严重说法尚无独立确认。影响:(推论)这次袭击显示双方仍在争夺关键交通设施,即使损坏有限,短暂封桥也会扰乱当地运输,并增加局势进一步升级的风险。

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
    .replace(/^---[\s\S]*?---/, "")
    .replace(/\[\[([^\]|]*)\|?[^\]]*\]\]/g, "$1")
    .replace(/[#>*`_]/g, "")
    .trim();
  const snippet = body.slice(0, 280).replace(/\s+/g, " ").trim();
  excerptTextEl.setText(snippet + (body.length > 1500 ? "…" : ""));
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
> #### 旅行先保住舒适底盘,再挑少而深的内容
> [[Notes/个人/天津独游/旅行踩坑与偏好-要的是舒适底盘加少而深的文化内容,不是穷游式赶路|旅行踩坑与偏好]]
> 1. 预算不够时,为什么宁可少玩两天,也不要压低住宿与交通舒适度?
> 2. 这次旅行里,哪些花小钱的决定反而耗掉了更多时间和体力?
> 3. 下次独游出发前,怎样筛掉「为游客设计」却不适合自己的安排?

> [!seed] 🌱 今日延伸
> #### 睡前写具体待办,比回顾已完成的事更容易入睡
> [[Concepts/蔡格尼克效应|蔡格尼克效应]]补充一条把「未完成事项」落到睡眠的实验:[事实,已联网核查] Scullin等2018年发表于《Journal of Experimental Psychology: General》的研究,随机让57名18至30岁的健康成年人睡前花五分钟写「接下来几天要做的事」或「过去几天做完的事」,用睡眠监测仪记录入睡时间。写待办组入睡显著更快,待办写得越具体,入睡也越快([原论文](https://pmc.ncbi.nlm.nih.gov/articles/PMC5758411/))。[推论] 写清下一步可能比躺着反复想「还有什么没做」更能帮大脑收工;但这只比较两种写法、只测一晚的健康年轻人,不能推出它能治疗长期失眠,也没有直接测到所谓「任务线程」被关闭。

> [!read] 📖 今日一读 · 串线
> #### 从读懂别人的框架,走到写出自己的问题
> [[Notes/个人/我要什么/大量输入没有输出-从知识消费者转向思想生产者|大量输入没有输出]]里保留了用户2026年7月31日的自问:「我总是接受别人给我的框架」。这篇的来源是当日ChatGPT对话,其中用户原话可追溯,但AI提出的「输入太多压住输出」因果解释并未独立证实。[[Notes/思考/认知/创造力是旧要素的新组合-发散思维是天赋聚敛思维靠训练|创造力是旧要素的新组合]]则记录了2026年8月2日Gemini对话里「创造是不是从无到有」的争论,原文中的例子与机制有部分后续核查,但整套个人能力判断仍是推演。
>
> > [!note] 📄 不是缺材料,而是还没选要改变什么
> > 一篇问「接受之后,有没有改造别人的框架」;另一篇说「发散出想法后,还要有容器把它做成东西」。两篇都把输出看成加工而非纯粹的新发明,但没指定加工后的东西要交给谁看。
>
> [[Notes/练习/写作/小红书写作定位-半知识型与从冲突开始而非从观点开始|小红书写作定位]]补上了第三步:把「我遇到了什么」翻译成「别人也可能遇到的矛盾」,从冲突开始而不是先宣布大道理。它来自2026年7月30日ChatGPT对话,是写作方案,不是经实验验证的通用公式。[推论] 这三篇连起来,可形成一条可试的顺序:从输入中挑出一个自己不同意或不理解的地方,用具体经历解释冲突,再写一句愿意接受别人反驳的判断。
>
> **落点：** 不以「今天学了多少」验收输出,也不要求每次都原创一套理论。挑一个真实分歧,写出一段陌生人读得懂、也能提出异议的文字,这才是从收藏知识走向公开表达的最小成品。

> [!write] 📔 今日日记
>
>
