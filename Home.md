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
const bar = dv.container.createEl("div", { cls: "wb-infobar" });
const left = bar.createEl("div");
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
``````dataviewjs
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
mountDiaryBtn();
if (window.MutationObserver) {
  const mo = new MutationObserver(() => mountDiaryBtn());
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
const narrowScreen = window.matchMedia("(max-width: 520px)").matches;
banner.style.cssText = [
  "display:flex",
  `flex-direction:${narrowScreen ? "column" : "row"}`,
  `align-items:${narrowScreen ? "stretch" : "flex-start"}`,
  "gap:16px",
  "height:auto", "box-sizing:border-box", "min-height:0", "max-height:none", "aspect-ratio:auto",
  "overflow:visible", "position:static", "padding:16px",
].join(";");

const imgWrap = banner.createEl("div", { cls: "wb-daily-painting-imgwrap" });
imgWrap.style.cssText = `text-align:center; position:static; flex:0 ${narrowScreen ? "0 auto" : "1 46%"};`;
const bimg = imgWrap.createEl("img", { cls: "wb-daily-painting-img" });
if (p["painting-url"]) bimg.src = p["painting-url"];
bimg.style.cssText = `max-width:100%; max-height:${narrowScreen ? "260px" : "300px"}; border-radius:12px; display:inline-block; position:static;`;

const caption = banner.createEl("div", { cls: "wb-daily-painting-side" });
caption.style.cssText = `position:static; min-width:160px; flex:${narrowScreen ? "0 0 auto" : "1 1 200px"};`;
const paintingHead = caption.createEl("div", { cls: "wb-painting-head" });
paintingHead.createEl("span", { cls: "wb-reunion-tag wb-painting-tag", text: "🖼 今日画作" });
const titleEl = caption.createEl("div", { cls: "wb-daily-painting-name", text: p["painting-title"] ?? "" });
titleEl.style.cssText = "font-weight:600; font-size:1.05em; line-height:1.4; margin-bottom:8px; position:static; background:none; text-shadow:none;";
const introEl = caption.createEl("div", { cls: "wb-daily-painting-desc", text: p["painting-intro"] ?? "" });
introEl.style.cssText = "font-size:0.92em; line-height:1.6; opacity:0.75; position:static; background:none; text-shadow:none;";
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
  const snippet = body.slice(0, 1500).replace(/\s+/g, " ").trim();
  excerptTextEl.setText(snippet + (body.length > 1500 ? "…" : ""));
};
// 两张卡等高现在纯靠 CSS(随机重逢绝对定位铺满画作那一行),这里不再测量。
// 旧写法是 JS 量画作高度 + ResizeObserver 追,有两个甩不掉的毛病:一是 querySelector
// 拿的是文档里第一个 .workbench,而 reading/source 两个视图容器同时在 DOM 里,可能量到
// 隐藏的那个;二是图片异步加载、面板展开都会改高度,追不齐就是一次错位。
// ⚠️ 代码块不能以行注释结尾:dataview 把代码包成 `(async () => { 代码 })()`,而它拿到的
// 代码块末尾没有换行,那句 ` })()` 会直接接在最后一行 // 后面被吃掉,报 Unexpected end of input
const reunionEl = dv.container.createEl("div", { cls: "wb-reunion" });
renderReunion(reunionEl);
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
// 🌿 生活安排：每日运动与周计划不变；个人成长导航按周更新，所有实践由用户手动确认。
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
  const line=parent.createEl("div",{cls:"wb-habit"});line.style.cssText="display:flex;gap:8px;align-items:baseline;padding:5px 0;";
  if(name){const k=line.createEl("span",{text:name});k.style.cssText="flex:0 0 66px;opacity:.72;font-size:.9em;";}
  line.createEl("span",{text:value});return line;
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
  const link=parent.createEl("a",{text});
  link.href="#";link.style.cssText="display:inline-block;margin:4px 10px 0 0;font-size:.85em;color:var(--text-muted);text-decoration:none;";
  link.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(path,"",false);});
}
async function render(){
  root.empty();
  if(!file){label(root,"请先同步生活节奏文件。");return;}
  let routine,modules,growthFocus,weekPractices,weekFeedback,weekTasks,dayTasks,fitnessText="";
  try{
    if(!weekFile)throw Error("Missing weekly file");
    const [raw,weekly]=await Promise.all([app.vault.read(file),app.vault.read(weekFile)]);
    routine=list(raw,"生活常规");modules=list(raw,"成长模块");growthFocus=list(raw,"本周成长焦点");weekPractices=list(raw,"成长周实践");weekFeedback=list(raw,"成长实践反馈");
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
  const weekEnd=new Date(Date.parse(visibleMonday+"T00:00:00Z")+6*86400000).toISOString().slice(0,10);
  const weekDates=dayTasks.filter(r=>r[0]>=visibleMonday&&r[0]<=weekEnd);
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
  if(fitnessFile){
    const link=root.createEl("a",{text:"训练详情 ↗"});
    link.href="#";link.style.cssText="display:inline-block;margin:4px 0 9px;font-size:.85em;color:var(--text-muted);text-decoration:none;";
    link.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(FITNESS_NOTE,"",false);});
  }
  const focus=weekTasks.filter(r=>r[0]===visibleMonday);
  const weeklyHead=root.createEl("div",{text:previewNext?"下周计划":"本周计划"});
  weeklyHead.style.cssText="border-top:1px solid var(--background-modifier-border);padding-top:13px;margin:6px 0 7px;font-weight:650;";
  if(focus.length)focus.slice(0,4).forEach(r=>row(root,r[1]||"",r.slice(2).join("｜")));
  if(focus.length>4)label(root,"还有 "+(focus.length-4)+" 件在每周计划中。");
  if(weekDates.length){
    label(root,"已确定日期");
    weekDates.slice(0,4).forEach(r=>row(root,r[0].slice(5),r.slice(1).join("｜")));
    if(weekDates.length>4)label(root,"其余确定日期在每周计划中。");
  }
  if(!focus.length&&!weekDates.length){const empty=root.createEl("div",{text:"暂无安排"});empty.style.cssText="color:var(--text-muted);font-size:.9em;";}
  const editLink=root.createEl("a",{text:"编辑周计划 ↗"});
  editLink.href="#";editLink.style.cssText="display:inline-block;padding:6px 0;font-size:.85em;color:var(--text-muted);text-decoration:none;";
  editLink.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(WEEK_PLAN,"",false);});
  const growth=root.createEl("section");
  growth.style.cssText="border-top:1px solid var(--background-modifier-border);padding-top:14px;margin-top:15px;";
  const header=growth.createEl("div");
  header.style.cssText="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px;";
  const heading=header.createEl("div",{text:"✦ 本周成长焦点"});
  heading.style.cssText="font-weight:680;font-size:1.06em;line-height:1.4;";
  const current=growthFocus.find(r=>r[0]===weekMonday);
  const muted=(p,text)=>{
    const x=p.createEl("div",{text});x.style.cssText="font-size:.9em;color:var(--text-muted);line-height:1.55;";return x;
  };
  const smallButton=(p,text)=>{
    const x=p.createEl("button",{text});x.type="button";
    x.style.cssText="border:0;background:transparent;box-shadow:none;padding:4px 2px;color:var(--text-muted);font-size:.87em;cursor:pointer;";
    return x;
  };
  if(current){
    const [week,id,topic,reason,action,source,status]=current;
    const state=header.createEl("span",{text:status==="本人选择"?"本人选择":"AI建议"});
    state.style.cssText="font-size:.82em;color:var(--text-muted);";
    const title=growth.createEl("div",{text:topic||"成长焦点"});
    title.style.cssText="font-weight:650;font-size:1.16em;line-height:1.45;margin:2px 0 8px;";
    muted(growth,"为什么关注 · "+(reason||"根据近期可靠资料整理"));
    const practice=growth.createEl("div",{text:"可以试一次 · "+(action||"按自己的生活节奏选择尝试")});
    practice.style.cssText="line-height:1.6;font-size:.94em;margin-top:8px;overflow-wrap:anywhere;";
    const actions=growth.createEl("div");
    actions.style.cssText="display:flex;align-items:center;flex-wrap:wrap;gap:7px 16px;margin-top:12px;";
    const checkRow=actions.createEl("label");
    checkRow.style.cssText="display:inline-flex;gap:8px;align-items:center;cursor:pointer;white-space:nowrap;";
    const check=checkRow.createEl("input");check.type="checkbox";
    check.checked=weekPractices.some(r=>r[0]===week&&r[1]===id&&r[3]==="已尝试");
    checkRow.createEl("span",{text:"这周尝试过"});
    check.addEventListener("change",async()=>{
      check.disabled=true;
      const desired=check.checked;
      try{
        const fresh=await app.vault.read(file);
        const focus=list(fresh,"本周成长焦点").find(r=>r[0]===week);
        if(!focus||focus[1]!==id)throw Error("Weekly focus changed");
        const next=changeSectionRow(fresh,"成长周实践",r=>r[0]===week&&r[1]===id,
          desired?rowFor([week,id,nowDate,"已尝试"]):null);
        if(next!==fresh)await app.vault.modify(file,next);
        await render();
      }catch(e){
        check.checked=!desired;check.disabled=false;
        muted(growth,"暂时无法保存，请同步笔记后重试。");
      }
    });
    const feedback=growth.createEl("details");
    feedback.style.cssText="margin:9px 0 0;";
    const feedbackSummary=feedback.createEl("summary",{text:"记一句实践反馈（可选）"});
    feedbackSummary.style.cssText="cursor:pointer;font-size:.86em;color:var(--text-muted);padding:4px 0;";
    const previous=weekFeedback.find(r=>r[0]===week&&r[1]===id);
    const input=feedback.createEl("textarea");
    input.value=previous?previous.slice(3).join("／"):"";
    input.placeholder="这次尝试后，你观察到了什么？";
    input.rows=2;input.maxLength=200;
    input.style.cssText="display:block;width:100%;box-sizing:border-box;min-height:65px;margin-top:8px;padding:9px 10px;resize:vertical;border-radius:9px;font:inherit;font-size:.92em;";
    const feedbackSave=smallButton(feedback,"保存反馈");
    feedbackSave.addEventListener("click",async()=>{
      feedbackSave.disabled=true;
      try{
        const words=input.value.trim().replace(/[|\r\n]+/g,"；").slice(0,200);
        const fresh=await app.vault.read(file);
        const focus=list(fresh,"本周成长焦点").find(r=>r[0]===week);
        if(!focus||focus[1]!==id)throw Error("Weekly focus changed");
        const next=changeSectionRow(fresh,"成长实践反馈",r=>r[0]===week&&r[1]===id,
          words?rowFor([week,id,nowDate,words]):null);
        if(next!==fresh)await app.vault.modify(file,next);
        await render();
      }catch(e){feedbackSave.disabled=false;muted(feedback,"反馈未保存，请重试。");}
    });
    openNote(actions,"依据资料 ↗",source);
    if(previous)muted(growth,"已留下一条本周反馈，可展开修改。");
  }else{
    muted(growth,"这周还没有成长焦点，可以主动选择一个方向；不需要为了填满页面安排任务。");
  }
  const chooser=growth.createEl("details");
  chooser.style.cssText="margin-top:9px;";
  const selector=chooser.createEl("summary",{text:"调整方向 · "+modules.length+" 个长期领域"});
  selector.style.cssText="cursor:pointer;font-size:.87em;color:var(--text-muted);padding:4px 0;";
  const options=chooser.createEl("div");
  options.style.cssText="display:flex;flex-wrap:wrap;gap:6px;padding-top:9px;";
  modules.forEach(m=>{
    const button=options.createEl("button",{text:m[2]||m[0]});
    button.type="button";
    button.style.cssText="border-radius:8px;padding:6px 9px;font-size:.83em;cursor:pointer;background:var(--background-secondary);box-shadow:none;";
    button.addEventListener("click",async()=>{
      button.disabled=true;
      try{
        const fresh=await app.vault.read(file);
        const chosen=list(fresh,"成长模块").find(r=>r[0]===m[0]);
        if(!chosen)throw Error("Module missing");
        const entry=rowFor([weekMonday,chosen[0],chosen[2],"这周由你主动选择的培养方向。",chosen[3],chosen[4],"本人选择"]);
        const next=changeSectionRow(fresh,"本周成长焦点",r=>r[0]===weekMonday,entry);
        if(next!==fresh)await app.vault.modify(file,next);
        await render();
      }catch(e){button.disabled=false;muted(chooser,"暂时无法更换焦点，请重试。");}
    });
  });
  if(routine.length){
    const daily=growth.createEl("details");
    daily.style.cssText="margin:9px 0 0;";
    const summary=daily.createEl("summary",{text:"日常生活"});
    summary.style.cssText="font-size:.85em;color:var(--text-muted);cursor:pointer;padding:4px 0;";
    routine.forEach(r=>row(daily,r[0]||"",r.slice(1).join("｜")));
  }
  const links=root.createEl("div");
  links.style.cssText="display:flex;flex-wrap:wrap;gap:8px 17px;margin-top:13px;padding-top:11px;border-top:1px solid var(--background-modifier-border);";
  openNote(links,"年度生活地图 ↗","Profile/2027年度生活地图.md");
  openNote(links,"月度生活看板 ↗","Profile/月度生活看板.md");
}
void render();
if(dv.component?.registerInterval)dv.component.registerInterval(setInterval(()=>{
  const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  if(lastRenderedDate&&[parts.year,parts.month,parts.day].join("-")!==lastRenderedDate)void render();
},60000));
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
