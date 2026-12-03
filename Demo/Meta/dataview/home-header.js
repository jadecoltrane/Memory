// Home 全页双击防护统一入口：延迟加载同一 Dataview view，监听由组件卸载释放。
try {
  await dv.view("Meta/dataview/home-doubletap", {container:dv.container,component:dv.component,path:dv.current()?.file?.path});
} catch (error) {
  console.warn("Home double-tap protection unavailable",error);
}
// dv.pages() 读内存索引不重新扫盘;面板一律走 renderRows 默认 8 条上限,笔记再多也不会一次性铺出几百个 DOM 节点
const open = (path) => {if(typeof path==="string"&&path.startsWith("Demo/"))app.workspace.openLinkText(path, "Demo/Home.md", false);};
const openGraph = () => new Notice("演示模式不打开全库图谱，以保护私人笔记。");
// 同上:文件夹源对大小写敏感,靠不住,统一用小写前缀比
const pagesIn = (top) => {
  const prefix = "demo/" + top.toLowerCase() + "/";
  return dv.pages().where((p) => p.file.path.toLowerCase().startsWith(prefix));
};
let notes,concepts,works,edges;
const refreshHeaderData=()=>{
  notes=pagesIn("Notes");concepts=pagesIn("Concepts");
  works=pagesIn("Works").where(p=>p.file.name.replace(/\.md$/i,"").toLowerCase()!=="readme");
  const all=[...notes.array(),...concepts.array()];
  edges=all.reduce((n, pg) => n + Array.from(pg.file.outlinks||[]).filter(l=>String(l.path).startsWith("Demo/")).length, 0);
};
refreshHeaderData();
const mtimeOf = (pg) => pg.file.mtime?.ts ?? 0;
const beijingClock = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "numeric", day: "numeric",
  weekday: "short", hour: "numeric", hourCycle: "h23",
});
const beijingParts = (time) => Object.fromEntries(beijingClock.formatToParts(time).map(({ type, value }) => [type, value]));
const shortDate = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Shanghai", month: "2-digit", day: "2-digit" });
const fmt = (ms) => ms ? shortDate.format(ms).replace("/", "-") : "";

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
const NOTES_BASE_PATH = "Demo/Meta/笔记数据库.base";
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
  const notReadme = q(`file.path != "Demo/Works/README.md"`);
  pushView("全部笔记", ["or:", `  - ${q(`file.inFolder("Demo/Notes")`)}`, "  - and:", `      - ${q(`file.inFolder("Demo/Works")`)}`, `      - ${notReadme}`]);
  for (const [name] of catGroups) {
    if (name === WORKS_CAT) { pushView(name, ["and:", `  - ${q(`file.inFolder("Demo/Works")`)}`, `  - ${notReadme}`]); continue; }
    const filterExpr = name === "未分类" ? `file.folder == "Demo/Notes"` : `file.inFolder("Demo/Notes/${name}")`;
    pushView(name, ["and:", `  - ${q(filterExpr)}`]);
  }
  await app.vault.adapter.write(NOTES_BASE_PATH, lines.join("\n") + "\n");
};

const notesPanel = (host) => {
  const groups = new Map();
  for (const pg of notes) {
    const seg = pg.file.folder.split("/");
    const cat = seg.length > 2 ? seg[2] : "未分类";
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
    const { year, month, day } = beijingParts(Date.now());
    let seed = Date.UTC(Number(year), Number(month) - 1, Number(day)) / 86400000;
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
    card.createEl("div", { cls: "wb-cat-num", text: String(Array.from(pg.file.inlinks||[]).filter(l=>String(l.path).startsWith("Demo/")).length) });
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

// 问候与横排统计留在刊头；近期入口由 EVERYDAY 自己渲染，不跨块搬运。
// Dataview 重新执行时，不在同一个嵌入容器重复保留快捷入口和面板。
for(const old of dv.container.querySelectorAll(".wb-quicknav, .wb-panel"))old.remove();
const quickNav = dv.container.createEl("div", { cls: "wb-quicknav" });
const masthead = quickNav.createEl("div", { cls: "wb-infobar" });
const left = masthead.createEl("div", { cls: "wb-info-left" });
const greetEl = left.createEl("div", { cls: "wb-greet" });
const dateEl = left.createEl("div", { cls: "wb-date" });
const tickDate = () => {
  const { year, month, day, weekday, hour } = beijingParts(Date.now());
  const h = Number(hour);
  const greeting = h < 5 ? "夜深了" : h < 11 ? "早安" : h < 13 ? "午安" : h < 18 ? "下午好" : "晚上好";
  const greetText = greeting + "，Mia";
  const dateText = `${year} 年 ${month} 月 ${day} 日 · ${weekday}`;
  if (greetEl.textContent !== greetText) greetEl.setText(greetText);
  if (dateEl.textContent !== dateText) dateEl.setText(dateText);
};
const clockKey = Symbol.for("jade.home.masthead.clock");
let clock = dv.component[clockKey];
if (!clock) {
  clock = dv.component[clockKey] = { tickDate };
  dv.component.registerInterval(setInterval(() => clock.tickDate(), 15000));
  dv.component.register(() => { delete dv.component[clockKey]; });
}
clock.tickDate = tickDate;
tickDate();
const headerTools = quickNav.createEl("div", { cls: "wb-header-tools" });
const bar = headerTools.createEl("div", { cls: "wb-cards" });
const headerPanel = dv.container.createEl("div", { cls: "wb-panel" });
headerPanel.hidden = true;
const panel = headerPanel;
let panelMotion=null;
const panelReduced=()=>Boolean(panel.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
const panelState=()=>panel.hidden?{height:"0px",marginTop:"0px",opacity:"0"}:{
  height:getComputedStyle(panel).height,marginTop:getComputedStyle(panel).marginTop,opacity:getComputedStyle(panel).opacity
};
const animatePanel=(from,to,closing)=>{
  const finish=()=>{if(closing&&!activeCard){panel.hidden=true;panel.innerHTML="";}panel.inert=Boolean(closing&&!activeCard);};
  if(panelReduced()||typeof panel.animate!=="function"||!panel.isConnected){finish();return;}
  try{
    const anim=panel.animate([{...from,clipPath:"inset(0)"},{...to,clipPath:"inset(0)"}],{duration:250,easing:"cubic-bezier(.2,.7,.2,1)",fill:"both"});
    panelMotion=anim;
    anim.finished.then(()=>{if(panelMotion===anim){finish();panelMotion=null;anim.cancel();}},()=>{});
  }catch(_){finish();}
};

let activeCard = null;
const panelEvent="demo-home-panel-open";
const panelDoc=dv.container.ownerDocument;
const panelView=node=>node?.closest?.(".markdown-preview-view.workbench, .markdown-source-view.workbench");
const closeOther=event=>{
  if(!activeCard||!panelView(event.target)||panelView(event.target)!==panelView(panel)||panel.contains(event.target)||activeCard===event.target)return;
  if(panelMotion){panelMotion.cancel();panelMotion=null;}
  activeCard.classList.remove("is-active");activeCard.setAttribute("aria-expanded","false");activeCard=null;
  panel.hidden=true;panel.inert=true;panel.innerHTML="";
};
panelDoc.addEventListener(panelEvent,closeOther);
dv.component.register(()=>{panelDoc.removeEventListener(panelEvent,closeOther);panelMotion?.cancel();});
// 本地内联 SVG：三种线性图标共用 currentColor，不依赖外部图片或插件。
const statIconPaths = {
  book: ["M4 19.5A2.5 2.5 0 0 1 6.5 17H20", "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z","M8 6h8"],
  bulb: ["M9 18h6", "M10 22h4", "M9 14c0-1.5-1-2-2-3a7 7 0 1 1 10 0c-1 1-2 1.5-2 3v1H9Z"],
  link: ["M10 13a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.5 1.5", "M14 11a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.5-1.5"],
};
const appendStatIcon = (card, icon) => {
  const host = card.createEl("span", { cls: "wb-quick-icon", attr: { "aria-hidden": "true" } });
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  for (const [key, value] of Object.entries({ viewBox:"0 0 24 24", fill:"none", stroke:"currentColor", "stroke-width":"1.65", "stroke-linecap":"round", "stroke-linejoin":"round", focusable:"false" })) svg.setAttribute(key,value);
  for (const d of statIconPaths[icon]) { const path = document.createElementNS(ns,"path"); path.setAttribute("d",d); svg.appendChild(path); }
  host.appendChild(svg);
};
const setQuickIcon = (card, icon, lbl, num = null) => {
  const name = num === null ? lbl : lbl + " " + String(num);
  card.setAttribute("aria-label", name);
  card.setAttribute("title", name);
  appendStatIcon(card, icon);
  if (num !== null) card.createEl("span", { cls: "wb-num", text: String(num), attr: { "aria-hidden": "true" } });
};
const addTab = (icon, num, lbl, render) => {
  const card = bar.createEl("div", { cls:"wb-card" });
  card.setAttribute("role","button");card.tabIndex=0;
  card.setAttribute("aria-expanded","false");
  setQuickIcon(card,icon,lbl,num);
  const toggle=()=>{
    const from=panelState();
    if(panelMotion){panelMotion.cancel();panelMotion=null;}
    if(activeCard===card){
      activeCard=null;card.classList.remove("is-active");card.setAttribute("aria-expanded","false");
      panel.inert=true;animatePanel(from,{height:"0px",marginTop:"0px",opacity:"0"},true);return;
    }
    if(activeCard){activeCard.classList.remove("is-active");activeCard.setAttribute("aria-expanded","false");}
    card.dispatchEvent(new CustomEvent(panelEvent,{bubbles:true}));
    activeCard=card;card.classList.add("is-active");card.setAttribute("aria-expanded","true");
    panel.innerHTML="";panel.hidden=false;panel.inert=false;render(panel);
    animatePanel({...from,opacity:from.height==="0px"?"0":".65"},panelState(),false);
  };
  card.addEventListener("click",toggle);
  card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle();}});
  return card;
};
const notesCard=addTab("book", notes.length + works.length, "笔记", notesPanel);
const conceptsCard=addTab("bulb", concepts.length, "概念", conceptsPanel);

// 双链不展开页内面板,直接跳转 Obsidian 原生图谱——图谱是独立可视化,塞进小面板意义不大
const linksCard = bar.createEl("div", { cls: "wb-card" });
linksCard.setAttribute("role", "button");linksCard.tabIndex = 0;
setQuickIcon(linksCard, "link", "双链", edges);
linksCard.onclick = openGraph;
linksCard.addEventListener("keydown", e => {if (e.key === "Enter" || e.key === " ") {e.preventDefault();openGraph();}});
 // 阅读索引刷新只更新真实计数，保留已打开的面板和输入；下一次打开读取最新索引。
{
  const component=dv.component,container=dv.container;
  if(component?.container===container&&typeof component.script==="string"&&typeof component.render==="function"){
    const original=component.render,script=component.script,own=Object.getOwnPropertyDescriptor(component,"render");
    const updateCount=(card,n,label)=>{
      const value=String(n),name=label+" "+value,number=card.querySelector(".wb-num");
      if(number&&number.textContent!==value)number.setText(value);
      if(card.getAttribute("aria-label")!==name)card.setAttribute("aria-label",name);
      if(card.title!==name)card.title=name;
    };
    const refresh=function(...args){
      if(!component.settings?.enableDataviewJs||component.script!==script||quickNav.parentNode!==container||
        !container.closest(".markdown-preview-view.workbench")){restore();return original.apply(this,args);}
      try{
        refreshHeaderData();tickDate();
        updateCount(notesCard,notes.length+works.length,"笔记");
        updateCount(conceptsCard,concepts.length,"概念");
        updateCount(linksCard,edges,"双链");
      }catch(e){console.warn("Home 刊头刷新失败，保留当前内容",e);}
      return Promise.resolve();
    };
    const restore=()=>{
      if(component.render!==refresh)return;
      if(own)Object.defineProperty(component,"render",own);else delete component.render;
    };
    if(Reflect.set(component,"render",refresh))component.register(restore);
  }
}
