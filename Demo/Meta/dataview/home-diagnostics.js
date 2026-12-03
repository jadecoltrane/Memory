// Home 全页双击防护统一入口：延迟加载同一 Dataview view，监听由组件卸载释放。
try {
  await dv.view("Meta/dataview/home-doubletap", {container:dv.container,component:dv.component,path:dv.current()?.file?.path});
} catch (error) {
  console.warn("Home double-tap protection unavailable",error);
}
// Home 双端完整阅读范围：仅当前视图，兼容检查与离开恢复。
(() => {
  const doc=dv.container.ownerDocument,win=doc.defaultView,path=dv.current()?.file?.path;
  if(!win?.MutationObserver||!["Home.md","Demo/Home.md"].includes(path)||!dv.component?.register)return;
  const key=Symbol.for("jade.home.reading.fullRange");
  let source=dv.container,root=null,leaf=null,observedView=null,sizer,pusher,stopWaiting;
  let frame=0,disposed=false,range=null;
  const failed=new WeakSet();
  const releaseRange=()=>{
    root?.classList.remove("wb-full-range-ready");
    if(!range)return;
    const {renderer,descriptor}=range;
    range=null;
    if(renderer.renderExtraMinPx!==Infinity)return;
    if(descriptor)Object.defineProperty(renderer,"renderExtraMinPx",descriptor);
    else delete renderer.renderExtraMinPx;
    if(renderer.previewEl?.isConnected){
      try{renderer.queueRender();}catch(e){console.warn("Home reading range update failed",e);}
    }
  };
  const syncRange=(sizer,pusher,active)=>{
    const renderer=leaf?.view?.previewMode?.renderer;
    if(range&&(range.renderer!==renderer||!active||renderer.renderExtraMinPx!==Infinity))releaseRange();
    if(!active)return;
    if(!sizer||!pusher||renderer?.previewEl!==root||renderer.sizerEl!==sizer||renderer.pusherEl!==pusher||
      !Array.isArray(renderer.sections)||!Number.isFinite(renderer.renderExtra)||
      typeof renderer.renderExtraMinPx!=="number"||Number.isNaN(renderer.renderExtraMinPx)||
      typeof renderer.updateVirtualDisplay!=="function"||typeof renderer.queueRender!=="function"||failed.has(renderer)){
      releaseRange();return;
    }
    if(!range){
      const descriptor=Object.getOwnPropertyDescriptor(renderer,"renderExtraMinPx");
      try{
        // 宿主的正常渲染批次会先处理未完成的 Markdown 段，再计算虚拟范围。
        Object.defineProperty(renderer,"renderExtraMinPx",descriptor?
          {...descriptor,value:Infinity}:{value:Infinity,writable:true,configurable:true});
        range={renderer,descriptor};
        renderer.queueRender();
      }catch(e){
        failed.add(renderer);
        releaseRange();
        return;
      }
    }
    // 页尾收紧只加不撤。宿主清掉估高后仍可能回写 sizer/pusher 样式；
    // 若反复开关 wb-full-range-ready，文档高度会振荡，手机滚动条随之抽搐。
    // Dataview 清空并重建块内 DOM 时也不撤补偿，离开视图或完整范围失效时再释放。
    if(root.classList.contains("wb-full-range-ready"))return;
    // 全部段落已真实挂载时，无需等待宿主对隐藏探索卡的 computed 标记或残余估高。
    // 若仍有未挂载段落，则保留旧的严格就绪条件与宿主虚拟补偿。
    const sections=renderer.sections;
    const mounted=section=>section.rendered&&section.el?.parentElement===sizer;
    const shown=sections.filter(section=>section.shown!==false);
    const complete=sections.length>0&&(
      sections.every(mounted)||
      (shown.length>0&&shown.every(section=>section.shown===true&&section.computed&&mounted(section))&&
       parseFloat(pusher.style.marginBottom)===0));
    if(complete)root.classList.add("wb-full-range-ready");
  };
  const selector=".markdown-preview-view.workbench";
  const update=()=>{
    frame=0;
    if(disposed)return;
    let current;
    if(!leaf){
      current=source?.closest(selector);
      if(!current?.isConnected)return;
      leaf=app.workspace.getLeavesOfType("markdown").find(l=>l.view?.containerEl?.contains(current));
      if(!leaf){dispose();return;}
      stopWaiting?.();stopWaiting=null;source=null;
    }
    if(!validView()){dispose();return;}
    current??=leaf.view.containerEl.querySelector(selector);
    if(current!==root){
      releaseRange();
      if(root?.[key]===dispose){
        root.removeEventListener("wb-reading-layout",onReadingLayout);
        root.classList.remove("wb-home-reading");
        delete root[key];
      }
      root=current;
      // 按接管的逆序归还范围，清除热更新后遗留的滚动诊断。
      const probe=root?.[Symbol.for("jade.home.scroll.probe.v2")];
      if(probe){
        root[key]?.();
        probe.dispose();
      }
      if(root?.[key]){root=null;dispose();return;}
      if(root){
        root[key]=dispose;
        root.classList.add("wb-home-reading");
        root.addEventListener("wb-reading-layout",onReadingLayout);
      }
    }
    const nextSizer=root?.querySelector(":scope > .markdown-preview-sizer");
    const nextPusher=nextSizer?.querySelector(":scope > .markdown-preview-pusher");
    if(observedView!==leaf.view.containerEl||sizer!==nextSizer||pusher!==nextPusher){
      // 宿主替换测量节点后，旧节点的就绪状态不能沿用到新节点。
      root?.classList.remove("wb-full-range-ready");
      observedView=leaf.view.containerEl;sizer=nextSizer;pusher=nextPusher;
      observer.disconnect();
      observer.observe(observedView,{childList:true,subtree:true});
      if(sizer)observer.observe(sizer,{childList:true,attributes:true,attributeFilter:["style"]});
      if(pusher)observer.observe(pusher,{attributes:true,attributeFilter:["style"]});
    }
    const active=app.workspace.activeLeaf;
    syncRange(sizer,pusher,Boolean(root?.isConnected&&(!active||leaf===active)));
  };
  const queue=()=>{if(!disposed&&!frame)frame=win.requestAnimationFrame(update);};
  // 仅用户真实切换高度时请求宿主重新计算；不撤销完整范围标记，不监听滚动或逐帧写高度。
  const onReadingLayout=()=>{
    if(disposed||!root?.isConnected||(app.workspace.activeLeaf&&leaf!==app.workspace.activeLeaf))return;
    if(range&&range.renderer===leaf?.view?.previewMode?.renderer){
      try{range.renderer.queueRender();}catch(e){console.warn("Home reading layout update failed",e);}
    }
    queue();
  };
  const observer=new win.MutationObserver(records=>{
    // 仅协调宿主段落、顶部占位和 sizer 估高，忽略 Dataview 段内重绘。
    // 完整范围就绪后，忽略单纯的估高样式回写，避免无意义的重入。
    if(!root?.isConnected||!sizer?.isConnected||!pusher?.isConnected||records.some(({target})=>
      target===root||target===sizer||target===pusher)){
      if(root?.classList.contains("wb-full-range-ready")&&records.every(record=>
        record.type==="attributes"&&(record.target===sizer||record.target===pusher)))return;
      queue();
    }
  });
  const validView=()=>leaf.view?.file?.path===path&&leaf.view.getMode?.()==="preview"&&leaf.view.containerEl?.isConnected;
  const dispose=()=>{
    if(disposed)return;
    disposed=true;
    releaseRange();observer.disconnect();stopWaiting?.();
    for(const event of events)app.workspace.offref(event);
    if(frame)win.cancelAnimationFrame(frame);
    if(root?.[key]===dispose){
      root.removeEventListener("wb-reading-layout",onReadingLayout);
      root.classList.remove("wb-home-reading");
      delete root[key];
    }
  };
  const onViewChange=()=>{
    if(leaf&&!validView()){dispose();return;}
    if(app.workspace.activeLeaf&&app.workspace.activeLeaf!==leaf)releaseRange();
    queue();
  };
  const events=["active-leaf-change","file-open","layout-change"].map(event=>app.workspace.on(event,onViewChange));
  if(!source.isConnected)stopWaiting=source.onNodeInserted?.(queue);
  dv.component.register(()=>{if(!leaf)dispose();else queue();});
  queue();
})();
// 顶部索引诊断：独立保留原告警；健康时不占页眉空间。
const diagnostic = dv.container.createEl("div", { cls: "wb-header-diagnostics" });
diagnostic.hidden = true;
const syncDiagnostic=()=>{
const draft=diagnostic.ownerDocument.createElement("div");
const pagesIn = top => dv.pages().where(p => p.file.path.toLowerCase().startsWith("demo/" + top.toLowerCase() + "/"));
const notes = pagesIn("Notes");
const works = pagesIn("Works").where(p => p.file.name.replace(/\.md$/i, "").toLowerCase() !== "readme");
const ctimeOf = pg => pg.created?.ts ?? (pg.created ? new Date(String(pg.created)).getTime() : 0);
// Dataview 的索引偶尔会整批漏掉文件(外部批量改名/移动时最容易发生,2026-08-16 就整个
// Notes/ 掉了),表现是笔记数变 0、随机重逢变白卡,而且不报任何错。跟 Obsidian 自己的
// 文件列表对一下,对不上就把话说明白,别让页面默默空着让人以为是没笔记
const vaultNotes = app.vault.getMarkdownFiles().filter((f) => f.path.toLowerCase().startsWith("demo/notes/")).length;
if (vaultNotes > notes.length) {
  draft.createEl("div", {
    cls: "wb-heartbeat",
    text: `⚠️ Dataview 索引里少了 ${vaultNotes - notes.length} 篇笔记(库里 ${vaultNotes} 篇,索引里只有 ${notes.length} 篇)——按 Cmd+R 重启 Obsidian 重建索引`,
  });
}
// Works/ 默认不带 frontmatter,漏写 created 的稿子会从「最新笔记」里静默消失,所以当场点名
const worksNoCreated = works.array().filter((pg) => ctimeOf(pg) === 0);
if (worksNoCreated.length) draft.createEl("div", {
  cls: "wb-heartbeat",
  text: `⚠️ Works/ 里 ${worksNoCreated.length} 篇没写 created,不会出现在最新笔记:${worksNoCreated.map((pg) => pg.file.name).join("、")}`,
});
if(diagnostic.innerHTML!==draft.innerHTML)diagnostic.replaceChildren(...draft.children);
diagnostic.hidden=!diagnostic.childElementCount;
};
syncDiagnostic();
// 索引刷新不清空诊断块，避免隐藏外壳暂时变成网格空行。
{
  const component=dv.component,container=dv.container;
  if(component?.container===container&&typeof component.script==="string"&&typeof component.render==="function"){
    const original=component.render,script=component.script,own=Object.getOwnPropertyDescriptor(component,"render");
    const restore=()=>{
      if(component.render!==refresh)return;
      if(own)Object.defineProperty(component,"render",own);else delete component.render;
    };
    const refresh=function(...args){
      if(!component.settings?.enableDataviewJs||component.script!==script||diagnostic.parentNode!==container||
        !container.closest(".markdown-preview-view.workbench")){restore();return original.apply(this,args);}
      try{syncDiagnostic();}catch(e){console.warn("Home 索引诊断刷新失败",e);}
      return Promise.resolve();
    };
    if(Reflect.set(component,"render",refresh))component.register(restore);
  }
}
