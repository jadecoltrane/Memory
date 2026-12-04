// Home 全页双击防护统一入口：延迟加载同一 Dataview view，监听由组件卸载释放。
try {
  await dv.view("Meta/dataview/home-doubletap", {container:dv.container,component:dv.component,path:dv.current()?.file?.path});
} catch (error) {
  console.warn("Home double-tap protection unavailable",error);
}
// 随机重逢:选中的笔记存 localStorage,重开页面保持不变,点击卡片或主动横滑才换一篇；只有重逢胶囊打开原笔记(存的那篇被删/改名则退回随机一篇)
// 探索的独立渲染控制器；仅当前 Home 视图，不依赖统计或随机笔记数据。
const editorialRoot=()=>dv.container.closest(".workbench")||
  dv.container.closest(".workspace-leaf")||dv.container;
const editorialSelector='.callout[data-callout="draw"],.callout[data-callout="read"]';
const editorialMobile=()=>Boolean(
  app.isMobile===true||document.body.classList.contains("is-mobile")||
  (window.matchMedia?.("(hover: none) and (pointer: coarse)")?.matches&&window.innerWidth<=600)
);
const setEditorialPlatform=()=>{
  const root=editorialRoot(),mobile=editorialMobile();
  if(root.matches?.(".workbench"))root.classList.toggle("wb-editorial-mobile",mobile);
  for(const view of root.querySelectorAll(".workbench"))view.classList.toggle("wb-editorial-mobile",mobile);
  return mobile;
};
// 今日抽卡：内部按钮保留开关状态；界面不显示独立展开箭头。
// 票根入口独立于答案渲染时序；兼容旧版面板缓存及晚到的原生段落。
function isDrawAnswerText(value){
  return /^参考答案\s*[:：]\s*\S/.test(String(value||"").trim());
}
// 原生答案节点优先；仅在无法找到节点时，按当前 Home 源码的 draw 段兜底，不跨 Callout 取答案。
function readDrawAnswerSource(raw){
  const lines=String(raw||"").split(/\r?\n/);
  let inside=false,answer=[];
  for(const line of lines){
    if(/^\s*>\s*\[!draw\](?:[+-])?(?:\s|$)/i.test(line)){inside=true;continue;}
    if(!inside)continue;
    if(!/^\s*>/.test(line)||/^\s*>\s*\[![\w-]+\]/.test(line))break;
    const body=line.replace(/^\s*>\s?/,"");
    if(!answer.length){
      const normalized=body.replace(/^\s*\*\*参考答案\s*[:：]?\*\*\s*[:：]?\s*/,"参考答案：");
      if(/^参考答案\s*[:：]/.test(normalized.trim()))answer.push(normalized.trim());
    }else answer.push(body);
  }
  return answer.join("\n").trim();
}
const drawBindings=new WeakMap();
const findRenderedDrawAnswer=content=>[...content.querySelectorAll("p")].find(node=>
  !node.closest(".wb-ticket-stub,.wb-draw-sources,.wb-draw-answer-preview")&&isDrawAnswerText(node.textContent));
const bindDrawNoteLink=content=>{
  const question=content.querySelector(":scope > ol > li:first-child")||content.querySelector(":scope > h4");
  const source=content.querySelector(":scope > .wb-draw-sources a[data-href],:scope > .wb-draw-sources a[href]")||
    [...content.children].find(node=>node.tagName==="P"&&!isDrawAnswerText(node.textContent)&&node.querySelector("a.internal-link[href],a[data-href]"))?.querySelector("a.internal-link[href],a[data-href]");
  const target=source?.getAttribute("data-href")||source?.getAttribute("href");
  if(!question||!target)return;
  const text=question.querySelector(":scope > p")||question;
  let anchor=text.querySelector(":scope > a.wb-draw-note-link");
  if(!anchor){
    // 不嵌套已有链接；原生题内链接及底部来源始终独立可用。
    if(text.querySelector("a,button,input,textarea,select"))return;
    anchor=content.ownerDocument.createElement("a");
    anchor.className="internal-link wb-draw-note-link";
    while(text.firstChild)anchor.appendChild(text.firstChild);
    text.appendChild(anchor);
  }
  if(anchor.getAttribute("data-href")!==target){
    anchor.setAttribute("data-href",target);
    anchor.setAttribute("href",target);
  }
  anchor.onclick=event=>{
    event.stopPropagation();
    event.preventDefault();
    if(content.ownerDocument.defaultView.getSelection?.()?.toString())return;
    void app.workspace.openLinkText(target,dv.current().file.path,Boolean(event.metaKey||event.ctrlKey));
  };
};
const enhanceDraw=(card,title,content)=>{
  const ol=content.querySelector(":scope > ol"),question=ol?.firstElementChild||content.querySelector(":scope > h4");
  const oldStub=content.querySelector(":scope > .wb-ticket-stub");
  const binding=oldStub&&drawBindings.get(oldStub);
  if(binding?.title===title&&binding?.content===content){
    const late=findRenderedDrawAnswer(content);
    if(late)binding.attachAnswer(late);
    bindDrawNoteLink(content);
    return;
  }
  // 在删除旧副券之前先取回真实答案，包括旧版本放在直接子面板中的答案。
  const legacyPanel=content.querySelector(":scope > .wb-draw-answer-panel");
  const restored=oldStub?.querySelector(".wb-draw-answer-body > p")||legacyPanel?.querySelector(".wb-draw-answer-body > p");
  const wasOpen=Boolean((oldStub||legacyPanel)&&card.classList.contains("wb-draw-answer-open"));
  if(restored&&!restored.classList.contains("wb-ticket-fallback"))content.insertBefore(restored,oldStub||legacyPanel);
  oldStub?.remove();
  legacyPanel?.remove();
  content.querySelector(":scope > .wb-draw-answer-preview")?.remove();
  title.querySelector(".wb-draw-answer-toggle")?.remove();
  // 去除旧问题节点上的点击监听，避免与新副券重复触发。
  if(question?.classList.contains("wb-draw-question-toggle")){
    const clean=question.cloneNode(true);
    clean.classList.remove("wb-draw-question-toggle");
    for(const attr of ["role","tabindex","aria-expanded"])clean.removeAttribute(attr);
    question.replaceWith(clean);
  }
  const answer=findRenderedDrawAnswer(content);
  const source=Array.from(content.children).find(x=>x.tagName==="P"&&x!==answer&&x.querySelector("a.internal-link[href],a[data-href]"));
  const link=source?.querySelector("a[href],a[data-href]");
  let row=content.querySelector(":scope > .wb-draw-sources");
  if(link&&!row){
    row=content.createEl("div",{cls:"wb-seed-sources wb-draw-sources"});
    row.createEl("span",{text:"来源 · "});row.appendChild(link.cloneNode(true));
  }
  if(row&&source)source.classList.add("wb-draw-original-source");
  if(row)content.appendChild(row);
  bindDrawNoteLink(content);
  if(ol)Array.from(ol.children).slice(1).forEach(x=>{x.hidden=true;});
  card.classList.add("wb-explore-entry","wb-explore-draw","wb-ticket");
  title.removeAttribute("role");title.removeAttribute("tabindex");title.removeAttribute("aria-expanded");
  // 即使正文尚未渲染完成，也生成可见、可点击的副券。
  const stub=content.createEl("div",{cls:"wb-ticket-stub"});
  const button=stub.createEl("button",{cls:"wb-ticket-toggle",text:"回看当时的想法",attr:{type:"button","aria-expanded":"false"}});
  const panel=stub.createEl("div",{cls:"wb-draw-answer-panel",attr:{"aria-hidden":"true"}});
  const inner=panel.createEl("div",{cls:"wb-draw-answer-inner",attr:{inert:""}});
  const body=inner.createEl("div",{cls:"wb-draw-answer-body"});
  let actual=null,loading=false;
  const attachAnswer=node=>{
    if(!node||node===actual)return;
    body.replaceChildren(node);
    node.hidden=false;actual=node;
  };
  if(answer)attachAnswer(answer);
  const ensureAnswer=async()=>{
    if(actual||loading)return;
    const native=findRenderedDrawAnswer(content);
    if(native){attachAnswer(native);return;}
    loading=true;
    body.textContent="正在读取当时的想法…";
    try{
      const file=app.vault.getAbstractFileByPath(dv.current().file.path);
      const raw=file?await app.vault.cachedRead(file):"";
      if(!stub.isConnected||drawBindings.get(stub)?.content!==content||actual)return;
      const late=findRenderedDrawAnswer(content);
      if(late){attachAnswer(late);return;}
      const text=readDrawAnswerSource(raw);
      if(text&&isDrawAnswerText(text)){
        const p=content.ownerDocument.createElement("p");
        p.className="wb-ticket-fallback";p.textContent=text;
        attachAnswer(p);
      }else body.textContent="暂未找到当时的记录，请稍后再试或查看原笔记。";
    }catch(error){
      if(stub.isConnected&&!actual)body.textContent="回顾内容读取失败，请收起后重试。";
      console.warn("Home draw answer fallback failed",error);
    }finally{loading=false;}
  };
  const setOpen=open=>{
    card.classList.toggle("wb-draw-answer-open",open);
    button.textContent=open?"收起回顾":"回看当时的想法";
    button.setAttribute("aria-expanded",String(open));
    panel.setAttribute("aria-hidden",String(!open));
    inner.toggleAttribute("inert",!open);
    if(open)void ensureAnswer();
  };
  // 主券题目打开来源笔记；仅副券操作区开合，已展开正文保持阅读和选字。
  const isNativeControl=event=>Boolean(event.target.closest?.("a,input,textarea,select,[contenteditable=true],button:not(.wb-ticket-toggle)"));
  const hasSelection=()=>Boolean(String(card.ownerDocument.defaultView.getSelection?.()||""));
  const toggleAnswer=()=>setOpen(!card.classList.contains("wb-draw-answer-open"));
  for(const type of ["pointerdown","pointerup","mousedown","mouseup","touchstart","touchend","touchcancel"]){
    stub.addEventListener(type,event=>{
      if(isNativeControl(event))return;
      // 不取消触摸默认行为，保留纵向滚动与浏览器合成的正常 click。
      event.stopPropagation();
    },{passive:true});
  }
  stub.addEventListener("dblclick",event=>{
    if(isNativeControl(event))return;
    event.stopPropagation();
    if(event.target.closest?.(".wb-ticket-toggle")||!event.target.closest?.(".wb-draw-answer-body"))event.preventDefault();
  });
  // 键盘激活仍走按钮原生 click；避免编辑器全局快捷键抢走 Enter/空格。
  for(const type of ["keydown","keyup"]){
    button.addEventListener(type,event=>{
      if(event.key==="Enter"||event.key===" ")event.stopPropagation();
    });
  }
  let lastToggleAt=-Infinity;
  const handleToggle=event=>{
    event.preventDefault();event.stopPropagation();
    const now=card.ownerDocument.defaultView.performance.now();
    // 过滤同一短间隔的重复点击，尤其是手机快速连点。
    if(event.detail>1||now-lastToggleAt<260)return;
    lastToggleAt=now;
    toggleAnswer();
  };
  button.onclick=handleToggle;
  stub.onclick=event=>{
    if(!stub.contains(event.target)||isNativeControl(event)||event.target.closest?.(".wb-ticket-toggle,.wb-draw-answer-panel"))return;
    if(hasSelection()){event.stopPropagation();return;}
    handleToggle(event);
  };
  drawBindings.set(stub,{title,content,attachAnswer});
  setOpen(wasOpen);
};
// 恢复 v2.136 的正文轻触识别；开合只由按钮状态和两块互斥区域控制。
const exploreReadingOpen=new Map();
const cardReadingBindings=new Map();
const bindCardReadingClick=card=>{
  if(cardReadingBindings.has(card))return;
  let gesture=null;
  const start=event=>{
    gesture=event.isPrimary?{id:event.pointerId,x:event.clientX,y:event.clientY,at:card.ownerDocument.defaultView.performance.now(),moved:false}:null;
  };
  const track=event=>{
    if(gesture&&event.pointerId===gesture.id&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>10)gesture.moved=true;
  };
  const cancel=()=>{if(gesture)gesture.moved=true;};
  const click=event=>{
    const moved=gesture?.moved||(gesture&&card.ownerDocument.defaultView.performance.now()-gesture.at>500);
    gesture=null;
    const button=card.querySelector(".wb-reading-button");
    if(moved||!button||button.hidden||event.defaultPrevented)return;
    // 桌面双击选字不应让阅读卡在第二次 click 时折叠。
    if(event.detail>1&&!card.ownerDocument.body.classList.contains("is-mobile"))return;
    const target=event.target;
    if(!target?.closest?.(".wb-reading-excerpt,.wb-reading-body")||
      target.closest("a,button,summary,input,textarea,select,[role='button'],[contenteditable='true'],.wb-seed-sources"))return;
    if(card.ownerDocument.getSelection?.()?.toString())return;
    // 捕获正文轻触，避免 Obsidian 或残留的冒泡监听把一次点击重复折叠。
    event.preventDefault();event.stopPropagation();
    button.click();
  };
  card.addEventListener("pointerdown",start,{passive:true});
  card.addEventListener("pointermove",track,{passive:true});
  card.addEventListener("pointerup",track,{passive:true});
  card.addEventListener("pointercancel",cancel,{passive:true});
  card.addEventListener("click",click,true);
  cardReadingBindings.set(card,()=>{
    card.removeEventListener("pointerdown",start);
    card.removeEventListener("pointermove",track);
    card.removeEventListener("pointerup",track);
    card.removeEventListener("pointercancel",cancel);
    card.removeEventListener("click",click,true);
  });
};
const clearCardReadingBindings=host=>{
  for(const [card,unbind] of cardReadingBindings){
    if(!host||!card.isConnected||!host.contains(card)){unbind();cardReadingBindings.delete(card);}
  }
};
const prepareExploreReading=(card,content,heading)=>{
  let body=content.querySelector(":scope > .wb-reading-body");
  // 旧预览是生成内容，不得再次进入真实正文。保留原始链接和嵌套引用。
  const obsolete=".wb-reading-preview,.wb-reading-controls,.wb-reading-toggle,.wb-reading-actions,.wb-reading-expand,.wb-explore-native";
  for(const node of [...content.querySelectorAll(obsolete),...card.querySelectorAll(":scope > .callout-title > .wb-explore-native")])node.remove();
  for(const meta of content.querySelectorAll(".wb-reading-source-meta"))meta.replaceWith(...meta.childNodes);
  for(const prior of content.querySelectorAll(":scope > .wb-reading-scroll")){
    for(const node of [...prior.children])content.insertBefore(node,prior);
    prior.remove();
  }
  if(!body){body=content.createEl("div",{cls:"wb-reading-body"});heading.after(body);}
  for(const node of [...content.children]){
    if(node===heading||node===body||node.matches(".wb-seed-sources,.wb-reading-excerpt,.wb-reading-footer"))continue;
    node.hidden=false;body.appendChild(node);
  }
  card.classList.remove("wb-explore-expanded","wb-reading-full","wb-reading-foldable","wb-reading-open");
  content.classList.remove("wb-reading-preview-card","wb-reading-collapsed");
  return body;
};
const syncExploreSources=(content,body,kind)=>{
  let sources=content.querySelector(":scope > .wb-seed-sources");
  const rows=[...body.children].filter(node=>node.tagName==="P"&&
    /^(?:参考研究|参考资料|参考来源|参考文献|资料来源|阅读来源|引文出处|来源|原文|原笔记|出处)[：:]\s*/.test(node.textContent.trim())&&
    node.querySelector("a[href],a[data-href]"));
  if(rows.length&&!sources)sources=content.createEl("div",{cls:"wb-seed-sources"+(kind==="read"?" wb-read-sources":"")});
  if(sources){
    for(const row of rows){row.classList.add("wb-reading-source-line");sources.appendChild(row);}
    if(!sources.querySelector(":scope > .wb-reading-source-line")){sources.remove();return;}
    sources.hidden=false;
    if(sources.previousElementSibling!==body)body.after(sources);
  }
};
// 一读预览保留行内链接的可读性与跳转；仅复制必要属性，不复制控件、ID 或事件。
const buildReadingExcerpt=(body,preview,kind)=>{
  const doc=body.ownerDocument,draft=doc.createElement("div");
  const walk=node=>{
    if(node.nodeType===3){draft.appendChild(doc.createTextNode((node.textContent||"").replace(/\s+/g," ")));return;}
    if(node.nodeType!==1)return;
    if(node.classList.contains("wb-claim-badge")){
      const badge=doc.createElement("span");
      badge.className="wb-claim-badge";
      badge.dataset.claimKind=node.dataset.claimKind;
      badge.textContent=node.textContent;
      draft.appendChild(badge);
      return;
    }
    if(node.matches("script,style,button,input,textarea,select"))return;
    if(kind==="read"&&node.matches("a[href],a[data-href]")&&!node.querySelector("img")){
      const href=node.getAttribute("href")||node.getAttribute("data-href")||"";
      const internal=node.classList.contains("internal-link")||node.hasAttribute("data-href");
      if(internal||/^https?:\/\//i.test(href)){
        const link=doc.createElement("a");
        link.className=internal?"internal-link":"external-link";
        if(node.classList.contains("is-unresolved"))link.classList.add("is-unresolved");
        link.setAttribute("href",href);
        if(internal)link.setAttribute("data-href",node.getAttribute("data-href")||href);
        else{link.setAttribute("target","_blank");link.setAttribute("rel","noopener noreferrer");}
        link.textContent=node.textContent;
        draft.appendChild(link);
        return;
      }
    }
    if(node.matches("br,p,li,blockquote,h1,h2,h3,h4,h5,h6"))draft.appendChild(doc.createTextNode(" "));
    for(const child of node.childNodes)walk(child);
    if(node.matches("p,li,blockquote,h1,h2,h3,h4,h5,h6"))draft.appendChild(doc.createTextNode(" "));
  };
  for(const node of body.children)walk(node);
  if(preview.innerHTML!==draft.innerHTML)preview.replaceChildren(...draft.childNodes);
};
const notifyReadingLayout=node=>{
  const root=node?.closest(".markdown-preview-view.workbench");
  if(root)root.dispatchEvent(new root.ownerDocument.defaultView.Event("wb-reading-layout"));
};
const bindExploreReading=(card,content,body,kind)=>{
  // div 不受宿主强制显示首段 p 的规则影响。
  const preview=content.querySelector(":scope > .wb-reading-excerpt")||
    content.createEl("div",{cls:"wb-reading-excerpt"});
  buildReadingExcerpt(body,preview,kind);
  if(preview.nextElementSibling!==body)body.before(preview);
  const footer=content.querySelector(":scope > .wb-reading-footer")||
    content.createEl("div",{cls:"wb-reading-footer"});
  const button=footer.querySelector(":scope > .wb-reading-button")||
    footer.createEl("button",{cls:"wb-reading-button",attr:{type:"button"}});
  if(footer!==content.lastElementChild)content.appendChild(footer);
  const renderReading=open=>{
    preview.hidden=open;
    body.hidden=!open;
    const label=open?"收起":"展开全文";
    if(button.textContent!==label)button.textContent=label;
    if(button.getAttribute("aria-expanded")!==String(open))button.setAttribute("aria-expanded",String(open));
  };
  const open=exploreReadingOpen.has(kind)?exploreReadingOpen.get(kind):button.getAttribute("aria-expanded")==="true";
  renderReading(open);
  card.classList.add("wb-explore-entry","wb-explore-"+kind,"wb-icons-ready","wb-reading-ready");
  button.onclick=event=>{
    event.preventDefault();event.stopPropagation();
    const next=button.getAttribute("aria-expanded")!=="true";
    const above=card.getBoundingClientRect().top<0;
    exploreReadingOpen.set(kind,next);
    renderReading(next);
    notifyReadingLayout(card);
    // 不让 scrollIntoView 同时移动宿主外层；仅在收起时将当前阅读容器限制到实际可滚范围。
    if(!next&&above){
      const root=card.closest(".markdown-preview-view.workbench");
      if(root){
        const view=root.ownerDocument.defaultView;
        view.requestAnimationFrame(()=>{
          if(!card.isConnected||body.hidden!==true)return;
          const target=root.scrollTop+card.getBoundingClientRect().top-root.getBoundingClientRect().top;
          root.scrollTop=Math.max(0,Math.min(target,root.scrollHeight-root.clientHeight));
        });
      }
    }
  };
  bindCardReadingClick(card);
};
const enhanceExplore=()=>{
  for(const kind of ["draw","read"]){
    for(const card of editorialRoot().querySelectorAll('.callout[data-callout="'+kind+'"]')){
      const title=card.querySelector(":scope > .callout-title"),content=card.querySelector(":scope > .callout-content");
      if(!title||!content)continue;
      try{
      if(kind==="read"){
        const label=title.querySelector(".callout-title-inner");
        if(label){
          const visible="📖 今日一读";
          if(label.textContent!==visible)label.textContent=visible;
          label.setAttribute("aria-label",visible);
          label.classList.add("wb-read-label-ready");
        }
      }
      if(kind==="draw"){
        enhanceDraw(card,title,content);
        continue;
      }
      // 把 Markdown 中的核查标记转为轻量可见的行内标签；重复增强不叠加标签。
      for(const badge of card.querySelectorAll(".wb-claim-status"))badge.remove();
      for(const meta of card.querySelectorAll(".wb-claim-meta")){
        if(!meta.textContent.trim()&&!meta.querySelector("a"))meta.remove();
      }
      for(const p of content.querySelectorAll("p")){
        const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
        let node;
        while((node=walker.nextNode())&&!(node.textContent||"").trim()){}
        if(!node)continue;
        const m=/^\s*\[(事实(?:[，,]\s*已联网核查)?|推论|观点)\]\s*/.exec(node.textContent||"");
        if(!m)continue;
        const kind=m[1].replace(/\s+/g,"");
        const label=p.ownerDocument.createElement("span");
        label.className="wb-claim-badge";
        label.dataset.claimKind=kind.startsWith("事实")?"fact":"inference";
        label.textContent=kind.startsWith("事实")?(kind.includes("已联网核查")?"已核查事实":"事实"):kind;
        node.parentNode.insertBefore(label,node);
        node.textContent=(node.textContent||"").slice(m[0].length);
      }
      const heading=content.querySelector(":scope > h4");
      if(!heading||!content.querySelector(":scope > p:not(.wb-reading-preview),:scope > .wb-reading-scroll > p,:scope > .wb-reading-body > p"))continue;
      if(title.getAttribute("role")==="button")title.removeAttribute("role");
      title.removeAttribute("tabindex");
      title.removeAttribute("aria-expanded");
      const body=prepareExploreReading(card,content,heading);
      syncExploreSources(content,body,kind);
      bindExploreReading(card,content,body,kind);
      }catch(e){console.warn("Home "+kind+" native details enhancement failed",e);}
    }
  }
};
// 手机可能在首次成功后因切换视图/滚动而重新创建 Callout。只观察当前 Home 视图内
// 有关三个模块的结构变化，合并到下一帧；处理自身 DOM 变更时暂停观察，避免自激循环。
let editorialDisposed=false,editorialHost=null,editorialObserver=null,editorialFrame=0;
// 探索三卡改回 Tab 切换：一次只显示一张；不恢复 TODAY'S EXPLORATION 眉题。
// 默认选中“重逢”，sessionStorage 保留当前会话选择。
const EXPLORE_TAB_KEY="wb-explore-active-tab";
const EXPLORE_TABS=[
  {id:"reunion",icon:"🎲",label:"重逢"},
  {id:"draw",icon:"🎴",label:"抽卡"},
  {id:"read",icon:"📖",label:"一读"},
];
let activeExploreTab=(()=>{
  try{
    const saved=window.sessionStorage.getItem(EXPLORE_TAB_KEY);
    if(EXPLORE_TABS.some(t=>t.id===saved))return saved;
  }catch(_){}
  return "reunion";
})();
let exploreTargets={};
const exploreTabButtons=new Map();
const applyExploreTab=(id,animate=false)=>{
  if(!EXPLORE_TABS.some(t=>t.id===id))return;
  activeExploreTab=id;
  try{window.sessionStorage.setItem(EXPLORE_TAB_KEY,id);}catch(_){}
  for(const [tabId,btn] of exploreTabButtons){
    const on=tabId===id;
    btn.classList.toggle("is-active",on);
    btn.setAttribute("aria-selected",String(on));
    btn.tabIndex=on?0:-1;
  }
  for(const [tabId,el] of Object.entries(exploreTargets)){
    if(!el)continue;
    const on=tabId===id;
    el.classList.toggle("wb-focus-off",!on);
    el.hidden=!on;
    if(on&&animate){
      el.classList.remove("wb-focus-in");
      void el.offsetWidth;
      el.classList.add("wb-focus-in");
    }
  }
};
let spreadSizer=null,spreadObserver=null,spreadWide=null,spreadViewportWide=null,spreadMarks=[];
const clearSpread=()=>{
  for(const [node,cls] of spreadMarks)node.classList.remove(cls);
  spreadMarks=[];
};
const detachSpread=()=>{
  for(const el of Object.values(exploreTargets)){
    if(!el)continue;
    el.classList.remove("wb-focus-off");
    el.hidden=false;
  }
  clearSpread();
  spreadObserver?.disconnect();spreadObserver=null;
  spreadSizer=null;spreadWide=null;spreadViewportWide=null;
  // 排版上下文丢了也不丢 Tab：刚取消的隐藏立刻按当前选择重申，三个板块不会同时冒出来。
  applyExploreTab(activeExploreTab,false);
};
const spreadIsWide=sizer=>{
  if(!sizer||editorialMobile())return false;
  const style=sizer.ownerDocument.defaultView.getComputedStyle(sizer);
  return sizer.clientWidth-(parseFloat(style.paddingLeft)||0)-(parseFloat(style.paddingRight)||0)>=768;
};
// Tab 目标独立于杂志排版解析：排版算不出来（卡片还没渲染、视图在切换）时，
// Tab 仍要把已找到的卡片按当前选择隐藏，只留一张可见；找不到的等下次挂载再算。
const resolveExploreTargets=()=>{
  const reunion=dv.container.querySelector(":scope > .wb-reunion-section");
  const sizer=dv.container.closest(".markdown-preview-sizer");
  let top=null,rows=null,distinctWrappers=false;
  if(sizer){
    const chain=[];
    for(let node=dv.container;node&&node!==sizer;node=node.parentElement)chain.push(node);
    top=chain[chain.length-1]||null;
    const found=["draw","read"].map(kind=>{
      const cards=[...sizer.querySelectorAll('.callout[data-callout="'+kind+'"]')];
      if(cards.length!==1)return null;
      let wrapper=cards[0];
      while(wrapper&&wrapper.parentElement!==sizer)wrapper=wrapper.parentElement;
      return {kind,wrapper,card:cards[0]};
    });
    if(!found.some(row=>!row)){
      rows=found;
      // Callout 可能共用顶层包装，甚至与重逢同属一个包装；这时直接切换真实卡片。
      distinctWrappers=rows.every(row=>row.wrapper&&row.wrapper!==top)&&
        new Set(rows.map(row=>row.wrapper)).size===2;
    }
  }
  exploreTargets={};
  if(reunion)exploreTargets.reunion=reunion;
  if(rows){
    const pick=row=>distinctWrappers?row.wrapper:row.card;
    exploreTargets.draw=pick(rows[0]);
    exploreTargets.read=pick(rows[1]);
  }
  return {reunion,sizer,top,rows,distinctWrappers};
};
const syncSpreadLayout=()=>{
  const sizer=dv.container.closest(".markdown-preview-sizer");
  if(!sizer||!sizer.closest(".markdown-preview-view.workbench")||!sizer.isConnected){detachSpread();return;}
  if(spreadSizer!==sizer){
    detachSpread();spreadSizer=sizer;
    const RO=sizer.ownerDocument.defaultView.ResizeObserver;
    if(typeof RO==="function"){
      spreadObserver=new RO(()=>{
        // 监听的是视口断点，而不是包装结构可能强制降级的最终展示模式。
        if(spreadSizer===sizer&&spreadIsWide(sizer)!==spreadViewportWide)queueEditorial();
      });
      spreadObserver.observe(sizer);
    }
  }
  const preferWide=spreadIsWide(sizer);
  spreadViewportWide=preferWide;
  const {reunion,top,rows,distinctWrappers}=resolveExploreTargets();
  const chain=[];
  for(let node=dv.container;node&&node!==sizer;node=node.parentElement)chain.push(node);
  if(!reunion||!top||top.parentElement!==sizer||!rows){
    // 排版算不出来也不丢 Tab：先把已找到的卡按当前选择藏好，等下次挂载再算排版。
    applyExploreTab(activeExploreTab,false);
    return;
  }
  spreadWide=preferWide&&distinctWrappers;
  const spreadRows=rows.map(({kind,wrapper,card})=>({kind,wrapper:distinctWrappers?wrapper:card}));
  const next=[[sizer,"wb-magazine-spread"],[sizer,spreadWide?"wb-spread-wide":"wb-spread-compact"],...chain.map(node=>[node,"wb-spread-pass"]),[reunion,"wb-spread-reunion"],...spreadRows.flatMap(({kind,wrapper})=>[[wrapper,"wb-spread-row"],[wrapper,"wb-spread-"+kind]])];
  if(next.length===spreadMarks.length&&next.every(([node,cls],i)=>node===spreadMarks[i][0]&&cls===spreadMarks[i][1]&&node.classList.contains(cls))){
    // 排版没变也要重申 Tab：卡片节点可能已被 Obsidian 重建，旧的隐藏标记不在新节点上。
    applyExploreTab(activeExploreTab,false);
    return;
  }
  clearSpread();
  spreadMarks=next;
  for(const [node,cls] of spreadMarks)node.classList.add(cls);
  applyExploreTab(activeExploreTab,false);
};
const editorialOwner=Symbol.for("jade.home.editorial.controller");
const isEditorialMutation=record=>{
  const target=record.target.nodeType===1?record.target:record.target.parentElement;
  if(target?.closest(".wb-explore-tabs"))return false;
  // 旧阅读控件迟到时重新迁移；正常来源链接和分页变化不触发重新初始化。
  if(target?.closest('.callout[data-callout="read"]')&&[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches(".wb-reading-controls,.wb-reading-toggle,.wb-explore-native")||node.querySelector(".wb-reading-controls,.wb-reading-toggle,.wb-explore-native"))))return true;
  if(target?.closest(".wb-explore-native,.wb-draw-answer-toggle,.wb-ticket-stub,.wb-seed-sources,.wb-draw-answer-panel,.wb-reading-excerpt,.wb-reading-footer"))return false;
  if(spreadWide&&target?.closest(".wb-reunion-note:not(.wb-reunion-outgoing)"))return true;
  if(target?.closest(editorialSelector))return true;
  return [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1&&
    (node.matches(editorialSelector+",.wb-explore")||node.querySelector(editorialSelector+",.wb-explore")));
};
const handleExploreTitleClick=event=>{
  const card=event.target?.closest?.(editorialSelector);
  if(!card||!editorialHost?.contains(card))return;
  const kind=card.getAttribute("data-callout");
  // 一读正文与按钮共用开合；抽卡副券继续独立处理开合。
  if(kind==="draw"&&!card.querySelector(".wb-ticket-stub"))mountEditorialOnce();
};
const queueEditorial=()=>{
  if(editorialDisposed||editorialFrame)return;
  editorialFrame=window.requestAnimationFrame(()=>{editorialFrame=0;mountEditorialOnce();});
};
const detachEditorialHost=()=>{
  clearCardReadingBindings(null);
  detachSpread();
  editorialObserver?.disconnect();editorialObserver=null;
  if(editorialHost){
    editorialHost.removeEventListener("click",handleExploreTitleClick);
    if(editorialHost[editorialOwner]===disposeEditorial)delete editorialHost[editorialOwner];
  }
  editorialHost=null;
};
const disposeEditorial=()=>{
  if(editorialDisposed)return;
  editorialDisposed=true;
  if(editorialFrame)window.cancelAnimationFrame(editorialFrame);
  editorialFrame=0;
  editorialTimers.forEach(timer=>window.clearTimeout(timer));
  detachEditorialHost();
  // 卸载时把本实例建的切换栏与重逢区一并拿掉，不留给下一个实例当“旧卡”。
  try{exploreTabBar?.remove();}catch(_){}
  try{reunionSection?.remove();}catch(_){}
};
const mountEditorialOnce=()=>{
  if(editorialDisposed)return;
  const host=editorialRoot();
  if(host===dv.container||!host.isConnected)return;
  if(host!==editorialHost){
    detachEditorialHost();
    const previous=host[editorialOwner];
    if(previous&&previous!==disposeEditorial)previous();
    editorialHost=host;
    host[editorialOwner]=disposeEditorial;
    host.addEventListener("click",handleExploreTitleClick);
    if(typeof MutationObserver==="function")editorialObserver=new MutationObserver(records=>{
      if(!editorialDisposed&&records.some(isEditorialMutation))queueEditorial();
    });
  }
  editorialObserver?.disconnect();
  try{
    try{setEditorialPlatform();}catch(e){console.warn("Home 平台样式初始化失败",e);}
    try{clearCardReadingBindings(host);enhanceExplore();}catch(e){console.warn("Home explore 初始化失败",e);}
    try{syncSpreadLayout();}catch(e){clearSpread();console.warn("Home magazine layout failed",e);}
    // Tab 不只靠排版函数收尾：这里再解析一次目标并重申当前选择，排版早退/异常也不会丢 Tab。
    try{resolveExploreTargets();applyExploreTab(activeExploreTab,false);}catch(e){console.warn("Home explore tabs failed",e);}
    try{ensureInitialReunion();}catch(e){console.warn("Home reunion initialization failed",e);}
  }finally{
    if(!editorialDisposed&&editorialHost?.isConnected)editorialObserver?.observe(editorialHost,{childList:true,subtree:true,characterData:true});
  }
};
// 仅用于宿主尚未挂载时的有限启动兜底；挂载后由事件驱动，不做轮询。
const editorialTimers=[450,1200,4000,8000].map(delay=>window.setTimeout(mountEditorialOnce,delay));
dv.component?.register?.(disposeEditorial);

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
// 内容实例的生命周期与栏目布局控制器分离；布局接管不应取消仍有效的内容首载。
let reunionDisposed=false;
dv.component?.register?.(()=>{reunionDisposed=true;});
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
  head.createEl("span",{cls:"wb-reunion-note-kicker",text:"🎲 随机重逢"});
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
    stamp.createEl("span",{text:" 天 · 去重逢"});
  } else {
    stamp.createEl("span",{text:days===0?"今天 · 去重逢":"去重逢"});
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
// 脚本重跑时（文件同步后 Dataview 重新执行），旧实例的切换栏与重逢区可能还留在
// dv.container 里：先清掉，免得出现两个重逢卡、两个切换栏。
for(const stale of [...dv.container.querySelectorAll(":scope > .wb-explore-tabs, :scope > .wb-reunion-section")])stale.remove();
// 切换栏直接建在 dv.container 里、重逢卡之前；不建 TODAY'S EXPLORATION 眉题。
const exploreTabBar=dv.container.createEl("div",{
  cls:"wb-explore-tabs",
  attr:{role:"tablist","aria-label":"探索切换"}
});
for(const tab of EXPLORE_TABS){
  const btn=exploreTabBar.createEl("button",{
    cls:"wb-explore-tab",
    attr:{type:"button",role:"tab","data-tab":tab.id,"aria-selected":"false"}
  });
  btn.createEl("span",{cls:"wb-explore-tab-icon",text:tab.icon,attr:{"aria-hidden":"true"}});
  btn.createEl("span",{cls:"wb-explore-tab-label",text:tab.label});
  btn.addEventListener("click",()=>{if(activeExploreTab!==tab.id)applyExploreTab(tab.id,true);});
  exploreTabButtons.set(tab.id,btn);
}
applyExploreTab(activeExploreTab,false);
const reunionSection = dv.container.createEl("section", { cls: "wb-explore wb-reunion-section", attr: {"aria-label":"随机重逢"} });
const reunionWrap = reunionSection.createEl("div", { cls: "wb-reunion-note-wrap" });
// 背纸是真实独立 DOM 节点，不依赖负 z-index 或主题伪元素。
reunionWrap.createEl("div", { cls: "wb-reunion-back-paper", attr: {"aria-hidden":"true"} });
const reunionEl = reunionWrap.createEl("article", { cls: "wb-reunion-note" });
bindReunionSwipe();
// 首载直接在本内容实例执行；离线构造的真实节点也可安全填入文本，不等待栏目挂载或观察器。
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
mountEditorialOnce();
queueEditorial();
// 阅读的索引刷新保留探索选择和重逢卡；真实内容变化才更新。
{
  const component=dv.component,container=dv.container;
  if(component?.container===container&&typeof component.script==="string"&&typeof component.render==="function"){
    const original=component.render,script=component.script,own=Object.getOwnPropertyDescriptor(component,"render");
    let checking=false;
    const refresh=async function(...args){
      if(!component.settings?.enableDataviewJs||component.script!==script||reunionDisposed||editorialDisposed||
        reunionSection.parentNode!==container||!container.closest(".markdown-preview-view.workbench")){restore();return original.apply(this,args);}
      queueEditorial();
      try{applyExploreTab(activeExploreTab,false);}catch(_){}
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
