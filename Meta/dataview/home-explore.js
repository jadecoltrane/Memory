// Home 全页双击防护统一入口：延迟加载同一 Dataview view，监听由组件卸载释放。
try {
  await dv.view("Meta/dataview/home-doubletap", {container:dv.container,component:dv.component,path:dv.current()?.file?.path});
} catch (error) {
  console.warn("Home double-tap protection unavailable",error);
}
// 随机重逢:选中的笔记存 localStorage,重开页面保持不变,点击卡片或主动横滑才换一篇；只有重逢文字出口打开原笔记(存的那篇被删/改名则退回随机一篇)

const REUNION_KEY = "wb-reunion-pick";
const open = (path) => app.workspace.openLinkText(path, "/", false);
// 不走 dv.pages('"Notes"') 这种文件夹源:macOS 文件系统不分大小写,只改大小写的重命名
// Obsidian 监听不到,内存索引里的路径大小写会跟磁盘对不上,文件夹源就静默匹配不到任何东西
const pagesIn = (top) => {
  const prefix = top.toLowerCase() + "/";
  return dv.pages().where((p) => p.file.path.toLowerCase().startsWith(prefix));
};
// 日期只取真实 frontmatter created；Git 同步会改变文件系统时间。
const reunionCreated = pick => {
  try {
    if(!pick.created)return null;
    const date=dv.date(pick.created);
    if(!date?.isValid)return null;
    // 日期型 created 保留记录本身的日历日；今天按北京时间计算。
    const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
    const today=Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day));
    const created=Date.UTC(date.year,date.month-1,date.day);
    const days=Math.round((today-created)/86400000);
    return Number.isFinite(days)&&days>=0 ? days : null;
  } catch (_) { return null; }
};
const reunionView = dv.container.ownerDocument.defaultView || window;
let reunionDisposed=false;
dv.component?.register?.(()=>{reunionDisposed=true;try{reunionSection?.remove();}catch(_){}});
const reunionReadWithin=async (read,ms=4000)=>{
  let timer;
  try{
    return await Promise.race([
      Promise.resolve().then(read),
      new Promise((_,reject)=>{timer=reunionView.setTimeout(()=>reject(new Error("重逢笔记读取超时")),ms);})
    ]);
  }finally{if(timer!==undefined)reunionView.clearTimeout(timer);}
};
const readReunionNote=async path=>{
  const file=app.vault.getAbstractFileByPath(path);
  if(file){
    try{
      const raw=await reunionReadWithin(()=>app.vault.cachedRead(file));
      if(typeof raw==="string")return raw;
    }catch(error){console.warn("Home reunion vault read fallback",error);}
  }
  const raw=await reunionReadWithin(()=>dv.io.load(path));
  if(typeof raw!=="string")throw new Error("重逢笔记内容尚未同步");
  return raw;
};
const reunionReduced = () => Boolean(reunionView.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
let reunionBusy=false,reunionCurrent=null,reunionDrag=null,reunionSuppressUntil=0,reunionSignature=null;
const reunionAnimations=new Set();
const reunionAnimate = async (el,frames,duration,easing="cubic-bezier(.22,.7,.25,1)") => {
  if(reunionReduced()||reunionDisposed||typeof el.animate!=="function")return;
  let animation;
  try {
    animation=el.animate(frames,{duration,easing});
    reunionAnimations.add(animation);
    await animation.finished;
  } catch (_) {} finally { if(animation)reunionAnimations.delete(animation); }
};
const reunionPose = x => "translate3d("+x+"px,0,0) rotate("+(x*.025)+"deg)";
const reunionResetDrag = () => {
  reunionDrag=null;
  reunionEl.classList.remove("wb-reunion-dragging");
  reunionEl.style.removeProperty("transform");
  reunionWrap.classList.remove("wb-reunion-motion");
};
const renderReunion = async (container, forceNew = false, direction = -1, startX = 0, onlyChanged = false) => {
  const arr=pagesIn("Notes").array();
  if(!arr.length){
    if(container.dataset.reunionState!=="empty")showReunionStatus("暂无可重逢的笔记","empty");
    reunionCurrent=null;reunionSignature=null;
    // 索引还没好：别把空状态当“已就绪”，下次刷新再试。
    initialReunionReady=false;
    return false;
  }
  const prior=reunionCurrent;
  let pick,cur=prior;
  if(!cur){try { cur=reunionView.localStorage.getItem(REUNION_KEY); } catch (_) {}}
  if(!forceNew&&cur)pick=arr.find(p=>p.file.path===cur);
  if(!pick){
    const pool=(forceNew&&cur&&arr.length>1)?arr.filter(p=>p.file.path!==cur):arr;
    pick=pool[Math.floor(Math.random()*pool.length)];
  }
  if(forceNew&&pick.file.path===reunionCurrent)return false;
  // 先读取新摘录，再原位替换，避免刷新闪屏。
  const raw=await readReunionNote(pick.file.path);
  if(onlyChanged&&(reunionBusy||reunionDrag||reunionCurrent!==prior||reunionDisposed))return false;
  const body = (raw || "")
    .replace(/^---[\s\S]*?---\s*/, "")
    .replace(/^#{1,6}\s+.*$/gm, "")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/[#>*\x60_]/g, "")
    .trim();
  const para=body.split(/\n\s*\n/).map(s=>s.replace(/\s+/g," ").trim()).find(Boolean)||"";
  const snippet=para; // 由实际可用宽度与四行 CSS 限制摘录，不提前按字符截断。
  const days=reunionCreated(pick);
  const signature=JSON.stringify([pick.file.path,pick.file.name,pick.file.folder,days,snippet]);
  if(reunionDisposed||reunionSection.parentNode!==dv.container||(onlyChanged&&signature===reunionSignature))return false;
  const animateSwap=forceNew&&!reunionReduced()&&typeof container.animate==="function"&&Boolean(container.querySelector(".wb-reunion-note-main"));
  let outgoing=null,oldHeight=0,oldWrapHeight=0;
  if(animateSwap){
    // 保留真实旧卡外观作为临时上层；新内容在原卡渲染，避免只换文字的淡入。
    // 拖动时 bounding rect 含旋转；使用布局尺寸，不把旋转外接框误当作卡片高度。
    oldHeight=container.offsetHeight;
    oldWrapHeight=reunionWrap.offsetHeight;
    reunionWrap.style.height=oldWrapHeight+"px";
    outgoing=container.cloneNode(true);
    outgoing.classList.remove("wb-reunion-dragging");
    outgoing.classList.add("wb-reunion-outgoing");
    outgoing.setAttribute("aria-hidden","true");
    outgoing.setAttribute("inert","");
    outgoing.removeAttribute("aria-busy");
    outgoing.style.removeProperty("transform");
    outgoing.style.height=oldHeight+"px";
    for(const node of outgoing.querySelectorAll("button,[tabindex],a"))node.tabIndex=-1;
    reunionWrap.classList.add("wb-reunion-motion");
    reunionWrap.appendChild(outgoing);
  }
  reunionCurrent=pick.file.path;reunionSignature=signature;
  container.dataset.reunionState="ready";
  try { reunionView.localStorage.setItem(REUNION_KEY,pick.file.path); } catch (_) {}
  container.classList.remove("wb-reunion-dragging");
  container.style.removeProperty("transform");
  container.replaceChildren();
  const head=container.createEl("div",{cls:"wb-reunion-note-head"});
  head.createEl("span",{cls:"wb-reunion-note-kicker",text:"随机重逢"});
  const main=container.createEl("div",{cls:"wb-reunion-note-main",attr:{role:"button",tabindex:"0","aria-label":"换一篇随机重逢，当前："+pick.file.name}});
  main.createEl("div",{cls:"wb-reunion-note-title",text:pick.file.name});
  main.createEl("div",{cls:"wb-reunion-note-excerpt",text:snippet||"暂无可用摘录"});
  const foot=container.createEl("div",{cls:"wb-reunion-note-foot"});
  const folder=String(pick.file.folder||"").split("/").filter(Boolean).pop();
  foot.createEl("span",{cls:"wb-reunion-note-mark",text:folder&&folder.toLowerCase()!=="notes"?folder:"笔记库"});
  const stamp=foot.createEl("button",{cls:"wb-reunion-note-stamp",attr:{type:"button","aria-label":"打开原笔记："+pick.file.name,title:"打开原笔记"}});
  stamp.onclick=event=>{
    event.preventDefault();event.stopPropagation();
    if(!reunionBusy)open(pick.file.path);
  };
  if(days!==null&&days>0){
    stamp.createEl("span",{cls:"wb-reunion-note-date",text:String(days)});
    stamp.createEl("span",{text:" 天 · 去重逢 ›"});
  } else {
    stamp.createEl("span",{text:days===0?"今天 · 去重逢 ›":"去重逢 ›"});
  }
  container.onclick=event=>{
    if(reunionBusy||Date.now()<reunionSuppressUntil||event.target.closest?.("button,a,input")||String(reunionView.getSelection?.()||""))return;
    void changeReunion(-1,0,container.ownerDocument.activeElement===main?"main":null);
  };
  main.onkeydown=event=>{
    if(event.key==="Enter"||event.key===" "){
      event.preventDefault();event.stopPropagation();
      void changeReunion(-1,0,"main");
    }
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
      event.preventDefault();event.stopPropagation();
      void changeReunion(event.key==="ArrowLeft"?-1:1,0,"main");
    }
  };
  if(outgoing){
    const distance=Math.max(54,Math.min(116,container.offsetWidth*.32));
    const target=direction*distance;
    const newWrapHeight=oldWrapHeight+container.offsetHeight-oldHeight;
    // 三条动画使用同一时间轴并保持终帧，旧卡不会在提前结束后闪回；
    // 高度由旧值过渡到真实新值，动画完成前不释放布局。
    const held=[];
    const hold=(el,frames)=>{
      const animation=el.animate(frames,{duration:320,easing:"cubic-bezier(.22,.7,.25,1)",fill:"both"});
      held.push(animation);reunionAnimations.add(animation);
    };
    try {
      hold(outgoing,[{transform:reunionPose(startX),opacity:1},{transform:"translate3d("+target+"px,-3px,0) rotate("+(direction*4)+"deg)",opacity:0}]);
      hold(container,[{transform:"translate3d(12px,14px,0) rotate(1.35deg)"},{transform:"translate3d(0,0,0) rotate(0deg)"}]);
      if(newWrapHeight!==oldWrapHeight)hold(reunionWrap,[{height:oldWrapHeight+"px"},{height:newWrapHeight+"px"}]);
      await Promise.allSettled(held.map(animation=>animation.finished));
    } finally {
      // 在同一个任务内先移除旧卡，再解除终帧；新卡回到自然尺寸。
      outgoing.remove();
      reunionWrap.style.removeProperty("height");
      for(const animation of held){animation.cancel();reunionAnimations.delete(animation);}
    }
  }
  return true;
};
// 卡片点击和横滑共用一把锁；先载入下一篇，旧卡在此期间仍保持可见。
const changeReunion = async (direction=-1,startX=0,focusTarget=null) => {
  if(reunionBusy||reunionDisposed||!reunionCurrent)return;
  reunionBusy=true;
  reunionSuppressUntil=Date.now()+500;
  reunionEl.setAttribute("aria-busy","true");
  try {
    const changed=await renderReunion(reunionEl,true,direction,startX);
    if(!changed&&startX&&!reunionDisposed){
      await reunionAnimate(reunionEl,[{transform:reunionPose(startX)},{transform:reunionPose(0)}],180);
    }
    if(!reunionDisposed&&focusTarget){
      reunionEl.querySelector(".wb-reunion-note-main")?.focus({preventScroll:true});
    }
  } catch (error) {
    console.warn("Home reunion swipe failed",error);
  } finally {
    reunionResetDrag();
    reunionEl.removeAttribute("aria-busy");
    reunionWrap.style.removeProperty("height");
    reunionBusy=false;
    reunionSuppressUntil=Date.now()+200;
  }
};
const bindReunionSwipe = () => {
  // 仅触摸/触控笔启动拖动；鼠标继续支持选择文字和点击卡片换篇。
  reunionEl.addEventListener("pointerdown",event=>{
    if(reunionBusy||!reunionCurrent||reunionDrag||!event.isPrimary||!["touch","pen"].includes(event.pointerType)||event.target.closest?.("button,a,input"))return;
    reunionDrag={id:event.pointerId,x:event.clientX,y:event.clientY,dx:0,pose:0,active:false};
  },{passive:true});
  reunionEl.addEventListener("pointermove",event=>{
    const drag=reunionDrag;
    if(!drag||drag.id!==event.pointerId||reunionBusy)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.active){
      if(Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)){reunionResetDrag();return;}
      if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.3)return;
      drag.active=true;
      reunionWrap.classList.add("wb-reunion-motion");
      reunionEl.classList.add("wb-reunion-dragging");
      try{reunionEl.setPointerCapture(event.pointerId);}catch(_){}
    }
    if(event.cancelable)event.preventDefault();
    drag.dx=dx;
    drag.pose=Math.sign(dx)*Math.min(42,Math.abs(dx)*.65);
    if(!reunionReduced())reunionEl.style.transform=reunionPose(drag.pose);
  },{passive:false});
  const finish=async (event,cancelled=false)=>{
    const drag=reunionDrag;
    if(!drag||drag.id!==event.pointerId)return;
    reunionDrag=null;
    try{if(reunionEl.hasPointerCapture(event.pointerId))reunionEl.releasePointerCapture(event.pointerId);}catch(_){}
    if(!drag.active){reunionResetDrag();return;}
    reunionSuppressUntil=Date.now()+500;
    if(!cancelled&&Math.abs(drag.dx)>=52){
      await changeReunion(Math.sign(drag.dx),drag.pose);
    }else{
      reunionBusy=true;
      try{await reunionAnimate(reunionEl,[{transform:reunionPose(drag.pose)},{transform:reunionPose(0)}],180);}
      finally{reunionResetDrag();reunionBusy=false;reunionSuppressUntil=Date.now()+200;}
    }
  };
  reunionEl.addEventListener("pointerup",event=>{void finish(event);});
  reunionEl.addEventListener("pointercancel",event=>{void finish(event,true);});
  reunionEl.addEventListener("lostpointercapture",event=>{void finish(event,true);});
  dv.component?.register?.(()=>{
    for(const animation of reunionAnimations)animation.cancel();
    reunionAnimations.clear();
    reunionResetDrag();
    reunionWrap.style.removeProperty("height");
    reunionWrap.querySelectorAll(".wb-reunion-outgoing").forEach(node=>node.remove());
  });
};
// 脚本重跑时（文件同步后 Dataview 重新执行），旧实例的重逢区可能还留在
// dv.container 里：先清掉，免得出现两个重逢卡。
for(const stale of [...dv.container.querySelectorAll(":scope > .wb-reunion-section")])stale.remove();

const reunionSection = dv.container.createEl("section", { cls: "wb-explore wb-reunion-section", attr: {"aria-label":"随机重逢"} });
const reunionWrap = reunionSection.createEl("div", { cls: "wb-reunion-note-wrap" });
// 背纸是真实独立 DOM 节点，不依赖负 z-index 或主题伪元素。
reunionWrap.createEl("div", { cls: "wb-reunion-back-paper", attr: {"aria-hidden":"true"} });
const reunionEl = reunionWrap.createEl("article", { cls: "wb-reunion-note" });
bindReunionSwipe();
// 首载直接在本内容实例执行；离线构造的真实节点也可安全填入文本，不等待栏目挂载。
let initialReunionLoading=false,initialReunionReady=false;
const showReunionStatus=(message,state)=>{
  if(reunionDisposed)return;
  reunionEl.replaceChildren();
  reunionEl.onclick=null;
  reunionEl.dataset.reunionState=state;
  reunionEl.createEl("div",{cls:"wb-reunion-note-empty",text:message,attr:{role:"status"}});
  if(state!=="loading"){
    const retry=reunionEl.createEl("button",{cls:"wb-reunion-retry wb-action-pill",text:"重试",attr:{type:"button","aria-label":"重新读取随机重逢"}});
    retry.onclick=event=>{event.stopPropagation();initialReunionReady=false;ensureInitialReunion();};
  }
};
const ensureInitialReunion=()=>{
  if(reunionDisposed||initialReunionLoading||initialReunionReady)return;
  initialReunionLoading=true;
  showReunionStatus("正在读取随机重逢…","loading");
  reunionEl.setAttribute("aria-busy","true");
  void renderReunion(reunionEl).then(()=>{
    if(reunionDisposed)return;
    if(reunionEl.querySelector(".wb-reunion-note-main")){
      reunionEl.dataset.reunionState="ready";
      initialReunionReady=true;
    } else if(reunionEl.dataset.reunionState!=="empty")showReunionStatus("随机重逢暂未加载","error");
    // 状态还是 empty（索引还没好）时不把 initialReunionReady 置 true，
    // 下次 Dataview 刷新会自动再试，不用她点重试。
  }).catch(error=>{
    if(!reunionDisposed){
      reunionCurrent=null;
      showReunionStatus("随机重逢暂未加载，请重试","error");
    }
    console.warn("Home reunion load failed",error);
  }).finally(()=>{
    initialReunionLoading=false;
    reunionEl.removeAttribute("aria-busy");
  });
};
ensureInitialReunion();
// 阅读的索引刷新保留重逢卡；真实内容变化才更新。
{
  const component=dv.component,container=dv.container;
  if(component?.container===container&&typeof component.script==="string"&&typeof component.render==="function"){
    const original=component.render,script=component.script,own=Object.getOwnPropertyDescriptor(component,"render");
    let checking=false;
    const refresh=async function(...args){
      if(!component.settings?.enableDataviewJs||component.script!==script||reunionDisposed||
        reunionSection.parentNode!==container||!container.closest(".markdown-preview-view.workbench")){restore();return original.apply(this,args);}
      if(checking||reunionBusy||reunionDrag||initialReunionLoading)return;
      if(!initialReunionReady){ensureInitialReunion();return;}
      checking=true;
      try{
        await renderReunion(reunionEl,false,-1,0,true);
      }catch(e){console.warn("Home 重逢刷新失败，保留当前内容",e);}
      finally{checking=false;}
    };
    const restore=()=>{
      if(component.render!==refresh)return;
      if(own)Object.defineProperty(component,"render",own);else delete component.render;
    };
    if(Reflect.set(component,"render",refresh))component.register(restore);
  }
}
