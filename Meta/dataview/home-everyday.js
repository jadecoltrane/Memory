const wbRenderScope=(()=>{
  const component=dv.component,key=Symbol.for("jade.workbench.render-lifecycle.v1");
  let holder=component[key];
  if(!holder){
    holder={current:null};component[key]=holder;
    component.register(()=>{holder.current?.dispose(false);holder.current=null;if(component[key]===holder)delete component[key];});
  }
  holder.current?.dispose(true);
  const cleanups=new Set();
  const scope={
    active:true,
    register(fn){if(this.active)cleanups.add(fn);else fn(true);},
    registerInterval(id){this.register(()=>clearInterval(id));return id;},
    dispose(rerender){
      if(!this.active)return;
      this.active=false;
      for(const fn of Array.from(cleanups).reverse())try{fn(rerender);}catch(e){console.warn("Home cleanup failed",e);}
      cleanups.clear();
    }
  };
  holder.current=scope;return scope;
})();
// Home 全页双击防护统一入口：延迟加载同一 Dataview view，监听由组件卸载释放。
try {
  await dv.view("Meta/dataview/home-doubletap", {container:dv.container,component:dv.component,path:dv.current()?.file?.path});
} catch (error) {
  console.warn("Home double-tap protection unavailable",error);
}
// 🌿 生活节奏：月度方向、近期书签；近期书签自动呈现已有笔记，不推断进步结论。
const MONTH_GOAL_SOURCE="Profile/规划/2027年度生活地图.md";
const WEEK_PLAN_SOURCE="Profile/规划/每周计划.md";
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
// 北京时间今天所在的周一（YYYY-MM-DD）。
function mondayOf(dateStr){
  const d=new Date(dateStr+"T00:00:00Z");
  const back=(d.getUTCDay()+6)%7;
  return new Date(d.getTime()-back*86400000).toISOString().slice(0,10);
}
function overlaps(monday,whichMonth){
  if(!validDate(monday))return false;
  const start=Date.parse(whichMonth+"-01T00:00:00Z"),last=Date.UTC(Number(whichMonth.slice(0,4)),Number(whichMonth.slice(5)),0);
  const at=Date.parse(monday+"T00:00:00Z");return at<=last&&at+6*86400000>=start;
}
// 日记按行拆句：剥掉每行行首“- ”、去掉多余空白，返回 {date, sentences:[...]}，
// Home 里每个日期一行、取前 2 句用“ · ”连接，不再把多条拼成一行冒出“ - ”。
function diaryParts(text,prefix){
  const found=[],matches=[...text.matchAll(/^## (\d{4}-\d{2}-\d{2})\s*$/gm)];
  for(let i=0;i<matches.length;i++){
    const d=matches[i][1];if(!d.startsWith(prefix))continue;
    const section=text.slice(matches[i].index+matches[i][0].length,i+1<matches.length?matches[i+1].index:text.length);
    const sentences=section.split(/\r?\n/).map(s=>s.replace(/^\s*-\s+/,"").replace(/\s+/g," ").trim()).filter(Boolean);
    if(sentences.length)found.push({date:d,sentences});
  }
  return found;
}
// 每个可见/编辑视图各自管理生活卡，避免共用 workspace-leaf 的隐藏视图抢走根节点。
// Obsidian 可能先执行 DataviewJS、随后才把容器接入 DOM，不能用 isConnected 阻止首次渲染。
// 在当前容器创建生活卡，避免复用其他视图的 DOM。
const rhythmRegistry=window.__jadeWorkbenchRhythmRoots||
  (window.__jadeWorkbenchRhythmRoots=new WeakMap());
const lifeContainer=dv.container;
for(const child of [...lifeContainer.children])if(child.classList.contains("wb-habits"))child.remove();
const root=dv.container.createEl("div",{cls:"wb-habits"});
const everydayBody=root.createEl("div",{cls:"wb-everyday-body"});
const lifeBody=everydayBody.createEl("div",{cls:"wb-everyday-main"});
// 总卡及页签为稳定节点；重新读取生活数据时只重画月度方向。
const lifeCore=lifeBody.createEl("div",{cls:"wb-life-core wb-life-mockup-layout wb-life-tabbed"});
const recentSlot=lifeCore.createEl("div",{cls:"wb-life-quick-slot"});
const resetLifeBody=()=>{for(const child of Array.from(lifeCore.children))if(child!==recentSlot)child.remove();};
lifeCore.createEl("div",{cls:"wb-rhythm-loading",text:"正在加载今日概览…",attr:{"aria-live":"polite"}});
// 月度/年度看板各占一排，单独放在生活总卡下面，不再塞进总卡里。
const boardsCore=lifeBody.createEl("div",{cls:"wb-boards"});
boardsCore.createEl("div",{cls:"wb-rhythm-loading",text:"正在加载看板…",attr:{"aria-live":"polite"}});
const rhythmInstance={root};
rhythmRegistry.set(lifeContainer,rhythmInstance);
const rhythmActive=()=>wbRenderScope.active&&rhythmRegistry.get(lifeContainer)===rhythmInstance;
wbRenderScope.register(()=>{
  if(rhythmRegistry.get(lifeContainer)===rhythmInstance){
    rhythmRegistry.delete(lifeContainer);
    root.remove();
  }
});
// EVERYDAY 唯一近期入口实例；直接在稳定插槽内创建，不从其他 Dataview 块移动节点。
(() => {
const open = (path) => app.workspace.openLinkText(path, "/", false);
// 同上:文件夹源对大小写敏感,靠不住,统一用小写前缀比
const pagesIn = (top) => {
  const prefix = top.toLowerCase() + "/";
  return dv.pages().where((p) => p.file.path.toLowerCase().startsWith(prefix));
};
const worksPages=()=>pagesIn("Works").where(p=>p.file.name.replace(/\.md$/i,"").toLowerCase()!=="readme").array();

// 创建日期取自 frontmatter，避免文件同步时间改变「最新笔记」的排序。
const ctimeOf = (pg) => pg.created?.ts ?? (pg.created ? new Date(String(pg.created)).getTime() : 0);
const mtimeOf = (pg) => pg.file.mtime?.ts ?? 0;
// 「最新笔记」按 created 倒序取最新的 8 篇,不设时间窗口:按窗口算的话,
// 安静的一周数字是 0、面板是空的;按条数截,点开总能看到最近写了什么。
// 只要 8 篇、不要「展开全部」——取够 8 篇正好等于 renderRows 的默认上限,按钮就不会出现
const LATEST_LIMIT = 8;
const latestPages = () => [...pagesIn("Notes").array(), ...worksPages()]
  .filter(pg => ctimeOf(pg) > 0)
  .sort((a, b) => ctimeOf(b) - ctimeOf(a))
  .slice(0, LATEST_LIMIT);
const fmt = (ms) => {
  if (!ms) return "";
  const d = new Date(ms);
  return `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// 固定最多8条，不提供展开全部，也不增加内部滚动。
const renderRows = (host, arr, rightOf) => {
  if (!arr.length) { host.createEl("div", { cls: "wb-panel-empty", text: "还没有内容" }); return; }
  const listEl = host.createEl("div",{cls:"wb-recent-list"});
  for (const pg of arr.slice(0,8)) {
    const row = listEl.createEl("div", { cls: "wb-panel-row", attr: {"data-note-path":pg.file.path} });
    row.createEl("span", { cls: "wb-panel-row-title", text: pg.file.name });
    row.createEl("span", { cls: "wb-panel-row-date", text: rightOf(pg) });
    row.onclick = () => open(pg.file.path);
  }
};

const latestPanel = (host) => renderRows(host, latestPages(), (pg) => fmt(ctimeOf(pg)));
// 打开页签时比较北京时间日期，跨午夜沿用正确的编辑记录。
const beijingDate = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
});
const beijingTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const getEditedToday = () => {
  const today = beijingDate.format(Date.now());
  return [...pagesIn("Notes").array(), ...pagesIn("Concepts").array(), ...worksPages()]
    .filter(pg => mtimeOf(pg) > 0 && beijingDate.format(mtimeOf(pg)) === today)
    .sort((a, b) => mtimeOf(b) - mtimeOf(a));
};
const recentPanel = (host) => {
  const editedToday = getEditedToday();
  if (!editedToday.length) {
    host.createEl("div", { cls: "wb-panel-empty", text: "今天还没动过任何一条" });
    return;
  }
  renderRows(host, editedToday, pg => beijingTime.format(mtimeOf(pg)));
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
  const listEl = host.createEl("div",{cls:"wb-recent-list"});
  for (const f of files) {
    const row = listEl.createEl("div", { cls: "wb-panel-row", attr: {"data-note-path":f.path} });
    row.createEl("span", { cls: "wb-panel-row-title", text: f.basename });
    // 右列给顶层文件夹:这份列表没有打开时刻,编辑时间又会把"看过"误读成"改过"
    row.createEl("span", { cls: "wb-panel-row-date", text: f.path.split("/").length > 1 ? f.path.split("/")[0] : "" });
    row.onclick = () => open(f.path);
  }
};


const recentSection=recentSlot.createEl("div",{cls:"wb-recent-section wb-recent-native"});
const recentLinks=recentSection.createEl("div",{cls:"wb-recent-tools"});
const panel=recentSection.createEl("div",{cls:"wb-panel"});
panel.hidden=true;
// 当月为默认页；固定页签不滑动、不播放切换动画。
let activeCard=null;
const monthTab=recentLinks.createEl("div",{cls:"wb-recent-link wb-month-return is-active",attr:{role:"button",tabindex:"0","aria-label":"返回当月计划","aria-pressed":"true",title:"当月计划"}});
const monthLabel=monthTab.createEl("span",{cls:"wb-lbl"});
const monthNumber=monthLabel.createEl("span",{cls:"wb-month-number"});
monthLabel.createEl("span",{text:"月"});
const refreshMonthLabel=()=>{
  const month=new Intl.DateTimeFormat("zh-CN",{timeZone:"Asia/Shanghai",month:"numeric"}).format(new Date()).replace(/月$/,"");
  monthNumber.setText(month);
  monthTab.setAttribute("title",month+"月计划");
  monthTab.setAttribute("aria-label","返回"+month+"月计划");
};
refreshMonthLabel();
const syncMonthTab=()=>{
  monthTab.classList.toggle("is-active",!activeCard);
  monthTab.setAttribute("aria-pressed",String(!activeCard));
};
const showMonth=()=>{
  if(activeCard){activeCard.classList.remove("is-active");activeCard.setAttribute("aria-expanded","false");}
  activeCard=null;rhythmInstance.refreshRecent=null;
  panel.hidden=true;panel.inert=true;panel.innerHTML="";
  syncMonthTab();
};
monthTab.addEventListener("click",showMonth);
monthTab.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();showMonth();}});
const panelEvent="jade-home-panel-open";
const panelDoc=dv.container.ownerDocument;
const panelView=node=>node?.closest?.(".markdown-preview-view.workbench, .markdown-source-view.workbench");
const closeOther=event=>{
  // 本组的页签切换不应触发自身的关闭监听，仅响应其他面板事件。
  if(!activeCard||!panelView(event.target)||panelView(event.target)!==panelView(panel)||recentSection.contains(event.target))return;
  showMonth();
};
panelDoc.addEventListener(panelEvent,closeOther);
wbRenderScope.register(()=>{panelDoc.removeEventListener(panelEvent,closeOther);});
// 跨日重绘时更新月份文字；不销毁页签节点。
rhythmInstance.refreshMonthLabel=refreshMonthLabel;

const addTab = (icon, num, lbl, render, footerLabel=lbl, extraCls="", footerAction=null) => {
  const card = recentLinks.createEl("div", { cls: extraCls ? "wb-recent-link " + extraCls : "wb-recent-link" });
  card.setAttribute("role", "button");card.tabIndex = 0;
  card.setAttribute("aria-expanded", "false");
  {
    const name = num === null ? lbl : lbl + " " + String(num);
    card.setAttribute("aria-label", name);
    card.setAttribute("title", name);
    if(icon)card.createEl("span", { cls: "wb-num", text: icon, attr: { "aria-hidden": "true" } });
    const label = card.createEl("span", { cls: "wb-lbl" });
    label.createEl("span", { cls: "wb-recent-label-full", text: lbl });
    label.createEl("span", { cls: "wb-recent-label-short", text: ({"最新笔记":"最新","今日编辑":"今日"})[lbl] ?? lbl, attr: {"aria-hidden":"true"} });
  }
  const drawPanel=()=>{
    const next=panel.ownerDocument.createElement("div");
    render(next);
    const foot=next.createEl("div",{cls:"wb-meta-title wb-recent-footer"});
    if(footerAction){
      const btn=foot.createEl("button",{cls:"wb-recent-footer-link wb-link-chevron",text:(icon?icon+" ":"")+footerLabel,attr:{type:"button","aria-label":"打开"+footerLabel+"原文"}});
      btn.addEventListener("click",footerAction);
    }else{
      foot.setText((icon?icon+" ":"")+footerLabel);
    }
    if(panel.innerHTML!==next.innerHTML)panel.replaceChildren(...next.children);
  };
  const toggle = () => {
    if (activeCard === card) {showMonth();return;}
    if (activeCard) {activeCard.classList.remove("is-active");activeCard.setAttribute("aria-expanded", "false");}
    card.dispatchEvent(new CustomEvent(panelEvent,{bubbles:true}));
    activeCard = card;
    syncMonthTab();
    card.classList.add("is-active");card.setAttribute("aria-expanded", "true");
    panel.hidden=false;panel.inert=false;
    rhythmInstance.refreshRecent=drawPanel;drawPanel();
  };
  card.addEventListener("click", toggle);
  card.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {e.preventDefault();toggle();}
  });
  return card;
};


addTab("", null, "最新笔记", latestPanel);
addTab("", null, "最近", viewedPanel, "最近浏览");
addTab("", null, "今日编辑", recentPanel);
})();

function list(text,section){
  const lines=text.split(/\r?\n/),start=lines.findIndex(s=>s.trim()==="## "+section);
  if(start<0)throw Error("缺少栏目："+section);
  let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
  return lines.slice(start+1,end).filter(s=>/^\s*-\s+/.test(s)).map(s=>s.replace(/^\s*-\s+/,"").split("|").map(x=>x.trim()));
}
function label(parent,text){
  return parent.createEl("div",{cls:"wb-rhythm-loading",text});
}
let lastRenderedDate=null,renderSerial=0,planInputs=null;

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
async function render(indexRefresh=false){
  const thisRender=++renderSerial;
  if(!rhythmActive())return;
  const lookup=path=>app.vault.getAbstractFileByPath(path);
  const monthGoalFile=lookup(MONTH_GOAL_SOURCE);
  const weekFile=lookup(WEEK_PLAN_SOURCE);
  const optional=file=>file?app.vault.read(file).catch(e=>{if(planInputs)throw e;return null;}):null;
  const cn=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  const nowDate=[cn.year,cn.month,cn.day].join("-");
  const monthKey=nowDate.slice(0,7);
  const diaryFile=lookup("Diary/"+cn.year+"/"+monthKey+".md");
  let monthText,weekText,diaryText,nextInputs;
  try{
    [monthText,weekText,diaryText]=await Promise.all([optional(monthGoalFile),optional(weekFile),optional(diaryFile)]);
    if(thisRender!==renderSerial||!rhythmActive())return;
    nextInputs=[monthGoalFile,monthText,weekFile,weekText,diaryFile,diaryText,nowDate];
    if(indexRefresh&&planInputs&&nextInputs.every((value,i)=>value===planInputs[i])){
      return;
    }
  }catch(e){
    if(thisRender===renderSerial&&rhythmActive()){
      if(!planInputs){
        resetLifeBody();
        boardsCore.replaceChildren();
        label(boardsCore,"月度方向暂时无法读取，请确认年度生活地图已同步。");
      }else if(!indexRefresh)new Notice("月度方向暂时无法刷新，请检查同步后重试。",2200);
    }
    console.warn("Home 生活节奏读取失败",e);
    return;
  }
  // 在离屏容器构建当月看板，旧卡及近期页签一直保留到全部初始读取完成。
  const draft=lifeCore.ownerDocument.createElement("div");
  // 月度层只保留一个方向。
  let goals={main:""},readable=false;
  if(monthText!==null){
    try{
      goals=parseMonthlyGoal(list(monthText,"月度目标"),monthKey);
      readable=true;
    }catch(e){}
  }
  if(thisRender!==renderSerial||!rhythmActive())return;
  // 当月看板（纯 A）：筛选项下面直接嵌当月完整内容——本月方向、本周重点、本月安排、月度回望摘要。
  // 年度只留右上角一行小链接。整块不是月度页的照搬：不带月份切换、不带财务摘要。
  const block=draft.createEl("div",{cls:"wb-month-block"});
  const openMonthBoard=()=>{app.workspace.openLinkText("Profile/规划/月度生活看板.md","",false);};
  const openYearMap=()=>{app.workspace.openLinkText("Profile/规划/2027年度生活地图.md","",false);};
  const head=block.createEl("div",{cls:"wb-month-block-head"});
  const monthTag=head.createEl("span",{cls:"wb-board-tag",text:String(Number(cn.month))+"月",attr:{role:"link",tabindex:"0","aria-label":"打开"+Number(cn.month)+"月月度看板",title:"进入月度看板"}});
  monthTag.addEventListener("click",openMonthBoard);
  monthTag.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openMonthBoard();}});
  const yearLink=head.createEl("a",{cls:"wb-month-block-year",attr:{href:"#","aria-label":"打开年度生活地图",title:"打开年度生活地图"}});
  yearLink.setText("年度地图 ›");
  yearLink.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();openYearMap();});
  const sec=(labelText)=>{
    const s=block.createEl("section",{cls:"wb-month-sec"});
    s.createEl("div",{cls:"wb-month-sec-label",text:labelText});
    return s;
  };
  const row=(parent,text,dim=false)=>{
    return parent.createEl("div",{cls:"wb-month-sec-row"+(dim?" wb-month-sec-empty":""),text});
  };
  // 结构化行：日期、类型胶囊、正文分开成独立节点，不再拼成“· 日期 · 类型 · 正文”一整串。
  const structRow=(parent,dateText,typeText,bodyText)=>{
    const r=parent.createEl("div",{cls:"wb-month-sec-row"});
    if(dateText)r.createEl("span",{cls:"wb-month-sec-date",text:dateText});
    if(typeText)r.createEl("span",{cls:"wb-month-type",text:typeText});
    r.createEl("span",{cls:"wb-month-sec-text",text:bodyText});
    return r;
  };
  // 一、本月方向：微条一行，不单开节标题；空态只写“本月留白中”。
  const dirEl=block.createEl("div",{cls:"wb-month-dir"+(goals.main?"":" wb-month-dir-empty")});
  dirEl.setText(goals.main||(readable?"本月留白中":"月度方向数据暂时无法读取。"));
  // 二、本周重点：只取本周一那组周重点。
  const weekSec=sec("本周重点");
  weekSec.classList.add("wb-month-sec-focus");
  let weekRows=[];
  try{weekRows=list(weekText||"","周重点");}catch(e){}
  const thisMonday=mondayOf(nowDate);
  const thisWeek=weekRows.filter(r=>r[0]===thisMonday);
  if(thisWeek.length){
    thisWeek.forEach(r=>structRow(weekSec,null,r[1]||"计划",r.slice(2).join("／")));
  }else{
    row(weekSec,"本周还没有写重点。",true);
  }
  // 三、本月安排：当月已确定日期＋除本周外的跨月周重点，最多 8 条。
  const planSec=sec("本月安排");
  planSec.classList.add("wb-month-sec-bar");
  let dateRows=[];
  try{dateRows=list(weekText||"","确定日期");}catch(e){}
  const fixed=dateRows.filter(r=>validDate(r[0])&&r[0].startsWith(monthKey+"-"));
  // 跨月周重点只留仍在延续的项：已过去的一次性事项不带入本月；
  // 持续项的显示日期改为该周落在本月内的第一天，不留上月日期。
  const monthStart=monthKey+"-01";
  const otherWeeks=weekRows.filter(r=>{
    if(!overlaps(r[0],monthKey)||r[0]===thisMonday)return false;
    if((r[1]||"")==="一次"&&r[0]<monthStart)return false;
    return true;
  });
  const planRows=[
    ...otherWeeks.map(r=>({date:(r[0]<monthStart?monthStart:r[0]).slice(5),type:r[1]||"计划",body:r.slice(2).join("／")})),
    ...fixed.map(r=>({date:r[0].slice(5),type:null,body:r.slice(1).join("／")}))
  ];
  if(planRows.length){
    planRows.slice(0,8).forEach(p=>structRow(planSec,p.date,p.type,p.body));
    if(planRows.length>8)row(planSec,"还有更多安排在每周计划中。",true);
  }else{
    row(planSec,"这个月还没有写下具体安排，可以留白。",true);
  }
  // 四、月度回望抽屉：卡内微灰内嵌区；每个日期一行，左日期、右取前 2 句用“ · ”连接（CSS 限 2 行）。
  const reviewSec=block.createEl("section",{cls:"wb-month-sec wb-month-review wb-month-sec-bar"});
  reviewSec.createEl("div",{cls:"wb-month-sec-label",text:"月度回望"});
  let monthReview="";
  try{
    const found=list(monthText||"","月度回顾").find(r=>r[0]===monthKey);
    monthReview=(found?.[1]||"").trim();
  }catch(e){}
  if(monthReview){
    row(reviewSec,monthReview);
  }else{
    const days=diaryParts(diaryText||"",monthKey);
    if(days.length){
      days.slice(-3).forEach(d=>{
        const r=reviewSec.createEl("div",{cls:"wb-month-review-row"});
        r.createEl("span",{cls:"wb-month-review-date",text:d.date.slice(5)});
        r.createEl("span",{cls:"wb-month-review-text",text:d.sentences.slice(0,2).join(" · ")});
      });
    }else{
      row(reviewSec,"本月尚未结束，完整月度回望会在下月初整理。",true);
    }
  }
  // 抽屉底部右侧进完整月度看板。
  const more=reviewSec.createEl("a",{cls:"wb-month-block-more",attr:{href:"#","aria-label":"打开完整月度看板",title:"打开完整月度看板"}});
  more.setText("查看完整月度看板 ›");
  more.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();openMonthBoard();});

  if(thisRender!==renderSerial||!rhythmActive())return;
  // 同一同步提交内保留稳定页签、替换已完整构建的栏目；不主动写 scrollTop。
  resetLifeBody();
  boardsCore.replaceChildren(...draft.children);

  planInputs=nextInputs;
  lastRenderedDate=nowDate;
  rhythmInstance.refreshMonthLabel?.();
}
// 每分钟轻量检查北京时间日期；跨日重新渲染。
wbRenderScope.registerInterval(setInterval(()=>{
  if(!rhythmActive()||!lastRenderedDate)return;
  const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{
    timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"
  }).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  if([parts.year,parts.month,parts.day].join("-")!==lastRenderedDate)void render().catch(reportRenderError);
},60000));
function reportRenderError(error){
  if(rhythmActive()&&!planInputs){
    resetLifeBody();
    boardsCore.replaceChildren();
    label(lifeCore,"今日概览暂时无法显示，请重新打开首页。");
  }
  console.warn("Home 生活节奏渲染失败",error);
}
void render().catch(reportRenderError);
// DataviewJS 的默认刷新会先清空输出。当前阅读实例直接更新已挂载的生活卡。
const component=dv.component,sourcePath=dv.current()?.file?.path;
if(sourcePath==="Home.md"&&component?.container===lifeContainer&&typeof component.script==="string"&&typeof component.render==="function"){
  const original=component.render,script=component.script,own=Object.getOwnPropertyDescriptor(component,"render");
  const refresh=function(...args){
    if(!component.settings?.enableDataviewJs||component.script!==script||!rhythmActive()||
      root.parentNode!==lifeContainer||!lifeContainer.closest(".markdown-preview-view.workbench")){restore();return original.apply(this,args);}
    rhythmInstance.refreshRecent?.();
    return render(true).catch(reportRenderError);
  };
  const restore=()=>{
    if(component.render!==refresh)return;
    if(own)Object.defineProperty(component,"render",own);else delete component.render;
  };
  if(Reflect.set(component,"render",refresh))wbRenderScope.register(restore);
}
