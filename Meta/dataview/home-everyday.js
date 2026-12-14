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
// 🌿 生活节奏：三枚轻文字抽屉（默认收起）＋当月主卡（本月主线、本周事项、最近留痕）。
const WEEK_PLAN_SOURCE="Profile/规划/每周计划.md";
const YEAR_MAP_SOURCE="Profile/规划/年度生活地图.md";
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
// 北京时间今天所在的周一与周日（YYYY-MM-DD）。
function weekRangeOf(dateStr){
  const d=new Date(dateStr+"T00:00:00Z");
  const back=(d.getUTCDay()+6)%7;
  const mon=d.getTime()-back*86400000;
  return {
    monday:new Date(mon).toISOString().slice(0,10),
    sunday:new Date(mon+6*86400000).toISOString().slice(0,10),
  };
}
function prevMonthInfo(yearNum,monthNum){
  const y=monthNum===1?yearNum-1:yearNum;
  const m=monthNum===1?12:monthNum-1;
  const mm=String(m).padStart(2,"0");
  return {year:String(y),monthKey:y+"-"+mm,path:"Diary/"+y+"/"+y+"-"+mm+".md"};
}
// 提取当月日记顶部的「本月主线」。
function parseMainLine(text){
  if(!text)return "";
  const head=text.split(/^## \d{4}-\d{2}-\d{2}\s*$/m)[0]||"";
  const m=head.match(/^\s*-\s*(?:\*\*)?本月主线(?:\*\*)?\s*[：:]\s*(.+)$/m);
  if(!m)return "";
  const val=m[1].trim();
  return /^(?:留白|暂无|空|无|-|—)$/.test(val)?"":val;
}
// 提取上月日记顶部 `> [!summary]` Callout 中的「本月一句话」。
function parseMonthlyQuote(text){
  if(!text)return "";
  const head=text.split(/^---$/m)[0]||text.slice(0,1200);
  const lines=head.split(/\r?\n/);
  const start=lines.findIndex(l=>/^\s*>\s*\[!summary\]/i.test(l));
  if(start<0)return "";
  const body=[];
  for(let i=start+1;i<lines.length;i++){
    if(!/^\s*>/.test(lines[i]))break;
    const clean=lines[i].replace(/^\s*>\s?/,"").trim();
    if(clean)body.push(clean);
  }
  return body.join(" ").trim();
}
// 解析当月每日日记段落，只保留非空正文行。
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
const rhythmRegistry=window.__jadeWorkbenchRhythmRoots||
  (window.__jadeWorkbenchRhythmRoots=new WeakMap());
const lifeContainer=dv.container;
for(const child of [...lifeContainer.children])if(child.classList.contains("wb-habits"))child.remove();
const root=dv.container.createEl("div",{cls:"wb-habits"});
const everydayBody=root.createEl("div",{cls:"wb-everyday-body"});
const lifeBody=everydayBody.createEl("div",{cls:"wb-everyday-main"});
const lifeCore=lifeBody.createEl("div",{cls:"wb-life-core wb-life-tabbed"});
const recentSlot=lifeCore.createEl("div",{cls:"wb-life-quick-slot"});
const resetLifeBody=()=>{for(const child of Array.from(lifeCore.children))if(child!==recentSlot)child.remove();};
const boardsCore=lifeBody.createEl("div",{cls:"wb-boards"});
boardsCore.createEl("div",{cls:"wb-rhythm-loading",text:"正在加载当月主卡…",attr:{"aria-live":"polite"}});
const rhythmInstance={root};
rhythmRegistry.set(lifeContainer,rhythmInstance);
const rhythmActive=()=>wbRenderScope.active&&rhythmRegistry.get(lifeContainer)===rhythmInstance;
wbRenderScope.register(()=>{
  if(rhythmRegistry.get(lifeContainer)===rhythmInstance){
    rhythmRegistry.delete(lifeContainer);
    root.remove();
  }
});
// 顶部三枚轻文字抽屉：最新笔记 / 最近浏览 / 今日编辑（默认全收起，点击原位展开）。
(() => {
const open=(path)=>app.workspace.openLinkText(path,"/",false);
const pagesIn=(top)=>{
  const prefix=top.toLowerCase()+"/";
  return dv.pages().where((p)=>p.file.path.toLowerCase().startsWith(prefix));
};
const worksPages=()=>pagesIn("Works").where(p=>p.file.name.replace(/\.md$/i,"").toLowerCase()!=="readme").array();
const ctimeOf=(pg)=>pg.created?.ts??(pg.created?new Date(String(pg.created)).getTime():0);
const mtimeOf=(pg)=>pg.file.mtime?.ts??0;
const LATEST_LIMIT=8;
const latestPages=()=>[...pagesIn("Notes").array(),...worksPages()]
  .filter(pg=>ctimeOf(pg)>0)
  .sort((a,b)=>ctimeOf(b)-ctimeOf(a))
  .slice(0,LATEST_LIMIT);
const fmt=(ms)=>{
  if(!ms)return "";
  const d=new Date(ms);
  return `${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const renderRows=(host,arr,rightOf)=>{
  if(!arr.length){host.createEl("div",{cls:"wb-panel-empty",text:"还没有内容"});return;}
  const listEl=host.createEl("div",{cls:"wb-recent-list"});
  for(const pg of arr.slice(0,8)){
    const row=listEl.createEl("div",{cls:"wb-panel-row",attr:{"data-note-path":pg.file.path}});
    row.createEl("span",{cls:"wb-panel-row-title",text:pg.file.name});
    row.createEl("span",{cls:"wb-panel-row-date",text:rightOf(pg)});
    row.onclick=()=>open(pg.file.path);
  }
};
const latestPanel=(host)=>renderRows(host,latestPages(),(pg)=>fmt(ctimeOf(pg)));
const beijingDate=new Intl.DateTimeFormat("zh-CN",{
  timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",
});
const beijingTime=new Intl.DateTimeFormat("en-GB",{
  timeZone:"Asia/Shanghai",hour:"2-digit",minute:"2-digit",hourCycle:"h23",
});
const getEditedToday=()=>{
  const today=beijingDate.format(Date.now());
  return [...pagesIn("Notes").array(),...pagesIn("Concepts").array(),...worksPages()]
    .filter(pg=>mtimeOf(pg)>0&&beijingDate.format(mtimeOf(pg))===today)
    .sort((a,b)=>mtimeOf(b)-mtimeOf(a));
};
const recentPanel=(host)=>{
  const editedToday=getEditedToday();
  if(!editedToday.length){
    host.createEl("div",{cls:"wb-panel-empty",text:"今天还没动过任何一条"});
    return;
  }
  renderRows(host,editedToday,pg=>beijingTime.format(mtimeOf(pg)));
};
const RECENT_LIMIT=8;
const recentViewed=()=>(app.workspace.getLastOpenFiles?.()??[])
  .filter((p)=>p.toLowerCase().endsWith(".md")&&p.includes("/"))
  .map((p)=>app.vault.getAbstractFileByPath(p))
  .filter(Boolean)
  .slice(0,RECENT_LIMIT);
const viewedPanel=(host)=>{
  const files=recentViewed();
  if(!files.length){host.createEl("div",{cls:"wb-panel-empty",text:"还没有浏览记录"});return;}
  const listEl=host.createEl("div",{cls:"wb-recent-list"});
  for(const f of files){
    const row=listEl.createEl("div",{cls:"wb-panel-row",attr:{"data-note-path":f.path}});
    row.createEl("span",{cls:"wb-panel-row-title",text:f.basename});
    row.createEl("span",{cls:"wb-panel-row-date",text:f.path.split("/").length>1?f.path.split("/")[0]:""});
    row.onclick=()=>open(f.path);
  }
};

const recentSection=recentSlot.createEl("div",{cls:"wb-recent-section wb-recent-native"});
const recentLinks=recentSection.createEl("div",{cls:"wb-recent-tools"});
const panel=recentSection.createEl("div",{cls:"wb-panel"});
panel.hidden=true;
panel.inert=true;
let activeCard=null;
const closeDrawer=()=>{
  if(activeCard){activeCard.classList.remove("is-active");activeCard.setAttribute("aria-expanded","false");}
  activeCard=null;rhythmInstance.refreshRecent=null;
  panel.hidden=true;panel.inert=true;panel.innerHTML="";
};
const panelEvent="jade-home-panel-open";
const panelDoc=dv.container.ownerDocument;
const panelView=node=>node?.closest?.(".markdown-preview-view.workbench, .markdown-source-view.workbench");
const closeOther=event=>{
  if(!activeCard||!panelView(event.target)||panelView(event.target)!==panelView(panel)||recentSection.contains(event.target))return;
  closeDrawer();
};
panelDoc.addEventListener(panelEvent,closeOther);
wbRenderScope.register(()=>{panelDoc.removeEventListener(panelEvent,closeOther);});

const addTab=(lbl,shortLbl,renderFn)=>{
  const card=recentLinks.createEl("div",{cls:"wb-recent-link"});
  card.setAttribute("role","button");card.tabIndex=0;
  card.setAttribute("aria-expanded","false");
  card.setAttribute("aria-label",lbl);
  card.setAttribute("title",lbl);
  const label=card.createEl("span",{cls:"wb-lbl"});
  label.createEl("span",{cls:"wb-recent-label-full",text:lbl});
  label.createEl("span",{cls:"wb-recent-label-short",text:shortLbl,attr:{"aria-hidden":"true"}});
  const drawPanel=()=>{
    const next=panel.ownerDocument.createElement("div");
    renderFn(next);
    next.createEl("div",{cls:"wb-meta-title wb-recent-footer",text:lbl});
    if(panel.innerHTML!==next.innerHTML)panel.replaceChildren(...next.children);
  };
  const toggle=()=>{
    if(activeCard===card){closeDrawer();return;}
    if(activeCard){activeCard.classList.remove("is-active");activeCard.setAttribute("aria-expanded","false");}
    card.dispatchEvent(new CustomEvent(panelEvent,{bubbles:true}));
    activeCard=card;
    card.classList.add("is-active");card.setAttribute("aria-expanded","true");
    panel.hidden=false;panel.inert=false;
    rhythmInstance.refreshRecent=drawPanel;drawPanel();
  };
  card.addEventListener("click",toggle);
  card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle();}});
  return card;
};
addTab("最新笔记","最新",latestPanel);
addTab("最近浏览","最近",viewedPanel);
addTab("今日编辑","今日",recentPanel);
})();

function list(text,section){
  const lines=text.split(/\r?\n/),start=lines.findIndex(s=>s.trim()==="## "+section);
  if(start<0)return [];
  let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
  return lines.slice(start+1,end).filter(s=>/^\s*-\s+/.test(s)).map(s=>s.replace(/^\s*-\s+/,"").split("|").map(x=>x.trim()));
}
function loadingNote(parent,text){
  return parent.createEl("div",{cls:"wb-rhythm-loading",text});
}
let lastRenderedDate=null,renderSerial=0,planInputs=null;

async function render(indexRefresh=false){
  const thisRender=++renderSerial;
  if(!rhythmActive())return;
  const lookup=path=>app.vault.getAbstractFileByPath(path);
  const optional=file=>file?app.vault.read(file).catch(e=>{if(planInputs)throw e;return null;}):Promise.resolve(null);
  const cn=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  const nowDate=[cn.year,cn.month,cn.day].join("-");
  const monthNum=Number(cn.month),dayNum=Number(cn.day);
  const monthKey=nowDate.slice(0,7);
  const diaryPath="Diary/"+cn.year+"/"+monthKey+".md";
  const prev=prevMonthInfo(Number(cn.year),monthNum);
  const weekFile=lookup(WEEK_PLAN_SOURCE);
  const diaryFile=lookup(diaryPath);
  const prevDiaryFile=lookup(prev.path);
  let weekText,diaryText,prevDiaryText,nextInputs;
  try{
    [weekText,diaryText,prevDiaryText]=await Promise.all([optional(weekFile),optional(diaryFile),optional(prevDiaryFile)]);
    if(thisRender!==renderSerial||!rhythmActive())return;
    nextInputs=[weekFile,weekText,diaryFile,diaryText,prevDiaryFile,prevDiaryText,nowDate];
    if(indexRefresh&&planInputs&&nextInputs.every((value,i)=>value===planInputs[i]))return;
  }catch(e){
    if(thisRender===renderSerial&&rhythmActive()){
      if(!planInputs){
        resetLifeBody();
        boardsCore.replaceChildren();
        loadingNote(boardsCore,"当月主卡暂时无法读取，请检查同步后重试。");
      }else if(!indexRefresh)new Notice("当月主卡暂时无法刷新，请检查同步后重试。",2200);
    }
    console.warn("Home 生活节奏读取失败",e);
    return;
  }
  const draft=lifeCore.ownerDocument.createElement("div");
  const openFile=(path)=>app.workspace.openLinkText(path,"",false);
  const block=draft.createEl("div",{cls:"wb-month-block"});

  // 卡头：左「M 月」直达当月日记；右「上月总结 › · 年度地图 ›」。
  const head=block.createEl("div",{cls:"wb-month-block-head"});
  const monthTag=head.createEl("span",{cls:"wb-board-tag",text:String(monthNum)+" 月",attr:{role:"link",tabindex:"0","aria-label":"打开"+monthNum+"月日记",title:"打开本月日记"}});
  monthTag.addEventListener("click",()=>openFile(diaryPath));
  monthTag.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openFile(diaryPath);}});
  const headLinks=head.createEl("div",{cls:"wb-month-head-links"});
  if(prevDiaryFile){
    const prevLink=headLinks.createEl("a",{cls:"wb-month-block-year",text:"上月总结 ›",attr:{href:"#","aria-label":"打开上月总结",title:"打开上月总结"}});
    prevLink.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();openFile(prev.path);});
  }
  const yearLink=headLinks.createEl("a",{cls:"wb-month-block-year",text:"年度地图 ›",attr:{href:"#","aria-label":"打开年度生活地图",title:"打开年度生活地图"}});
  yearLink.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();openFile(YEAR_MAP_SOURCE);});

  // ① 本月主线（读自当月日记顶部）。
  const mainLine=parseMainLine(diaryText||"");
  const dirEl=block.createEl("div",{cls:"wb-month-dir"+(mainLine?"":" wb-month-dir-empty")});
  dirEl.setText(mainLine||"本月留白");

  // ② 这周在做什么（仅本周周重点 + 本周确定日期，单行列表上限 6 条，无类型胶囊）。
  const weekSec=block.createEl("section",{cls:"wb-month-sec wb-month-sec-focus"});
  weekSec.createEl("div",{cls:"wb-month-sec-label",text:"这周在做什么"});
  const {monday,sunday}=weekRangeOf(nowDate);
  const weekRows=list(weekText||"","周重点").filter(r=>r[0]===monday);
  const dateRows=list(weekText||"","确定日期").filter(r=>validDate(r[0])&&r[0]>=monday&&r[0]<=sunday);
  const weekItems=[
    ...weekRows.map(r=>{
      const typed=["持续","一次"].includes(r[1]);
      const main=typed?(r[2]||""):r.slice(2).join("／");
      const extra=typed&&r[3]?"（"+r.slice(3).join("／")+"）":"";
      return {date:null,body:(main+extra).trim()};
    }).filter(item=>item.body),
    ...dateRows.map(r=>({date:r[0].slice(5),body:r.slice(1).join("／").trim()})).filter(item=>item.body),
  ];
  if(weekItems.length){
    weekItems.slice(0,6).forEach(item=>{
      const r=weekSec.createEl("div",{cls:"wb-month-sec-row"});
      if(item.date){
        r.createEl("span",{cls:"wb-month-sec-date",text:item.date});
      }else{
        r.createEl("span",{cls:"wb-month-item-bullet",text:"·",attr:{"aria-hidden":"true"}});
      }
      r.createEl("span",{cls:"wb-month-sec-text",text:item.body});
    });
    if(weekItems.length>6){
      const morePlan=weekSec.createEl("a",{cls:"wb-month-inline-link",text:"还有更多，去每周计划看 ›",attr:{href:"#"}});
      morePlan.addEventListener("click",e=>{e.preventDefault();openFile(WEEK_PLAN_SOURCE);});
    }
  }else{
    const emptyPlan=weekSec.createEl("a",{cls:"wb-month-inline-link",text:"这周留白，去每周计划写一点 ›",attr:{href:"#"}});
    emptyPlan.addEventListener("click",e=>{e.preventDefault();openFile(WEEK_PLAN_SOURCE);});
  }

  // ③ 最近留痕：月初 1–3 号且本月未写日记时显示上月「本月一句话」；有日记后显示最近 2 天（单行）。
  const reviewSec=block.createEl("section",{cls:"wb-month-sec wb-month-review"});
  reviewSec.createEl("div",{cls:"wb-month-sec-label",text:"最近留痕"});
  const days=diaryParts(diaryText||"",monthKey);
  if(days.length){
    days.slice(-2).reverse().forEach(d=>{
      const r=reviewSec.createEl("div",{cls:"wb-month-review-row"});
      r.createEl("span",{cls:"wb-month-review-date",text:d.date.slice(5)});
      r.createEl("span",{cls:"wb-month-review-text",text:d.sentences.join(" ")});
    });
  }else{
    const lastQuote=dayNum<=3?parseMonthlyQuote(prevDiaryText||""):"";
    if(lastQuote){
      const quoteBox=reviewSec.createEl("div",{cls:"wb-month-last-quote"});
      quoteBox.createEl("span",{cls:"wb-month-review-date",text:"上月"});
      quoteBox.createEl("span",{cls:"wb-month-review-text is-quote",text:lastQuote});
    }else{
      reviewSec.createEl("div",{cls:"wb-month-sec-empty",text:"这个月还没留痕，想记什么直接跟 Muse 说。"});
    }
  }
  const more=reviewSec.createEl("a",{cls:"wb-month-block-more",text:"打开本月日记 ›",attr:{href:"#","aria-label":"打开本月日记",title:"打开本月日记"}});
  more.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();openFile(diaryPath);});

  if(thisRender!==renderSerial||!rhythmActive())return;
  resetLifeBody();
  boardsCore.replaceChildren(...draft.children);
  planInputs=nextInputs;
  lastRenderedDate=nowDate;
}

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
    loadingNote(boardsCore,"当月主卡暂时无法显示，请重新打开首页。");
  }
  console.warn("Home 生活节奏渲染失败",error);
}
void render().catch(reportRenderError);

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
