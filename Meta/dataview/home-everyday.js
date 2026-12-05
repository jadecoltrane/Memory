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
const MONTH_GOAL_SOURCE="Profile/2027年度生活地图.md";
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

// 快捷入口用圆润线性图标，与刊头统计同一套描边风格，不再用 Emoji。
const tabIconPaths = {
  sprout: ["M12 21v-8", "M12 13c0-3.5 2.5-6 6-6 0 3.5-2.5 6-6 6Z", "M12 13c0-3.5-2.5-6-6-6 0 3.5 2.5 6 6 6Z"],
  eye: ["M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z", "M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"],
  pencil: ["M16.8 3.8a2.3 2.3 0 0 1 3.4 3.4L8.5 18.9 4 20l1.1-4.5Z", "M14.5 6.1l3.4 3.4"],
};
const appendTabIcon = (host, key) => {
  const wrap = host.createEl("span", { cls: "wb-num", attr: { "aria-hidden": "true" } });
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.65", "stroke-linecap": "round", "stroke-linejoin": "round", focusable: "false" })) svg.setAttribute(k, v);
  for (const d of tabIconPaths[key]) { const p = document.createElementNS(ns, "path"); p.setAttribute("d", d); svg.appendChild(p); }
  wrap.appendChild(svg);
};
const addTab = (icon, num, lbl, render, footerLabel=lbl, extraCls="", footerAction=null) => {
  const card = recentLinks.createEl("div", { cls: extraCls ? "wb-recent-link " + extraCls : "wb-recent-link" });
  card.setAttribute("role", "button");card.tabIndex = 0;
  card.setAttribute("aria-expanded", "false");
  {
    const name = num === null ? lbl : lbl + " " + String(num);
    card.setAttribute("aria-label", name);
    card.setAttribute("title", name);
    appendTabIcon(card, icon);
    const label = card.createEl("span", { cls: "wb-lbl" });
    label.createEl("span", { cls: "wb-recent-label-full", text: lbl });
    label.createEl("span", { cls: "wb-recent-label-short", text: ({"最新笔记":"最新","今日编辑":"今日"})[lbl] ?? lbl, attr: {"aria-hidden":"true"} });
  }
  const drawPanel=()=>{
    const next=panel.ownerDocument.createElement("div");
    render(next);
    const foot=next.createEl("div",{cls:"wb-meta-title wb-recent-footer"});
    if(footerAction){
      const btn=foot.createEl("button",{cls:"wb-recent-footer-link wb-link-chevron",text:footerLabel,attr:{type:"button","aria-label":"打开"+footerLabel+"原文"}});
      btn.addEventListener("click",footerAction);
    }else{
      foot.setText(footerLabel);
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


addTab("sprout", null, "最新笔记", latestPanel);
addTab("eye", null, "最近", viewedPanel, "最近浏览");
addTab("pencil", null, "今日编辑", recentPanel);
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
  const optional=file=>file?app.vault.read(file).catch(e=>{if(planInputs)throw e;return null;}):null;
  const cn=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  const nowDate=[cn.year,cn.month,cn.day].join("-");
  let monthText,nextInputs;
  try{
    monthText=await optional(monthGoalFile);
    if(thisRender!==renderSerial||!rhythmActive())return;
    nextInputs=[monthGoalFile,monthText,nowDate];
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
  // 在离屏容器构建生活卡，旧卡及近期页签一直保留到全部初始读取完成。
  const draft=lifeCore.ownerDocument.createElement("div");
  // 短动效只由真实用户操作触发；重新渲染和初始同步不播放。
  const lifeMotions=new WeakMap();
  const lifeCanAnimate=el=>rhythmActive()&&el?.isConnected&&typeof el.animate==="function"&&!el.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const stopLifeMotion=el=>{const anim=lifeMotions.get(el);if(anim){anim.cancel();lifeMotions.delete(el);}};
  const lifeMotion=async(el,frames,duration=180)=>{
    if(!lifeCanAnimate(el))return;
    stopLifeMotion(el);
    try{
      const anim=el.animate(frames,{duration,easing:"cubic-bezier(.2,.7,.2,1)"});
      lifeMotions.set(el,anim);
      try{await anim.finished;}catch(_){}
      if(lifeMotions.get(el)===anim)lifeMotions.delete(el);
    }catch(_){}
  };
  // 月度层只保留一个方向。
  const monthKey=nowDate.slice(0,7);
  let goals={main:""},readable=false;
  if(monthText!==null){
    try{
      goals=parseMonthlyGoal(list(monthText,"月度目标"),monthKey);
      readable=true;
    }catch(e){}
  }
  if(thisRender!==renderSerial||!rhythmActive())return;
  // 月度/年度双子便签卡：左右并排等高，首页只做摘要，点开看完整内容。
  // 月度卡：顶部是月份胶囊标签＋进入箭头，正文是简短方向（最多两行）；
  // 空状态用虚线边框＋更轻的底色，文案「本月留白中，点此设定」，整卡可点进月度看板。
  const monthBoard=draft.createEl("div",{cls:"wb-month-board wb-month-board-month"+(goals.main?"":" wb-board-empty"),attr:{role:"link",tabindex:"0","aria-label":"打开"+Number(cn.month)+"月月度看板"}});
  const openMonthBoard=()=>{
    app.workspace.openLinkText("Profile/月度生活看板.md","",false);
  };
  monthBoard.addEventListener("click",openMonthBoard);
  monthBoard.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openMonthBoard();}});
  const monthHead=monthBoard.createEl("div",{cls:"wb-month-inline-head"});
  monthHead.createEl("span",{cls:"wb-board-tag",text:String(Number(cn.month))+"月"});
  const monthBoardJump=monthHead.createEl("a",{cls:"wb-month-board-jump wb-link-chevron wb-meta-icon-action",attr:{
    href:"#","aria-label":"打开"+Number(cn.month)+"月月度看板",title:"进入月度看板"}});
  monthBoardJump.addEventListener("click",e=>{
    e.preventDefault();e.stopPropagation();
    openMonthBoard();
  });
  const monthPreview=monthBoard.createEl("div",{cls:"wb-month-preview"});
  monthPreview.createEl("div",{cls:goals.main?"wb-month-main":"wb-growth-empty",
    text:goals.main|| (readable?"本月留白中，点此设定":"月度方向数据暂时无法读取。")});
  // 年度卡：整块可点，进年度生活地图；首页只展示年度主题句，
  // 底部一行轻量提示「N 个维度 ›」，5 条长文只在二级页看。
  const yearBoard=draft.createEl("a",{cls:"wb-month-board wb-month-board-year",attr:{
    href:"#","aria-label":"打开年度看板"}});
  const yearHead=yearBoard.createEl("div",{cls:"wb-month-inline-head"});
  yearHead.createEl("span",{cls:"wb-board-tag",text:"年度"});
  let yearTheme="";
  try{
    const themeRow=list(monthText||"","年度主题").find(row=>row[0]==="2027");
    yearTheme=(themeRow?.[1]||"").trim();
  }catch(e){}
  yearBoard.createEl("div",{cls:yearTheme?"wb-month-board-theme":"wb-month-board-hint",
    text:yearTheme||"打开年度生活地图"});
  let yearDirections=[];
  try{
    yearDirections=list(monthText||"","年度方向").filter(row=>row[0]==="2027"&&(row[2]||"").trim());
  }catch(e){}
  if(yearDirections.length){
    yearBoard.createEl("div",{cls:"wb-year-dimensions",text:yearDirections.length+" 个维度 ›"});
  }else if(readable){
    yearBoard.createEl("div",{cls:"wb-month-board-hint",text:"这一年的方向还没有写入。"});
  }
  yearBoard.addEventListener("click",e=>{
    e.preventDefault();e.stopPropagation();
    app.workspace.openLinkText("Profile/2027年度生活地图.md","",false);
  });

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
