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
// 🌿 生活节奏：今日事项与真实记录分层；成长区自动呈现已有笔记，不推断进步结论。
const WEEK_PLAN="Demo/Profile/每周计划.md";
const MONTH_GOAL_SOURCE="Demo/Profile/2027年度生活地图.md";
// 每个可见/编辑视图各自管理生活卡，避免共用 workspace-leaf 的隐藏视图抢走根节点。
// Obsidian 可能先执行 DataviewJS、随后才把容器接入 DOM，不能用 isConnected 阻止首次渲染。
// 在当前容器创建生活卡，避免复用其他视图的 DOM。
const rhythmHost=dv.container.closest(".markdown-preview-view.workbench, .markdown-source-view.workbench")||
  dv.container.closest(".workspace-leaf")||dv.container;
const rhythmRegistry=window.__demoWorkbenchRhythmRoots||
  (window.__demoWorkbenchRhythmRoots=new WeakMap());
// 日记编辑状态仅在同一阅读/编辑视图的内存中保留，跨 Dataview 重绘恢复。
const diaryRegistry=window.__demoWorkbenchDiaryDrafts||(window.__demoWorkbenchDiaryDrafts=new WeakMap());
let diaryState=diaryRegistry.get(rhythmHost);
if(!diaryState){diaryState={open:false,text:"",status:"",path:"",saving:false,sync:null,owner:null};diaryRegistry.set(rhythmHost,diaryState);}
const lifeContainer=dv.container;
for(const child of [...lifeContainer.children])if(child.classList.contains("wb-habits"))child.remove();
const root=dv.container.createEl("div",{cls:"wb-habits"});
const everydayBody=root.createEl("div",{cls:"wb-everyday-body"});
const lifeBody=everydayBody.createEl("div",{cls:"wb-everyday-main"});
// 总卡及页签为稳定节点；重新读取生活数据时只重画计划正文。
const lifeCore=lifeBody.createEl("div",{cls:"wb-life-core wb-life-mockup-layout wb-life-tabbed"});
const recentSlot=lifeCore.createEl("div",{cls:"wb-life-quick-slot"});
const resetLifeBody=()=>{for(const child of Array.from(lifeCore.children))if(child!==recentSlot)child.remove();};
lifeCore.createEl("div",{cls:"wb-rhythm-loading",text:"正在加载今日概览…",attr:{"aria-live":"polite"}});
const rhythmInstance={root};
rhythmRegistry.set(lifeContainer,rhythmInstance);
const rhythmActive=()=>wbRenderScope.active&&rhythmRegistry.get(lifeContainer)===rhythmInstance;
wbRenderScope.register(()=>{
  if(diaryState.owner===rhythmInstance){diaryState.sync=null;diaryState.owner=null;}
  if(rhythmRegistry.get(lifeContainer)===rhythmInstance){
    rhythmRegistry.delete(lifeContainer);
    root.remove();
  }
});
// EVERYDAY 唯一近期入口实例；直接在稳定插槽内创建，不从其他 Dataview 块移动节点。
(() => {
const open = (path) => {if(typeof path==="string"&&path.startsWith("Demo/"))app.workspace.openLinkText(path, "Demo/Home.md", false);};
// 同上:文件夹源对大小写敏感,靠不住,统一用小写前缀比
const pagesIn = (top) => {
  const prefix = "demo/" + top.toLowerCase() + "/";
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
  .filter((p) => p.toLowerCase().endsWith(".md") && /^Demo\/(Notes|Concepts|Works|Profile|Diary)\//.test(p))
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
    row.createEl("span", { cls: "wb-panel-row-date", text: f.path.split("/").length > 2 ? f.path.split("/")[1] : "" });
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
const panelEvent="demo-home-panel-open";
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
    card.createEl("span", { cls: "wb-num", text: icon, attr: { "aria-hidden": "true" } });
    const label = card.createEl("span", { cls: "wb-lbl" });
    label.createEl("span", { cls: "wb-recent-label-full", text: lbl });
    label.createEl("span", { cls: "wb-recent-label-short", text: ({"最新笔记":"最新","今日编辑":"今日"})[lbl] ?? lbl, attr: {"aria-hidden":"true"} });
  }
  const drawPanel=()=>{
    const next=panel.ownerDocument.createElement("div");
    render(next);
    const foot=next.createEl("div",{cls:"wb-meta-title wb-recent-footer"});
    if(footerAction){
      const btn=foot.createEl("button",{cls:"wb-recent-footer-link wb-link-chevron",text:icon+" "+footerLabel,attr:{type:"button","aria-label":"打开"+footerLabel+"原文"}});
      btn.addEventListener("click",footerAction);
    }else{
      foot.setText(icon+" "+footerLabel);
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


addTab("🌱", null, "最新笔记", latestPanel);
addTab("👀", null, "最近", viewedPanel, "最近浏览");
addTab("📝", null, "今日编辑", recentPanel);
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
function row(parent,name,value){
  const line=parent.createEl("div",{cls:"wb-habit wb-rhythm-row"});
  if(name)line.createEl("span",{cls:"wb-rhythm-row-name",text:name});
  line.createEl("span",{cls:"wb-rhythm-row-value",text:value});
  return line;
}
let lastRenderedDate=null,renderSerial=0,planInputs=null,refreshDiary=null;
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
async function render(indexRefresh=false){
  const thisRender=++renderSerial;
  if(!rhythmActive())return;
  const lookup=path=>app.vault.getAbstractFileByPath(path);
  const weekFile=lookup(WEEK_PLAN),monthGoalFile=lookup(MONTH_GOAL_SOURCE);
  const optional=file=>file?app.vault.read(file).catch(e=>{if(planInputs)throw e;return null;}):null;
  const cn=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  const nowDate=[cn.year,cn.month,cn.day].join("-"),dateUTC=Date.parse(nowDate+"T00:00:00Z");
  let weekly,monthText,weekTasks,dayTasks,nextInputs;
  try{
    if(!weekFile)throw Error("Missing weekly file");
    [weekly,monthText]=await Promise.all([
      app.vault.read(weekFile),optional(monthGoalFile)
    ]);
    if(thisRender!==renderSerial||!rhythmActive())return;
    nextInputs=[weekFile,weekly,monthGoalFile,monthText,nowDate];
    if(indexRefresh&&planInputs&&nextInputs.every((value,i)=>value===planInputs[i])){
      await refreshDiary(true);
      return;
    }
    weekTasks=list(weekly,"周重点");dayTasks=list(weekly,"确定日期");
  }catch(e){
    if(thisRender===renderSerial&&rhythmActive()){
      if(!planInputs){
        resetLifeBody();
        label(lifeCore,weekFile?"生活节奏暂时无法读取，请确认「每周计划」已同步。":"请先同步每周计划文件。");
      }else if(!indexRefresh)new Notice("生活计划暂时无法刷新，请检查同步后重试。",2200);
    }
    console.warn("Home 生活节奏读取失败",e);
    return;
  }
  // 在离屏容器构建完整计划，旧卡及近期页签一直保留到全部初始读取完成。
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
  const day=new Date(dateUTC).getUTCDay();
  const weekMonday=new Date(dateUTC-((day+6)%7)*86400000).toISOString().slice(0,10);
  // EVERYDAY 使用「今日主视觉卡 + 月度辅助信息面板」；数据来源和交互逻辑保持不变。
  const todayArea=draft.createEl("section",{cls:"wb-life-section wb-life-today wb-life-primary-card"});
  const todayPlan=todayArea.createEl("section",{cls:"wb-today-plan"});
  const todayHead=todayPlan.createEl("div",{cls:"wb-today-head"});
  const todayTitle=todayHead.createEl("div",{cls:"wb-today-title-group wb-date-pair"});
  todayTitle.createEl("span",{cls:"wb-today-date wb-date-number",text:String(Number(cn.day)),attr:{"aria-label":String(Number(cn.day))+"日"}});
  todayTitle.createEl("span",{cls:"wb-life-subheading wb-today-plan-heading",text:"今日计划"});
  const todayRows=dayTasks.filter(r=>r[0]===nowDate);
  const weekRows=weekTasks.filter(r=>r[0]===weekMonday&&r.length>=3&&r.slice(2).some(Boolean));
  const todayEvents=todayRows.map((r,index)=>({text:r.slice(1).join("｜"),index})).filter(item=>item.text);
  const weekItems=weekRows.map(r=>{
    const typed=["持续","一次"].includes(r[1]);
    return {
      type:typed?r[1]:"持续",
      text:(typed?(r[2]||""):r.slice(2).join("｜")).trim(),
      note:(typed?r.slice(3).join("｜"):"").trim()
    };
  }).filter(x=>x.text);

  // 今日计划只负责当天明确安排；本周重点是持续一整周的方向，不要求分配到某一天。
  const todayPreview=todayPlan.createEl("div",{cls:"wb-today-plan-preview"});
  const todayCheckItems=[];
  let todayEmpty=null;
  if(todayEvents.length){
    todayEvents.forEach(({text,index})=>{
      const line=todayPreview.createEl("div",{cls:"wb-today-check-row"});
      const check=line.createEl("input",{cls:"wb-today-check",attr:{
        type:"checkbox","aria-label":"标记今日计划已完成："+text
      }});
      const value=line.createEl("span",{cls:"wb-today-check-text",text});
      todayCheckItems.push({text,check,line,value,index});
      check.addEventListener("click",e=>e.stopPropagation());
      check.addEventListener("keydown",e=>e.stopPropagation());
      check.addEventListener("change",async e=>{
        e.stopPropagation();
        const wanted=check.checked;
        check.disabled=true;
        try{
          await toggleTodayCompletion(text,wanted);
          line.classList.toggle("is-completed",wanted);
          // 完成只改变勾选状态，不触发额外缩放动画。
        }catch(err){
          check.checked=!wanted;
          line.classList.toggle("is-completed",check.checked);
          new Notice("完成状态保存失败，请检查同步后重试。");
        }finally{check.disabled=false;}
      });
    });
  }else{
    todayEmpty=todayPreview.createEl("div",{cls:"wb-today-plan-empty",text:"今天没有提前安排"});
  }

  // 今日战果：今日计划只读，改计划请去每周计划。
  const todayProgress=todayPlan.createEl("section",{cls:"wb-today-progress"});
  todayProgress.hidden=true;

  // 右侧是同一张白色总卡里的辅助信息列，不再单独包一张卡。
  const plansArea=draft.createEl("section",{cls:"wb-life-section wb-life-plan wb-life-support-panel"});
  const weekFocus=plansArea.createEl("section",{cls:"wb-week-focus wb-side-week-focus"});
  const weekHead=weekFocus.createEl("div",{cls:"wb-month-inline-head wb-week-focus-head"});
  const weekEditTrigger=weekHead.createEl("button",{cls:"wb-week-focus-title wb-week-edit-trigger",attr:{
    type:"button","aria-label":"编辑本周重点","aria-expanded":"false",title:"编辑本周重点"
  }});
  weekEditTrigger.createEl("span",{cls:"wb-week-title-icon",text:"🐰",attr:{"aria-hidden":"true"}});
  weekEditTrigger.createEl("span",{cls:"wb-week-title-label",text:"本周重点"});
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
      const title=copy.createEl("button",{cls:"wb-week-focus-text wb-week-focus-toggle",text:itemData.text,attr:{
        type:"button","aria-label":"展开事项操作："+itemData.text,"aria-expanded":"false"
      }});
      const meta=copy.createEl("div",{cls:"wb-week-focus-meta"});
      const menu=copy.createEl("div",{cls:"wb-week-inline-ops"});
      menu.hidden=true;
      title.addEventListener("click",()=>{
        menu.hidden=!menu.hidden;
        title.setAttribute("aria-expanded",String(!menu.hidden));
      });
      const finish=menu.createEl("button",{cls:"wb-week-finish",text:"✓ 标记完成",attr:{
        type:"button","aria-label":"标记事项完成："+itemData.text
      }});
      const edit=menu.createEl("button",{cls:"wb-week-edit",text:"编辑计划",attr:{type:"button"}});
      edit.addEventListener("click",()=>openWeekEditor());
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
          await syncActivityViews();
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
          await syncActivityViews();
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
          await syncActivityViews();
        }catch(e){
          undo.disabled=false;
          new Notice("撤销完成失败，请检查同步后重试。");
        }
      });
    });
  }else{
    const empty=weekFocus.createEl("button",{cls:"wb-week-focus-empty wb-week-edit-trigger",text:"本周暂无重点",attr:{type:"button","aria-label":"添加本周重点"}});
    empty.addEventListener("click",()=>openWeekEditor());
  }
  // 周重点只编辑当前北京时间所在周，保留其他周、确定日期和所有日记事实。
  const weekEditor=weekFocus.createEl("div",{cls:"wb-month-inline-edit wb-week-inline-edit"});
  weekEditor.hidden=true;
  const weekEditList=weekEditor.createEl("div",{cls:"wb-month-inline-extra-list"});
  const weekAdd=weekEditor.createEl("button",{cls:"wb-month-add-direction",text:"＋ 添加",attr:{type:"button"}});
  weekEditor.createEl("div",{cls:"wb-week-edit-hint",text:"改名或移除不会改写日记中的原始推进、完成记录；旧名称的记录不会自动归到新名称。"});
  const weekEditError=weekEditor.createEl("div",{cls:"wb-month-edit-error",attr:{"aria-live":"polite"}});
  const weekEditActions=weekEditor.createEl("div",{cls:"wb-month-inline-actions"});
  const weekCancel=weekEditActions.createEl("button",{cls:"wb-month-cancel",text:"取消",attr:{type:"button"}});
  const weekSave=weekEditActions.createEl("button",{cls:"wb-month-save",text:"保存",attr:{type:"button"}});
  const originalWeekRows=weekTasks.filter(r=>r[0]===weekMonday);
  const originalWeekDraft=originalWeekRows.map(r=>{
    const typed=["持续","一次"].includes(r[1]);
    return {type:typed?r[1]:"持续",text:(typed?r[2]||"":r.slice(2).join("｜")).trim(),
      note:typed?r.slice(3).join("｜").trim():"",original:r};
  });
  let weekDraft=[],weekSaving=false;
  const drawWeekDraft=()=>{
    weekEditList.empty();
    for(const item of weekDraft){
      const wrap=weekEditList.createEl("div",{cls:"wb-week-edit-row"});
      const type=wrap.createEl("select",{cls:"wb-week-edit-type",attr:{"aria-label":"事项类型"}});
      for(const value of ["持续","一次"])type.createEl("option",{text:value,attr:{value}});
      type.value=item.type;
      type.addEventListener("change",()=>{item.type=type.value;weekEditError.setText("");});
      const input=wrap.createEl("input",{cls:"wb-month-goal-input wb-week-edit-text",attr:{
        type:"text",placeholder:"事项名称","aria-label":"事项名称"
      }});
      input.value=item.text;
      input.addEventListener("input",()=>{item.text=input.value;weekEditError.setText("");});
      const remove=wrap.createEl("button",{cls:"wb-month-inline-remove wb-week-edit-remove",text:"×",attr:{type:"button","aria-label":"移除事项"}});
      remove.addEventListener("click",()=>{weekDraft=weekDraft.filter(x=>x!==item);drawWeekDraft();});
      const note=wrap.createEl("input",{cls:"wb-month-goal-input wb-week-edit-note",attr:{
        type:"text",placeholder:"备注（可选）","aria-label":"事项备注"
      }});
      note.value=item.note;
      note.addEventListener("input",()=>{item.note=note.value;weekEditError.setText("");});
    }
  };
  const closeWeekEditor=()=>{
    if(weekSaving)return;
    weekEditor.hidden=true;
    weekFocus.classList.remove("is-editing-week");
    weekEditTrigger.setAttribute("aria-expanded","false");
    weekEditTrigger.focus({preventScroll:true});
  };
  const openWeekEditor=()=>{
    if(!weekEditor.hidden||weekSaving)return;
    weekDraft=originalWeekDraft.map(x=>({...x}));
    weekEditError.setText("");
    drawWeekDraft();
    weekEditor.hidden=false;
    weekFocus.classList.add("is-editing-week");
    weekEditTrigger.setAttribute("aria-expanded","true");
    (weekEditList.querySelector(".wb-week-edit-text")||weekAdd).focus();
  };
  weekEditTrigger.addEventListener("click",()=>{if(weekEditor.hidden)openWeekEditor();else closeWeekEditor();});
  weekAdd.addEventListener("click",()=>{
    weekDraft.push({type:"持续",text:"",note:""});
    drawWeekDraft();
    const inputs=weekEditList.querySelectorAll(".wb-week-edit-text");
    inputs[inputs.length-1]?.focus();
  });
  weekCancel.addEventListener("click",closeWeekEditor);
  weekEditor.addEventListener("keydown",e=>{if(e.key==="Escape"&&!weekSaving){e.preventDefault();closeWeekEditor();}});
  // 仅替换当前周的数据行，其他行（含其他周与日期安排）保持原样。
  function replaceCurrentWeek(raw,key,expected,replacements){
    const actual=list(raw,"周重点").filter(r=>r[0]===key);
    if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error("本周计划已被其他设备修改，请刷新首页后重新编辑。");
    const newline=raw.includes("\r\n")?"\r\n":"\n",lines=raw.split(/\r?\n/);
    const start=lines.findIndex(s=>s.trim()==="## 周重点");
    let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
    const isCurrent=s=>/^\s*-\s+/.test(s)&&s.replace(/^\s*-\s+/,"").split("|")[0].trim()===key;
    const inside=lines.slice(start+1,end);
    if(inside.some(s=>s.trim()&&!/^\s*-\s+/.test(s)))throw Error("周重点数据格式异常，请先检查每周计划文件。");
    let offset=0;
    const next=inside.flatMap(s=>isCurrent(s)?(offset<replacements.length?[rowFor(replacements[offset++])]:[]):[s]);
    let at=next.length;while(at>0&&!next[at-1].trim())at--;
    if(offset<replacements.length)next.splice(at,0,...replacements.slice(offset).map(rowFor));
    return lines.slice(0,start+1).concat(next,lines.slice(end)).join(newline);
  }
  weekSave.addEventListener("click",async()=>{
    if(weekSaving)return;
    weekEditError.setText("");
    try{
      if(originalWeekDraft.some(x=>!x.text))throw Error("现有周重点含无效事项，请先检查每周计划文件。");
      const nextRows=[],names=new Set();
      for(const item of weekDraft){
        const name=item.text.trim(),note=item.note.trim();
        if(!name){if(note)throw Error("请填写事项名称。");continue;}
        if(/[|\r\n]/.test(name)||/[|\r\n]/.test(note))throw Error("事项和备注不能包含竖线或换行。");
        const before=originalWeekDraft.find(x=>x.original===item.original);
        if(name.length>160&&(!before||name!==before.text))throw Error("事项名称请控制在160字以内。");
        if(names.has(name))throw Error("本周事项名称不能重复。");
        names.add(name);
        if(before&&before.type===item.type&&before.text===name&&before.note===note)nextRows.push(before.original);
        else nextRows.push([weekMonday,item.type,name,...(note?[note]:[])]);
      }
      weekSaving=true;
      const controls=Array.from(weekEditor.querySelectorAll("button,input,select"));
      controls.forEach(el=>el.disabled=true);
      weekSave.setAttribute("aria-busy","true");weekSave.setText("保存中…");
      try{
        if(typeof app.vault.process!=="function")throw Error("当前 Obsidian 版本不支持安全保存，请更新后重试。");
        await app.vault.process(weekFile,raw=>{
          const liveDay=Date.parse(beijingDay()+"T00:00:00Z");
          const liveMonday=new Date(liveDay-((new Date(liveDay).getUTCDay()+6)%7)*86400000).toISOString().slice(0,10);
          if(liveMonday!==weekMonday)throw Error("已经进入新的一周，请刷新首页后重新编辑。");
          return replaceCurrentWeek(raw,weekMonday,originalWeekRows,nextRows);
        });
        new Notice("本周重点已保存",1600);
        await render();
      }finally{
        weekSaving=false;
        controls.forEach(el=>el.disabled=false);
        weekSave.removeAttribute("aria-busy");weekSave.setText("保存");
      }
    }catch(e){
      weekEditError.setText(e.message||"保存失败，请检查同步后重试。");
    }
  });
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
  const diaryActions=diaryEditor.createEl("div",{cls:"wb-month-inline-actions"});
  const diaryCancel=diaryActions.createEl("button",{cls:"wb-month-cancel",text:"取消",attr:{type:"button"}});
  const diarySave=diaryActions.createEl("button",{cls:"wb-month-save",text:"保存",attr:{type:"button"}});
  const diaryFeedback=diaryEditor.createEl("div",{cls:"wb-diary-feedback"});
  const diaryStatus=diaryFeedback.createEl("div",{cls:"wb-diary-status",attr:{"aria-live":"polite"}});
  const diaryLink=diaryFeedback.createEl("a",{cls:"wb-rhythm-link wb-diary-open wb-link-chevron",text:"查看当日日记",attr:{href:"#"}});
  diaryLink.hidden=true;
  diaryLink.addEventListener("click",e=>{e.preventDefault();if(diaryState.path?.startsWith("Demo/Diary/"))app.workspace.openLinkText(diaryState.path,"Demo/Home.md",false);});
  const syncDiaryUI=()=>{
    diaryEditor.hidden=!diaryState.open;
    diaryToggle.setAttribute("aria-expanded",String(diaryState.open));
    if(diaryInput.value!==diaryState.text)diaryInput.value=diaryState.text;
    if(diaryStatus.textContent!==diaryState.status)diaryStatus.setText(diaryState.status);
    diaryLink.hidden=!diaryState.path;
    diarySave.disabled=diaryState.saving;diaryCancel.disabled=diaryState.saving;diaryToggle.disabled=diaryState.saving;diaryInput.readOnly=diaryState.saving;
    if(diaryState.saving)diarySave.setAttribute("aria-busy","true");else diarySave.removeAttribute("aria-busy");
    diarySave.setText(diaryState.saving?"保存中…":"保存");
  };
  diaryInput.addEventListener("input",()=>{if(!diaryState.saving)diaryState.text=diaryInput.value;});
  const closeDiaryEditor=(discard=false)=>{
    if(diaryState.saving)return;
    if(discard){diaryState.text="";diaryState.status="";diaryState.path="";}
    diaryState.open=false;
    syncDiaryUI();
    diaryToggle.focus({preventScroll:true});
  };
  diaryCancel.addEventListener("click",()=>closeDiaryEditor(true));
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
  const diaryPathFor=date=>({folder:"Demo/Diary/"+date.slice(0,4),path:"Demo/Diary/"+date.slice(0,4)+"/"+date.slice(0,7)+".md"});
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
  const progressEntry=text=>"- 实际推进："+String(text||"").trim().replace(/[\r\n]+/g," ").slice(0,160);
  const weekDoneEntry=text=>"- 周事项完成："+String(text||"").trim().replace(/[\r\n]+/g," ").slice(0,160);
  const readDiaryDayLines=async (date,reads=new Map())=>{
    const {path}=diaryPathFor(date),file=app.vault.getAbstractFileByPath(path);
    if(!file)return new Set();
    if(!reads.has(path))reads.set(path,app.vault.read(file));
    const raw=await reads.get(path); // 读取失败不等于没有记录；保留上一份已验证快照。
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
  // 同一份日记快照同步更新两个栏目，不在两次布局之间等待 IO 或播放高度动画。
  const applyWeeklyActivity=(lineSets,today,todayLines)=>{
    if(!progressButtons.length)return;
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
      finish.disabled=completed;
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
  const applyTodayProgressSummary=lines=>{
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
          await syncActivityViews();
        }catch(e){
          undo.disabled=false;
          new Notice("撤销失败，请检查同步后重试。");
        }
      });
    });
  };
  let activitySyncSerial=0,shownDays=null;
  const syncActivityViews=async(onlyChanges=false)=>{
    const serial=++activitySyncSerial;
    const today=beijingDay();
    const reads=new Map();
    const lineSets=await Promise.all(weekDates.map(date=>readDiaryDayLines(date,reads)));
    const todayIndex=weekDates.indexOf(today);
    const todayLines=todayIndex>=0?lineSets[todayIndex]:await readDiaryDayLines(today,reads);
    if(serial!==activitySyncSerial||!rhythmActive()||(!lifeCore.contains(todayPlan)&&thisRender!==renderSerial))return;
    const days=todayIndex>=0?lineSets:[...lineSets,todayLines];
    if(onlyChanges&&shownDays?.length===days.length&&days.every((lines,i)=>
      lines.size===shownDays[i].size&&[...lines].every(line=>shownDays[i].has(line))))return;
    const previous=shownDays;
    shownDays=days;
    for(const {text,check,line} of todayCheckItems){
      if(check.disabled)continue;
      check.checked=todayLines.has(completionEntry(text));
      line.classList.toggle("is-completed",check.checked);
    }
    // 勾选今日事项、写普通日记不会改变周推进；不移动无关节点或重建战果。
    const weeklyChanged=!previous||previous.length!==days.length||weekItems.some(item=>
      [weekDoneEntry(item.text),progressEntry(item.text)].some(entry=>
        days.some((lines,i)=>lines.has(entry)!==previous[i].has(entry))));
    if(!onlyChanges||weeklyChanged){
      applyWeeklyActivity(lineSets,today,todayLines);
      applyTodayProgressSummary(todayLines);
    }
  };

  diarySave.addEventListener("click",async()=>{
    const entry=diaryInput.value;
    if(diaryState.saving||!entry.trim())return;
    diaryState.text=entry;diaryState.saving=true;diaryState.status="保存中…";diaryState.path="";
    syncDiaryUI();
    try{
      const date=beijingDay();
      const {path}=await ensureDiaryFile(date,entry);
      diaryState.text="";diaryState.status="✓ 已保存，可继续写。";diaryState.path=path;
      new Notice("日记已保存",1600);
    }catch(e){
      diaryState.status="保存失败，文字仍在输入框。请重试。";
    }finally{
      diaryState.saving=false;
      // 写入可能已触发 Dataview 重绘；只回显当前已接管的编辑器。
      diaryState.sync?.();
    }
  });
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
  const goalArea=plansArea.createEl("section",{cls:"wb-life-plan-month wb-month-goals"});
  plansArea.insertBefore(goalArea,weekFocus);

  const monthHead=goalArea.createEl("div",{cls:"wb-month-inline-head"});
  const monthLabel=readable
    ?monthHead.createEl("button",{cls:"wb-life-subheading wb-month-label wb-month-label-trigger",attr:{
      type:"button","aria-label":"编辑"+Number(cn.month)+"月方向","aria-expanded":"false"
    }})
    :monthHead.createEl("div",{cls:"wb-life-subheading wb-month-label",attr:{"aria-label":Number(cn.month)+"月"}});
  monthLabel.createEl("span",{cls:"wb-date-number",text:String(Number(cn.month))});
  monthLabel.createEl("span",{text:"月"});
  const monthBoardLink=monthHead.createEl("a",{cls:"wb-month-board-link wb-link-chevron",text:"月度看板",attr:{
    href:"#","aria-label":"打开"+Number(cn.month)+"月月度看板"}});
  monthBoardLink.addEventListener("click",e=>{
    e.preventDefault();e.stopPropagation();
    app.workspace.openLinkText("Demo/Profile/月度生活看板.md","",false);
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
        monthLabel.focus({preventScroll:true});
      }
    };
    editTrigger.addEventListener("click",openEditor);
    monthLabel.addEventListener("click",e=>{e.stopPropagation();toggleEditor();});
    cancel.addEventListener("click",()=>{resetDraft();closeEditor();editTrigger.focus({preventScroll:true});});
    mainInput.addEventListener("input",()=>error.setText(""));
    editForm.addEventListener("keydown",e=>{
      if(e.key==="Escape"){e.preventDefault();resetDraft();closeEditor();editTrigger.focus({preventScroll:true});}
    });
    save.addEventListener("click",async()=>{
      const value=clean(mainInput.value);
      if(!value){error.setText("请先填写本月方向。");mainInput.focus();return;}
      save.disabled=true;cancel.disabled=true;save.setAttribute("aria-busy","true");save.setText("保存中…");
      try{
        const raw=await app.vault.read(monthGoalFile);
        const current=parseMonthlyGoal(list(raw,"月度目标"),monthKey);
        if(current.main!==goals.main)throw Error("计划已由其他设备修改，请刷新首页后重新编辑。");
        const next=rewriteMonthGoals(raw,monthKey,value);
        if(next!==raw)await app.vault.modify(monthGoalFile,next);
        new Notice("本月方向已保存",1600);
        await render();
      }catch(e){
        error.setText(e.message?.startsWith("计划已由其他设备修改")?e.message:"保存失败，请检查同步后重试。");
      }finally{save.disabled=false;cancel.disabled=false;save.removeAttribute("aria-busy");save.setText("保存");}
    });
  }
  // 单一生活记录入口：日记留在今日主卡中，记录日常、感受与成长发现。
  diaryToggle.addEventListener("click",()=>{
    if(diaryState.saving)return;
    if(!diaryEditor.hidden){closeDiaryEditor();return;}
    diaryState.open=true;syncDiaryUI();
  });
  diaryEditor.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!e.isComposing&&!diaryState.saving){
      e.preventDefault();
      closeDiaryEditor(true);
    }
  });

  await syncActivityViews();
  if(thisRender!==renderSerial||!rhythmActive())return;
  // 同一同步提交内保留稳定页签、替换两个已完整构建的栏目；不主动写 scrollTop。
  syncDiaryUI();
  resetLifeBody();
  lifeCore.append(...draft.children);
  diaryState.owner=rhythmInstance;diaryState.sync=syncDiaryUI;
  
  planInputs=nextInputs;
  refreshDiary=syncActivityViews;
  lastRenderedDate=nowDate;
  rhythmInstance.refreshMonthLabel?.();
}
// 每分钟轻量检查北京时间日期；跨日重新渲染，重置「今日已推」按钮状态。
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
    label(lifeCore,"今日概览暂时无法显示，请重新打开首页。");
  }
  console.warn("Home 生活节奏渲染失败",error);
}
void render().catch(reportRenderError);
// DataviewJS 的默认刷新会先清空输出。当前阅读实例直接更新已挂载的生活卡。
const component=dv.component,sourcePath=dv.current()?.file?.path;
if(sourcePath==="Demo/Home.md"&&component?.container===lifeContainer&&typeof component.script==="string"&&typeof component.render==="function"){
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
