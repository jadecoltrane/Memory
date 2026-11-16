---
cssclasses: workbench
generated: 2026-11-16
painting-url: "https://commons.wikimedia.org/wiki/Special:FilePath/Valentin%20Serov%20-%20%D0%94%D0%B5%D0%B2%D0%BE%D1%87%D0%BA%D0%B0%20%D1%81%20%D0%BF%D0%B5%D1%80%D1%81%D0%B8%D0%BA%D0%B0%D0%BC%D0%B8.%20%D0%9F%D0%BE%D1%80%D1%82%D1%80%D0%B5%D1%82%20%D0%92.%D0%A1.%D0%9C%D0%B0%D0%BC%D0%BE%D0%BD%D1%82%D0%BE%D0%B2%D0%BE%D0%B9%20-%20Google%20Art%20Project.jpg?width=1280"
painting-title: "瓦连京·谢罗夫《桃子女孩》(俄国写实肖像,1887年)"
painting-intro: "一位穿粉色上衣的女孩坐在桌边,手旁是几颗桃子。她直视观众,窗外的光洒满桌布和脸颊,像是一个被画家悄悄留住的夏日午后。"
painting-guide: "背景:俄国画家瓦连京·谢罗夫1887年在莫斯科近郊阿布拉姆采沃庄园画下主人女儿维拉·马蒙托娃。庄园主人萨瓦常接待画家与作家;作品现藏莫斯科特列季亚科夫画廊。\n故事:看着像女孩刚坐下的一瞬,其实画家请她反复坐在餐桌前写生,花了数周才完成。谢罗夫想留下夏日的鲜活,而不是画一张僵硬的正式肖像。\n怎么看:先看左侧窗光如何照亮粉色上衣、白桌布和桃子;再看她微微前倾、直视你的眼睛。桌上的小刀、叶子和水果让人觉得有人刚刚在这里生活,而不是专为拍照摆设。\n画派:这是写实肖像,但光影和笔触带有印象派气息。「印象派」不追求把每个边缘磨得光滑,更想抓住此刻的光和颜色;桌布上的反光与脸颊的暖色就是入口。\n资料:特列季亚科夫画廊杂志 https://www.tretyakovgallerymagazine.com/articles/3-2015-48/girl-peaches-who-she ;Wikimedia Commons https://commons.wikimedia.org/wiki/File:Serov_devochka_s_persikami.jpg"
---

🎴 11/16 先分清国家政府政党 #工作台
· 国家、政府、政党为什么不能混用？换届后哪个继续存在？
📖 对撞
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
mountDiaryBtn();
if (window.MutationObserver) {
  const mo = new MutationObserver(() => mountDiaryBtn());
  mo.observe(wbRoot, { childList: true, subtree: true });
  dv.component.register(() => mo.disconnect());
}
```

> [!feed] 📰 简讯
> **IEA Chief: China's clean energy development supports global energy transition**
> 国际能源署负责人称中国清洁能源发展有助各国减少化石燃料依赖 · [原文](https://news.cgtn.com/news/2026-11-15/IEA-Chief-hails-China-s-role-in-supporting-global-energy-transition-1S5D9i0gh32/p.html)
>
> 据CGTN 11月15日报道,国际能源署(IEA,研究全球能源供需并向各国提供政策建议的机构)负责人法提赫·比罗尔在联合国气候大会COP31期间表示,中国太阳能、风电和储能产业的发展有助其他国家推进能源转型。「能源转型」就是逐步用风光等低碳能源替代煤、石油和天然气;「能源安全」则是避免战争或断供导致能源买不到、价格突然飙升。他说美伊冲突让亚洲国家更担心能源供应,因此转型不只是环保问题,也关系到经济稳定。影响:(推论)更便宜、更易获得的清洁能源设备可能帮助进口能源较多的国家分散供应风险,但各国仍需要电网和储能配套才能真正受益。
>
> ---
> **Nio warns owners of 'airbag recall' scam texts as other automakers issue similar alerts**
> 蔚来提醒车主警惕冒充安全气囊召回通知的诈骗短信 · [原文](https://cnevpost.com/2026/11/15/nio-warns-airbag-recall-scam-texts/)
>
> 据CnEVPost北京时间11月15日17:34报道,蔚来警告有人冒充车企和监管部门,向车主发送虚假的「安全气囊召回」短信。「召回」本来是厂家发现车辆可能有安全问题后,通知车主回来免费检查或修理;骗子借这个正当流程吓人,声称两小时内不处理就取消保修,诱导点击假网页输入手机号和短信验证码。蔚来否认这些短信里的召回说法;问界、宝马和福特等品牌也发布过类似警示。影响:(推论)车主遇到紧急召回通知应先从品牌官方App或市场监管部门渠道核实,不要在陌生链接交出验证码;目前尚无公开数据能确定受害人数或损失总额。
>
> ---
> **Hundreds of thousands of Czechs protest in Prague over media freedom**
> 捷克大规模示威反对政府改变公共电视和广播的经费来源 · [原文](https://www.theguardian.com/world/2026/nov/15/czechia-protest-prague-media-freedom)
>
> 据《卫报》11月15日报道,捷克首都布拉格出现大规模示威,组织者估计有超过35万人参加,反对政府取消公共电视和广播的收视许可费。「公共媒体」是承担新闻和公共服务的电视台、电台;原本由家庭缴纳的专门费用供养,新方案改由政府年度预算拨款,反对者担心掌管预算的官员能借钱影响报道。捷克总理安德烈·巴比什是现任政府负责人,他否认政府想控制媒体,认为示威者夸大了威胁;人数为组织方估计而非独立核定。影响:(推论)争议焦点不是简单的收费方式,而是谁能决定媒体的钱从哪里来,这会影响新闻机构面对政府时能否保持独立。
>
> ---
> **Iran launches drone attacks against US military base in Bahrain**
> 伊朗称向巴林境内美军基地发射无人机,巴林称已拦截 · [原文](https://www.theguardian.com/world/2026/nov/15/iran-launches-drone-attacks-against-us-military-base-in-bahrain)
>
> 据《卫报》11月15日报道,伊朗伊斯兰革命卫队(伊朗的一支军事组织)称向巴林境内的美军防空雷达设施发射六架无人机;巴林当局说无人机被拦截,没有报告人员伤亡。巴林是波斯湾的一个小国,驻有美军基地;「防空雷达」用来发现和跟踪空中的飞机、导弹等目标。前情是美军近几周袭击了伊朗境内目标,伊朗把这次行动称为报复,美伊之间的停战谈判也已陷入僵局。影响:(推论)双方继续互相袭击会增加海湾地区冲突升级的风险,让周边国家的安全和航运更加不确定;伊朗其他未经独立证实的战果说法不应当作事实。

```dataviewjs
// 🌿 生活节奏：北京时间；每日确定安排；信用卡清偿前截图核算，清偿停用后恢复账户余额快照。
const RHYTHM="Profile/习惯打卡.md";
const CASH="Profile/生活费周账.md";
const WEEK_PLAN="Profile/每周计划.md";
// 所有日期使用 Asia/Shanghai 北京时间，周日17:00之后预览下周重点。
const file=app.vault.getAbstractFileByPath(RHYTHM),moneyFile=app.vault.getAbstractFileByPath(CASH),weekFile=app.vault.getAbstractFileByPath(WEEK_PLAN);
const root=dv.container.createEl("div",{cls:"wb-habits"});
let confirmReturnToBalance=false,editingBalance=false;
function changeAccountingMode(text,target,explanation){
  const lines=text.split(/\r?\n/),index=lines.findIndex(x=>x.trim()==="## 记账模式");
  if(index<0)throw Error("找不到记账模式区");
  let end=index+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
  const segment=lines.slice(index+1,end),at=segment.findIndex(x=>/^\s*- 当前\s*\|/.test(x));
  if(at<0)throw Error("没有当前记账模式");
  const current=segment[at].split("|")[1]?.trim();
  if(current!=="信用卡过渡"&&current!=="余额方式")throw Error("未知记账模式");
  if(current===target)return text;
  segment[at]="- 当前 | "+target+" | "+explanation;
  return lines.slice(0,index+1).concat(segment,lines.slice(end)).join("\n");
}
function saveWeeklyBalance(text,sunday,amount,note){
  const lines=text.split(/\r?\n/),start=lines.findIndex(x=>x.trim()==="## 余额快照");
  if(start<0)throw Error("找不到余额快照区");
  let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
  const kept=lines.slice(start+1,end).filter(x=>!new RegExp("^\\s*-\\s*"+sunday+"\\s*\\|\\s*余额\\s*¥").test(x));
  while(kept.length&&kept[kept.length-1]==="")kept.pop();
  return lines.slice(0,start+1).concat(kept,["- "+sunday+" | 余额 ¥"+amount+(note?" | "+note:""),""],lines.slice(end)).join("\n");
}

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
async function render(){
  root.empty();
  if(!file){label(root,"请先同步生活节奏文件。");return;}
  let routine,baseline,practices,weekTasks,dayTasks;
  try{
    if(!weekFile)throw Error("Missing weekly file");
    const [raw,weekly]=await Promise.all([app.vault.read(file),app.vault.read(weekFile)]);
    routine=list(raw,"生活常规");baseline=list(raw,"生活底盘");practices=list(raw,"气质练习");
    weekTasks=list(weekly,"周重点");dayTasks=list(weekly,"确定日期");
  }catch(e){label(root,"生活节奏暂时无法读取，请确认「每周计划」已同步。");return;}
  const cn=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  const nowDate=[cn.year,cn.month,cn.day].join("-"),dateUTC=Date.parse(nowDate+"T00:00:00Z");
  const day=new Date(dateUTC).getUTCDay();
  const title=root.createEl("div",{cls:"wb-reunion-head"});
  title.createEl("span",{cls:"wb-reunion-tag",text:"🌿 生活节奏"});
  const weekMonday=new Date(dateUTC-((day+6)%7)*86400000).toISOString().slice(0,10);
  const previewNext=day===0&&Number(cn.hour)>=17;
  const visibleMonday=previewNext?new Date(Date.parse(weekMonday+"T00:00:00Z")+7*86400000).toISOString().slice(0,10):weekMonday;
  label(root,"今日安排");
  const todayEvents=dayTasks.filter(r=>r[0]===nowDate).map(r=>r.slice(1).join("｜"));
  if(todayEvents.length)todayEvents.forEach(x=>row(root,"",x));
  else label(root,"今天自由安排（周计划中没有写定事项）");
  const focus=weekTasks.filter(r=>r[0]===visibleMonday);
  label(root,previewNext?"下周想做的事":"本周想做的事");
  if(focus.length)focus.slice(0,4).forEach(r=>row(root,r[1]||"",r.slice(2).join("｜")));
  else label(root,(previewNext?"下周":"这周")+"还没有特别安排；想做什么再补充。");
  if(focus.length>4)label(root,"还有 "+(focus.length-4)+" 件在每周计划中。");
  const editLink=root.createEl("a",{text:"编辑每周计划"});
  editLink.href="#";editLink.style.cssText="display:inline-block;padding:5px 0;";
  editLink.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(WEEK_PLAN,"",false);});
  const fold=root.createEl("details");
  fold.style.cssText="margin-top:10px;border-top:1px solid var(--background-modifier-border);padding-top:8px;";
  const summary=fold.createEl("summary",{text:"🌱 生活底盘（优雅 · 健身 · 生活常规）"});
  summary.style.cssText="cursor:pointer;padding:5px 0;opacity:.86;";
  if(practices.length){
    const index=((Math.floor((dateUTC-Date.UTC(2026,10,16))/86400000)%practices.length)+practices.length)%practices.length;
    row(fold,"优雅",practices[index].slice(1).join("｜"));
  }
  baseline.forEach(r=>row(fold,r[0]||"",r.slice(1).join("｜")));
  label(fold,"生活常规（柔性参考）");
  routine.forEach(r=>row(fold,r[0]||"",r.slice(1).join("｜")));
  const finance=root.createEl("div");finance.style.cssText="margin-top:10px;border-top:1px solid var(--background-modifier-border);padding-top:10px;";
  label(finance,"生活记账 · 两阶段");
  if(!moneyFile)label(finance,"账本尚未同步，请先同步 Profile/生活费周账.md。");
  else{
    let cash="";try{cash=await app.vault.read(moneyFile);}catch(e){label(finance,"账本暂时无法读取。");}
    if(cash){
      let mode="";try{mode=list(cash,"记账模式").find(r=>r[0]==="当前")?.[1]||"";}catch(e){mode="";}
      if(mode==="信用卡过渡"){
        label(finance,"当前：信用卡过渡 · 尚未确认已还清");
        label(finance,"每周日19:00（北京时间）将同一张信用卡「全部待还／总欠款」截图发到 ChatGPT。首张建立基线；还款和非消费调整需要核对。");
        let cards=[];try{cards=list(cash,"信用卡核算").filter(r=>/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}$/.test(r[0]||"")).sort((a,b)=>a[0].localeCompare(b[0]));}catch(e){}
        if(cards.length){
          const last=cards[cards.length-1];
          row(finance,"最新截图",last[0]);
          if(last[1])row(finance,"总欠款",last[1]);
          if(last[6])row(finance,"预算内支出",last[6]);
          if(last[7])row(finance,"核对状态",last[7]);
        }else label(finance,"尚未建立第一张信用卡总欠款基线。");
        const toggle=finance.createEl("button",{text:confirmReturnToBalance?"收起切换说明":"已还清并停用信用卡？切换余额记录"});
        toggle.style.cssText="margin-top:8px;padding:6px 10px;cursor:pointer;";
        toggle.addEventListener("click",()=>{confirmReturnToBalance=!confirmReturnToBalance;void render();});
        if(confirmReturnToBalance){
          label(finance,"仅在全部信用卡欠款确实结清、且不再使用该卡后确认。切换只修改 Obsidian 记账方式，不会替你实际还款。");
          const confirm=finance.createEl("button",{text:"确认已结清，恢复每周余额记录"});
          confirm.style.cssText="padding:7px 10px;cursor:pointer;";
          confirm.addEventListener("click",async()=>{
            confirm.disabled=true;
            try{
              const latest=await app.vault.read(moneyFile);
              const updated=changeAccountingMode(latest,"余额方式",nowDate+" 本人确认全部结清并停用信用卡");
              await app.vault.modify(moneyFile,updated);
              confirmReturnToBalance=false;await render();
            }catch(e){confirm.disabled=false;label(finance,"切换失败，请同步后重试。");}
          });
        }
      }else if(mode==="余额方式"){
        label(finance,"当前：余额方式 · 信用卡已停用（由你确认切换）");
        label(finance,"每周只记日常支付账户现在还剩多少；余额不能用来推算本周实际消费。");
        let records=[];try{records=list(cash,"余额快照").filter(r=>/^\d{4}-\d{2}-\d{2}$/.test(r[0]||"")&&/^余额\s*¥/.test(r[1]||"")).sort((a,b)=>a[0].localeCompare(b[0]));}catch(e){}
        const recent=records[records.length-1];if(recent)row(finance,"最近余额",recent[0]+" · "+recent[1]);
        const open=finance.createEl("button",{text:editingBalance?"收起余额记录":"本周还剩多少钱 · 记录"});
        open.style.cssText="padding:7px 10px;margin-top:7px;cursor:pointer;";
        open.addEventListener("click",()=>{editingBalance=!editingBalance;void render();});
        if(editingBalance){
          const sunday=new Date(dateUTC+((7-day)%7)*86400000).toISOString().slice(0,10);
          const existing=records.find(r=>r[0]===sunday);
          label(finance,"本周（截止 "+sunday+"），填你查看时的账户实际余额。");
          const amount=finance.createEl("input");amount.type="text";amount.inputMode="decimal";amount.placeholder="还剩多少钱（元）";
          amount.value=(existing?.[1]?.match(/余额\s*¥\s*(\d+(?:\.\d{1,2})?)/)||[])[1]||"";
          amount.style.cssText="box-sizing:border-box;width:100%;display:block;margin:6px 0;padding:7px;";
          const note=finance.createEl("input");note.type="text";note.maxLength=60;note.placeholder="账户或备注（可选）";
          note.value=existing?.slice(2).join("／")||"";
          note.style.cssText="box-sizing:border-box;width:100%;display:block;margin:6px 0;padding:7px;";
          const save=finance.createEl("button",{text:"保存本周余额"});save.style.cssText="padding:7px 10px;cursor:pointer;";
          save.addEventListener("click",async()=>{
            const val=amount.value.trim();
            if(!/^\d+(?:\.\d{1,2})?$/.test(val)||!Number.isFinite(Number(val))||Number(val)>1e9){label(finance,"请输入有效余额。");return;}
            save.disabled=true;
            try{
              const latest=await app.vault.read(moneyFile);
              if(!list(latest,"记账模式").some(r=>r[0]==="当前"&&r[1]==="余额方式"))throw Error("mode changed");
              const memo=(note.value||"").slice(0,60).replace(/[\r\n|]/g,"／");
              await app.vault.modify(moneyFile,saveWeeklyBalance(latest,sunday,String(Number(val)),memo));
              await render();
            }catch(e){save.disabled=false;label(finance,"保存失败，请同步后重试。");}
          });
        }
      }else label(finance,"记账模式未识别，请查看周账文件。");
    }
  }
  const ledgerLink=finance.createEl("a",{text:"查看信用卡与余额历史"});ledgerLink.href="#";ledgerLink.style.cssText="display:inline-block;margin-top:6px;";
  ledgerLink.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText(CASH,"",false);});
  const annual=root.createEl("a",{text:"本月计划 · 年度生活手帐"});
  annual.href="#";annual.style.cssText="display:inline-block;margin-top:12px;";
  annual.addEventListener("click",e=>{e.preventDefault();app.workspace.openLinkText("Profile/2027年度生活地图.md","",false);});
}
void render();
```

> [!draw] 🎴 今日抽卡
> #### 先分清国家、政府、政党,再判断新闻
> [[Notes/练习/政治学零基础入门-先搭制度框架再读新闻|政治学零基础入门]]
> 1. 国家、政府、政党为什么不能混用？换届后哪个继续存在？
> 2. 看一条新闻时,怎样区分事实、因果解释和价值判断?
> 3. 比较中美政治制度时,除了领导人是谁,还应观察哪两种制度安排?

> [!seed] 🌱 今日延伸
> #### 不必熬通宵,连续六周少睡也会影响胰岛素反应
> [[Concepts/胰岛素抵抗|胰岛素抵抗]]新增一条更贴近日常的实验证据:[事实,已联网核查] Zuraikat等2024年《Diabetes Care》随机交叉试验让38名女性分别经历6周正常睡眠和6周缩短睡眠,后者实际每晚平均少睡1.34小时,空腹胰岛素和HOMA-IR(用空腹血糖与胰岛素估算身体是否「需要更多胰岛素才压得住血糖」的指标)升高,空腹血糖却没有显著变化([原论文](https://pmc.ncbi.nlm.nih.gov/articles/PMC10733650/))。[推论] 血糖数字正常不一定等于胰岛素反应毫无变化;但38人研究不能用来给个人诊断,也不证明少睡就是某人所有代谢问题的原因。

> [!read] 📖 今日一读 · 对撞
> #### 买代表某种身份的衣服,是在表达自己还是逃避行动?
> [[Notes/思考/哲学与自我/身份符号是语言不是裁判-在社会叙事中保留选择权|身份符号是语言,不是裁判]]认为衣服、音乐既可以表达社会身份,也可以给自己带来真实体验;它的来源是2026-11-12用户围绕《Bobos in Paradise》的提问与会话推演,不是已验证的普遍因果规律。[[Notes/个人/动机与改变/买身份符号是在替停下的行动付账-有想做的事时购买欲自己就退|买身份符号是在替停下的行动付账]]则记录了一次老钱风消费后悔,并提出「行动停下时容易用购买补身份」;其来源是2026-10-08用户自述和AI推演,论文核查只支持无力感可能提高对地位商品的支付意愿,不支持「没行动就必定想买」。
>
> > [!note] 📄 库里两边的张力
> > 前一篇说「符号是可以使用的语言,不是必须交出的答卷」;后一篇说「购买欲是灯,灯亮了去查最近有没有自己在推进的事」。同一件衣服,前者允许它是审美表达,后者担心它被当作行动替身。
>
> [事实,已联网核查] Berger与Heath 2007年在《Journal of Consumer Research》报告四项研究:人们在发型、音乐等被用来判断身份的领域,比在肥皂、工具等领域更愿意选择少数人喜欢的选项;有时也会因不想与某群体被看作一类人而改变偏好([研究原文](https://faculty.wharton.upenn.edu/wp-content/uploads/2012/04/Where_Consumers_Diverge.pdf))。这证明身份信号确实影响选择,却没有测量「买东西是不是因为现实行动停了」。
>
> [推论] 两篇真正共享、但都需要防范的前提是:看见一件带身份符号的商品,就能读出购买者内心有没有进展。不能这样倒推。一次买很多不合身的昂贵衣服值得复盘预算和使用情况;额度内买一件确实喜欢且常穿的衣服,不需要先证明自己在努力成为谁。
>
> **落点：** 不给购买欲做人格诊断。先查三个可观察的事实——有没有超预算、穿得舒不舒服、买后是否真在使用;只有当它反复挤占重要计划时,才追问是否在用消费替代行动。

> [!write] 📔 今日日记
>
>
