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
// 🌿 生活节奏：月度方向、近期书签与写日记；近期书签自动呈现已有笔记，不推断进步结论。
const MONTH_GOAL_SOURCE="Profile/2027年度生活地图.md";
// 每个可见/编辑视图各自管理生活卡，避免共用 workspace-leaf 的隐藏视图抢走根节点。
// Obsidian 可能先执行 DataviewJS、随后才把容器接入 DOM，不能用 isConnected 阻止首次渲染。
// 在当前容器创建生活卡，避免复用其他视图的 DOM。
const rhythmHost=dv.container.closest(".markdown-preview-view.workbench, .markdown-source-view.workbench")||
  dv.container.closest(".workspace-leaf")||dv.container;
const rhythmRegistry=window.__jadeWorkbenchRhythmRoots||
  (window.__jadeWorkbenchRhythmRoots=new WeakMap());
// 日记编辑状态仅在同一阅读/编辑视图的内存中保留，跨 Dataview 重绘恢复。
const diaryRegistry=window.__jadeWorkbenchDiaryDrafts||(window.__jadeWorkbenchDiaryDrafts=new WeakMap());
let diaryState=diaryRegistry.get(rhythmHost);
if(!diaryState){diaryState={open:false,text:"",status:"",path:"",saving:false,sync:null,owner:null};diaryRegistry.set(rhythmHost,diaryState);}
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
const rhythmInstance={root};
rhythmRegistry.set(lifeContainer,rhythmInstance);
const rhythmActive=()=>wbRenderScope.active&&rhythmRegistry.get(lifeContainer)===rhythmInstance;
wbRenderScope.register(()=>{
  if(diaryState.owner===rhythmInstance){diaryState.sync=null;diaryState.owner=null;}
  if(rhythmRegistry.get(lifeContainer)===rhythmInstance){
    rhythmRegistry.delete(lifeContainer);
    lifeContainer.querySelectorAll(":scope > .wb-diary-fab").forEach(node=>node.remove());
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
let lastRenderedDate=null,renderSerial=0,planInputs=null;
function rowFor(parts){
  if(parts.some(x=>String(x).includes("|")))throw Error("Unescaped field separator");
  return "- "+parts.join(" | ");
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
        label(lifeCore,"月度方向暂时无法读取，请确认年度生活地图已同步。");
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
  // 写日记是页面右下角的悬浮按钮；编辑器在按钮上方浮层展开。
  const diaryArea=lifeCore.ownerDocument.createElement("section");
  diaryArea.className="wb-diary-fab";
  const diaryForm=diaryArea.createEl("div",{cls:"wb-diary-compose wb-today-diary"});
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
  diaryLink.addEventListener("click",e=>{e.preventDefault();if(diaryState.path)app.workspace.openLinkText(diaryState.path,"/",false);});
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
  const goalArea=draft.createEl("section",{cls:"wb-life-plan-month wb-month-goals wb-month-boards"});
  // 月度块：方向文案保留在内；点月份或方向文字就地编辑。
  const monthBoard=goalArea.createEl("div",{cls:"wb-month-board wb-month-board-month"});
  const monthHead=monthBoard.createEl("div",{cls:"wb-month-inline-head"});
  const monthLabel=readable
    ?monthHead.createEl("button",{cls:"wb-life-subheading wb-month-label wb-month-label-trigger",attr:{
      type:"button","aria-label":"编辑"+Number(cn.month)+"月方向","aria-expanded":"false"
    }})
    :monthHead.createEl("div",{cls:"wb-life-subheading wb-month-label",attr:{"aria-label":Number(cn.month)+"月"}});
  monthLabel.createEl("span",{cls:"wb-date-number",text:String(Number(cn.month))});
  monthLabel.createEl("span",{text:"月"});
  monthHead.createEl("span",{cls:"wb-month-board-title",text:"月度看板"});
  const monthPreview=monthBoard.createEl("div",{cls:"wb-month-preview"});
  monthPreview.createEl("div",{cls:goals.main?"wb-month-main":"wb-growth-empty",
    text:goals.main|| (readable?"这个月还没有设定方向，可以留白。":"月度方向数据暂时无法读取。")});
  const monthBoardLink=monthBoard.createEl("a",{cls:"wb-month-board-link wb-link-chevron",text:"进入月度看板",attr:{
    href:"#","aria-label":"打开"+Number(cn.month)+"月月度看板"}});
  monthBoardLink.addEventListener("click",e=>{
    e.preventDefault();e.stopPropagation();
    app.workspace.openLinkText("Profile/月度生活看板.md","",false);
  });
  // 年度块：整块可点，进年度生活地图。
  const yearBoard=goalArea.createEl("a",{cls:"wb-month-board wb-month-board-year",attr:{
    href:"#","aria-label":"打开年度看板"}});
  yearBoard.createEl("div",{cls:"wb-month-board-title",text:"年度看板"});
  let yearTheme="";
  try{
    const themeRow=list(monthText||"","年度主题").find(row=>row[0]==="2027");
    yearTheme=(themeRow?.[1]||"").trim();
  }catch(e){}
  yearBoard.createEl("div",{cls:yearTheme?"wb-month-board-theme":"wb-month-board-hint",
    text:yearTheme||"打开年度生活地图"});
  yearBoard.addEventListener("click",e=>{
    e.preventDefault();e.stopPropagation();
    app.workspace.openLinkText("Profile/2027年度生活地图.md","",false);
  });

  if(readable){
    const editForm=monthBoard.createEl("div",{cls:"wb-month-inline-edit"});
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
      editForm.hidden=true;monthPreview.hidden=false;
      monthLabel.setAttribute("aria-expanded","false");
    };
    const resetDraft=()=>{mainInput.value=goals.main;error.setText("");};
    const openEditor=()=>{
      editForm.hidden=false;monthPreview.hidden=true;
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
    monthLabel.addEventListener("click",e=>{e.stopPropagation();toggleEditor();});
    monthPreview.addEventListener("click",()=>{if(editForm.hidden)openEditor();});
    cancel.addEventListener("click",()=>{resetDraft();closeEditor();monthLabel.focus({preventScroll:true});});
    mainInput.addEventListener("input",()=>error.setText(""));
    editForm.addEventListener("keydown",e=>{
      if(e.key==="Escape"){e.preventDefault();resetDraft();closeEditor();monthLabel.focus({preventScroll:true});}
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
  // 单一生活记录入口：写日记在页面右下角，记录日常、感受与成长发现。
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

  if(thisRender!==renderSerial||!rhythmActive())return;
  // 同一同步提交内保留稳定页签、替换已完整构建的栏目；不主动写 scrollTop。
  syncDiaryUI();
  resetLifeBody();
  lifeCore.append(...draft.children);
  dv.container.querySelectorAll(":scope > .wb-diary-fab").forEach(node=>node.remove());
  dv.container.appendChild(diaryArea);
  diaryState.owner=rhythmInstance;diaryState.sync=syncDiaryUI;
  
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
