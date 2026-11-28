---
cssclasses: workbench
generated: 2026-11-28
painting-url: "https://commons.wikimedia.org/wiki/Special:FilePath/Ilja%20Jefimowitsch%20Repin%20-%20Reply%20of%20the%20Zaporozhian%20Cossacks%20-%20Yorck.jpg?width=1280"
painting-focus: 0.74
painting-title: "伊利亚·叶菲莫维奇·列宾《扎波罗热哥萨克致土耳其苏丹的回信》(1890年)"
painting-intro: "《扎波罗热哥萨克致土耳其苏丹的回信》，也被称作《扎波罗热人写信给土耳其苏丹》，是俄國艺术家伊利亚·列宾的油画作品。画作长2.03米，宽3.58米。"
painting-guide: "背景:伊利亚·列宾（也常译列宾）从1880年画到1891年，并在画布下沿记下这些年份。这是一幅约203×358厘米的布面油画。俄国皇帝亚历山大三世以3.5万卢布买下它，这在当时是俄国画作里的最高价；此后这幅画一直陈列在圣彼得堡的俄罗斯博物馆。列宾是听历史学家亚沃尔尼茨基谈起那封传说中的回信后开始研究并动笔的。\n故事:画面写的是1676年的传说：扎波罗热哥萨克刚打败奥斯曼军队，苏丹穆罕默德四世仍要他们臣服，首领伊万·西尔科一带人便回了一封满是辱骂的信。列宾画的是他们围在桌边、争相凑脏话时的痛快。回信原件已找不到；有研究指出，相关文本在18世纪流传中被改得更粗俗，到19世纪才广为传播。这件事是否真正发生过，并没有可靠实证，至今仍有争议。\n怎么看:先看画面中央那个伏在桌上写信的人，周围一圈哥萨克笑成一团。有的捧腹，有的探身出主意；左前方的光头、红帽、烟斗，以及牙齿残缺的老人，把笑声推到最前。这张约两米高、三米多宽的画，把许多友人、学者和军人的面孔挤在同一张桌子四周，历史场面看起来更像一桌活人在起哄。右后方的旗帜和远景只是垫场，真正要看的是中间那一团笑，和那封还没写完的信。\n画派:列宾是19世纪俄国现实主义画家，不把历史画成静穆的英雄雕像，而画成看得见脾气的人群。这幅画把「回信」这个传说，落成桌边的表情、姿态和笑声：尊严不来自挺胸摆姿势，而来自他们把辱骂写得这样尽兴。同一主题后来还有一个未完成的第二版，现藏哈尔科夫美术馆，画家曾想画得更「符合历史」，但尺寸和完成度都不及这一版。\n资料:[英文维基《扎波罗热哥萨克的回信》](https://en.wikipedia.org/wiki/Reply_of_the_Zaporozhian_Cossacks)；[中文维基《扎波罗热哥萨克致土耳其苏丹的回信》](https://zh.wikipedia.org/wiki/%E6%89%8E%E6%B3%A2%E7%BD%97%E7%83%AD%E5%93%A5%E8%90%A8%E5%85%8B%E8%87%B4%E5%9C%9F%E8%80%B3%E5%85%B6%E8%8B%8F%E4%B8%B9%E7%9A%84%E5%9B%9E%E4%BF%A1)"
---

```dataviewjs
// Home 阅读模式统一防双击误入编辑；窗口级捕获、精确限定 Home 阅读 DOM，引用计数清理。
(() => {
  const view=dv.container.ownerDocument.defaultView,component=dv.component;
  if(!view||!component?.register||!["Home.md","Demo/Home.md"].includes(dv.current()?.file?.path))return;
  const key=Symbol.for("jade.home.reading.doubletap.guard.v3");
  const registered=component[key]??(component[key]=new Set());
  if(registered.has(view))return;
  let guard=view[key];
  if(!guard){
    const rootFor=(event,skipControls=false)=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target||target.closest(".wb-art-viewer,input,textarea,select,option,[contenteditable]:not([contenteditable=false]),.cm-editor"))return null;
      // 原生控件的连续点击继续生效；正文和新闻卡不能绕过宿主双击防护。
      if(skipControls&&target.closest("button,summary,[role=button],[role=tab]"))return null;
      return target.closest(".markdown-preview-view.workbench");
    };
    // 连点正文也要完成第二次收起：拦截宿主 click 后转交给阅读按钮。
    const readingToggleFor=event=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target?.closest(".wb-reading-preview,.wb-reading-scroll")||
        target.closest("a,button,summary,input,textarea,select,[role=button],[contenteditable]"))return null;
      const card=target.closest(".callout.wb-reading-full[data-callout='seed'],.callout.wb-reading-full[data-callout='read']");
      const button=card?.querySelector(".wb-reading-toggle");
      return button&&!button.hidden?button:null;
    };
    let touch=null,last=null,secondTap=null;
    const stop=event=>{event.stopImmediatePropagation();if(event.cancelable)event.preventDefault();};
    const click=event=>{
      const root=rootFor(event,true);
      if(!root)return;
      const pending=secondTap;
      secondTap=null;
      if(pending&&pending.root===root&&view.performance.now()-pending.at<700){
        stop(event);
        (pending.button||readingToggleFor(event))?.click();
      }else if(event.detail>1&&view.document.body.classList.contains("is-mobile")){
        // 桌面双击选字由原生选择流程处理；只有手机短触需要转交折叠按钮。
        const button=readingToggleFor(event);
        if(button){stop(event);button.click();}
      }
    };
    const dblclick=event=>{
      if(!rootFor(event))return;
      // 双击已经进入浏览器时，阻止宿主监听，但不额外阻止桌面文本选择。
      event.stopImmediatePropagation();
    };
    const reset=()=>{touch=null;last=null;secondTap=null;};
    const touchStart=event=>{
      const root=rootFor(event,true);
      if(!root||event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      touch={root,id:p.identifier,x:p.clientX,y:p.clientY,at:view.performance.now(),moved:false};
    };
    const touchMove=event=>{
      if(!touch)return;
      if(event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      if(p.identifier!==touch.id||Math.hypot(p.clientX-touch.x,p.clientY-touch.y)>12){
        touch.moved=true;last=null;
      }
    };
    const touchEnd=event=>{
      const current=touch;touch=null;
      const root=rootFor(event,true),now=view.performance.now();
      const p=current&&Array.from(event.changedTouches).find(point=>point.identifier===current.id);
      if(!current||!root||root!==current.root||!p||event.touches.length||current.moved||
        now-current.at>400||Math.hypot(p.clientX-current.x,p.clientY-current.y)>12){
        last=null;return;
      }
      const prior=last;
      last={root,x:p.clientX,y:p.clientY,at:now};
      // 阻断第二次 touchend 交给宿主的编辑动作，但不取消浏览器 click；
      // click 捕获阶段再把阅读正文的第二次轻触转成一次明确的收起操作。
      if(prior&&prior.root===root&&now-prior.at<=550&&Math.hypot(p.clientX-prior.x,p.clientY-prior.y)<=30){
        last=null;
        secondTap={root,at:now,button:readingToggleFor(event)};
        event.stopImmediatePropagation();
      }
    };
    const handlers=[["click",click,false],["dblclick",dblclick,true],
      ["touchstart",touchStart,true],["touchmove",touchMove,true],
      ["touchend",touchEnd,false],["touchcancel",reset,true]];
    for(const [type,fn,passive] of handlers)view.addEventListener(type,fn,{capture:true,passive});
    guard={refs:0,dispose:()=>{
      for(const [type,fn] of handlers)view.removeEventListener(type,fn,true);
      reset();
      if(view[key]===guard)delete view[key];
    }};
    view[key]=guard;
  }
  registered.add(view);
  guard.refs++;
  component.register(()=>{
    registered.delete(view);
    if(!registered.size)delete component[key];
    if(--guard.refs===0)guard.dispose();
  });
})();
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
    const shown=renderer.sections.filter(section=>section.shown!==false);
    const complete=shown.length>0&&shown.every(section=>section.shown===true&&section.rendered&&
      section.computed&&section.el?.parentElement===sizer)&&parseFloat(pusher.style.marginBottom)===0;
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
      if(root?.[key]===dispose)delete root[key];
      root=current;
      // 按接管的逆序归还范围，清除热更新后遗留的滚动诊断。
      const probe=root?.[Symbol.for("jade.home.scroll.probe.v2")];
      if(probe){
        root[key]?.();
        probe.dispose();
      }
      if(root?.[key]){root=null;dispose();return;}
      if(root)root[key]=dispose;
    }
    const nextSizer=root?.querySelector(":scope > .markdown-preview-sizer");
    const nextPusher=nextSizer?.querySelector(":scope > .markdown-preview-pusher");
    if(observedView!==leaf.view.containerEl||sizer!==nextSizer||pusher!==nextPusher){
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
    if(root?.[key]===dispose)delete root[key];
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
const pagesIn = top => dv.pages().where(p => p.file.path.toLowerCase().startsWith(top.toLowerCase() + "/"));
const notes = pagesIn("Notes");
const works = pagesIn("Works").where(p => p.file.name.replace(/\.md$/i, "").toLowerCase() !== "readme");
const ctimeOf = pg => pg.created?.ts ?? (pg.created ? new Date(String(pg.created)).getTime() : 0);
// Dataview 的索引偶尔会整批漏掉文件(外部批量改名/移动时最容易发生,2026-08-16 就整个
// Notes/ 掉了),表现是笔记数变 0、随机重逢变白卡,而且不报任何错。跟 Obsidian 自己的
// 文件列表对一下,对不上就把话说明白,别让页面默默空着让人以为是没笔记
const vaultNotes = app.vault.getMarkdownFiles().filter((f) => f.path.toLowerCase().startsWith("notes/")).length;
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
```

```dataviewjs
// Home 阅读模式统一防双击误入编辑；窗口级捕获、精确限定 Home 阅读 DOM，引用计数清理。
(() => {
  const view=dv.container.ownerDocument.defaultView,component=dv.component;
  if(!view||!component?.register||!["Home.md","Demo/Home.md"].includes(dv.current()?.file?.path))return;
  const key=Symbol.for("jade.home.reading.doubletap.guard.v3");
  const registered=component[key]??(component[key]=new Set());
  if(registered.has(view))return;
  let guard=view[key];
  if(!guard){
    const rootFor=(event,skipControls=false)=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target||target.closest(".wb-art-viewer,input,textarea,select,option,[contenteditable]:not([contenteditable=false]),.cm-editor"))return null;
      // 原生控件的连续点击继续生效；正文和新闻卡不能绕过宿主双击防护。
      if(skipControls&&target.closest("button,summary,[role=button],[role=tab]"))return null;
      return target.closest(".markdown-preview-view.workbench");
    };
    // 连点正文也要完成第二次收起：拦截宿主 click 后转交给阅读按钮。
    const readingToggleFor=event=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target?.closest(".wb-reading-preview,.wb-reading-scroll")||
        target.closest("a,button,summary,input,textarea,select,[role=button],[contenteditable]"))return null;
      const card=target.closest(".callout.wb-reading-full[data-callout='seed'],.callout.wb-reading-full[data-callout='read']");
      const button=card?.querySelector(".wb-reading-toggle");
      return button&&!button.hidden?button:null;
    };
    let touch=null,last=null,secondTap=null;
    const stop=event=>{event.stopImmediatePropagation();if(event.cancelable)event.preventDefault();};
    const click=event=>{
      const root=rootFor(event,true);
      if(!root)return;
      const pending=secondTap;
      secondTap=null;
      if(pending&&pending.root===root&&view.performance.now()-pending.at<700){
        stop(event);
        (pending.button||readingToggleFor(event))?.click();
      }else if(event.detail>1&&view.document.body.classList.contains("is-mobile")){
        // 桌面双击选字由原生选择流程处理；只有手机短触需要转交折叠按钮。
        const button=readingToggleFor(event);
        if(button){stop(event);button.click();}
      }
    };
    const dblclick=event=>{
      if(!rootFor(event))return;
      // 双击已经进入浏览器时，阻止宿主监听，但不额外阻止桌面文本选择。
      event.stopImmediatePropagation();
    };
    const reset=()=>{touch=null;last=null;secondTap=null;};
    const touchStart=event=>{
      const root=rootFor(event,true);
      if(!root||event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      touch={root,id:p.identifier,x:p.clientX,y:p.clientY,at:view.performance.now(),moved:false};
    };
    const touchMove=event=>{
      if(!touch)return;
      if(event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      if(p.identifier!==touch.id||Math.hypot(p.clientX-touch.x,p.clientY-touch.y)>12){
        touch.moved=true;last=null;
      }
    };
    const touchEnd=event=>{
      const current=touch;touch=null;
      const root=rootFor(event,true),now=view.performance.now();
      const p=current&&Array.from(event.changedTouches).find(point=>point.identifier===current.id);
      if(!current||!root||root!==current.root||!p||event.touches.length||current.moved||
        now-current.at>400||Math.hypot(p.clientX-current.x,p.clientY-current.y)>12){
        last=null;return;
      }
      const prior=last;
      last={root,x:p.clientX,y:p.clientY,at:now};
      // 阻断第二次 touchend 交给宿主的编辑动作，但不取消浏览器 click；
      // click 捕获阶段再把阅读正文的第二次轻触转成一次明确的收起操作。
      if(prior&&prior.root===root&&now-prior.at<=550&&Math.hypot(p.clientX-prior.x,p.clientY-prior.y)<=30){
        last=null;
        secondTap={root,at:now,button:readingToggleFor(event)};
        event.stopImmediatePropagation();
      }
    };
    const handlers=[["click",click,false],["dblclick",dblclick,true],
      ["touchstart",touchStart,true],["touchmove",touchMove,true],
      ["touchend",touchEnd,false],["touchcancel",reset,true]];
    for(const [type,fn,passive] of handlers)view.addEventListener(type,fn,{capture:true,passive});
    guard={refs:0,dispose:()=>{
      for(const [type,fn] of handlers)view.removeEventListener(type,fn,true);
      reset();
      if(view[key]===guard)delete view[key];
    }};
    view[key]=guard;
  }
  registered.add(view);
  guard.refs++;
  component.register(()=>{
    registered.delete(view);
    if(!registered.size)delete component[key];
    if(--guard.refs===0)guard.dispose();
  });
})();
// dv.pages() 读内存索引不重新扫盘;面板一律走 renderRows 默认 8 条上限,笔记再多也不会一次性铺出几百个 DOM 节点
const open = (path) => app.workspace.openLinkText(path, "/", false);
const openGraph = () => app.commands.executeCommandById("graph:open");
// 同上:文件夹源对大小写敏感,靠不住,统一用小写前缀比
const pagesIn = (top) => {
  const prefix = top.toLowerCase() + "/";
  return dv.pages().where((p) => p.file.path.toLowerCase().startsWith(prefix));
};
let notes,concepts,works,edges;
const refreshHeaderData=()=>{
  notes=pagesIn("Notes");concepts=pagesIn("Concepts");
  works=pagesIn("Works").where(p=>p.file.name.replace(/\.md$/i,"").toLowerCase()!=="readme");
  const all=[...notes.array(),...concepts.array()];
  edges=all.reduce((n, pg) => n + pg.file.outlinks.length, 0);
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

const notesPanel = (host) => {
  const groups = new Map();
  for (const pg of notes) {
    const seg = pg.file.folder.split("/");
    const cat = seg.length > 1 ? seg[1] : "未分类";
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
    card.createEl("div", { cls: "wb-cat-num", text: String(pg.file.inlinks.length) });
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
  const greetText = greeting + "，Jade";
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
const panelEvent="jade-home-panel-open";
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
```

```dataviewjs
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
// Home 阅读模式统一防双击误入编辑；窗口级捕获、精确限定 Home 阅读 DOM，引用计数清理。
(() => {
  const view=dv.container.ownerDocument.defaultView,component=dv.component;
  if(!view||!component?.register||!["Home.md","Demo/Home.md"].includes(dv.current()?.file?.path))return;
  const key=Symbol.for("jade.home.reading.doubletap.guard.v3");
  const registered=component[key]??(component[key]=new Set());
  if(registered.has(view))return;
  let guard=view[key];
  if(!guard){
    const rootFor=(event,skipControls=false)=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target||target.closest(".wb-art-viewer,input,textarea,select,option,[contenteditable]:not([contenteditable=false]),.cm-editor"))return null;
      // 原生控件的连续点击继续生效；正文和新闻卡不能绕过宿主双击防护。
      if(skipControls&&target.closest("button,summary,[role=button],[role=tab]"))return null;
      return target.closest(".markdown-preview-view.workbench");
    };
    // 连点正文也要完成第二次收起：拦截宿主 click 后转交给阅读按钮。
    const readingToggleFor=event=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target?.closest(".wb-reading-preview,.wb-reading-scroll")||
        target.closest("a,button,summary,input,textarea,select,[role=button],[contenteditable]"))return null;
      const card=target.closest(".callout.wb-reading-full[data-callout='seed'],.callout.wb-reading-full[data-callout='read']");
      const button=card?.querySelector(".wb-reading-toggle");
      return button&&!button.hidden?button:null;
    };
    let touch=null,last=null,secondTap=null;
    const stop=event=>{event.stopImmediatePropagation();if(event.cancelable)event.preventDefault();};
    const click=event=>{
      const root=rootFor(event,true);
      if(!root)return;
      const pending=secondTap;
      secondTap=null;
      if(pending&&pending.root===root&&view.performance.now()-pending.at<700){
        stop(event);
        (pending.button||readingToggleFor(event))?.click();
      }else if(event.detail>1&&view.document.body.classList.contains("is-mobile")){
        // 桌面双击选字由原生选择流程处理；只有手机短触需要转交折叠按钮。
        const button=readingToggleFor(event);
        if(button){stop(event);button.click();}
      }
    };
    const dblclick=event=>{
      if(!rootFor(event))return;
      // 双击已经进入浏览器时，阻止宿主监听，但不额外阻止桌面文本选择。
      event.stopImmediatePropagation();
    };
    const reset=()=>{touch=null;last=null;secondTap=null;};
    const touchStart=event=>{
      const root=rootFor(event,true);
      if(!root||event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      touch={root,id:p.identifier,x:p.clientX,y:p.clientY,at:view.performance.now(),moved:false};
    };
    const touchMove=event=>{
      if(!touch)return;
      if(event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      if(p.identifier!==touch.id||Math.hypot(p.clientX-touch.x,p.clientY-touch.y)>12){
        touch.moved=true;last=null;
      }
    };
    const touchEnd=event=>{
      const current=touch;touch=null;
      const root=rootFor(event,true),now=view.performance.now();
      const p=current&&Array.from(event.changedTouches).find(point=>point.identifier===current.id);
      if(!current||!root||root!==current.root||!p||event.touches.length||current.moved||
        now-current.at>400||Math.hypot(p.clientX-current.x,p.clientY-current.y)>12){
        last=null;return;
      }
      const prior=last;
      last={root,x:p.clientX,y:p.clientY,at:now};
      // 阻断第二次 touchend 交给宿主的编辑动作，但不取消浏览器 click；
      // click 捕获阶段再把阅读正文的第二次轻触转成一次明确的收起操作。
      if(prior&&prior.root===root&&now-prior.at<=550&&Math.hypot(p.clientX-prior.x,p.clientY-prior.y)<=30){
        last=null;
        secondTap={root,at:now,button:readingToggleFor(event)};
        event.stopImmediatePropagation();
      }
    };
    const handlers=[["click",click,false],["dblclick",dblclick,true],
      ["touchstart",touchStart,true],["touchmove",touchMove,true],
      ["touchend",touchEnd,false],["touchcancel",reset,true]];
    for(const [type,fn,passive] of handlers)view.addEventListener(type,fn,{capture:true,passive});
    guard={refs:0,dispose:()=>{
      for(const [type,fn] of handlers)view.removeEventListener(type,fn,true);
      reset();
      if(view[key]===guard)delete view[key];
    }};
    view[key]=guard;
  }
  registered.add(view);
  guard.refs++;
  component.register(()=>{
    registered.delete(view);
    if(!registered.size)delete component[key];
    if(--guard.refs===0)guard.dispose();
  });
})();
// 🌿 生活节奏：今日事项与真实记录分层；成长区自动呈现已有笔记，不推断进步结论。
const WEEK_PLAN="Profile/每周计划.md";
const FITNESS_NOTE="Notes/个人/身体/公司健身房四周入门计划-每周两次力量两次爬坡.md";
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

const addTab = (icon, num, lbl, render) => {
  const card = recentLinks.createEl("div", { cls: "wb-recent-link" });
  card.setAttribute("role", "button");card.tabIndex = 0;
  card.setAttribute("aria-expanded", "false");
  {
    const name = num === null ? lbl : lbl + " " + String(num);
    card.setAttribute("aria-label", name);
    card.setAttribute("title", name);
    card.createEl("span", { cls: "wb-num", text: icon, attr: { "aria-hidden": "true" } });
    const label = card.createEl("span", { cls: "wb-lbl" });
    label.createEl("span", { cls: "wb-recent-label-full", text: lbl });
    label.createEl("span", { cls: "wb-recent-label-short", text: ({"最新笔记":"最新","最近浏览":"最新","今日编辑":"今日"})[lbl] ?? lbl, attr: {"aria-hidden":"true"} });
  }
  const drawPanel=()=>{
    const next=panel.ownerDocument.createElement("div");
    render(next);
    next.createEl("div",{cls:"wb-meta-title wb-recent-footer",text:icon+" "+lbl});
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
};


addTab("🌱", null, "最新笔记", latestPanel);
addTab("👀", null, "最近浏览", viewedPanel);
addTab("📝", null, "今日编辑", recentPanel);
})();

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
  const line=parent.createEl("div",{cls:"wb-habit wb-rhythm-row"});
  if(name)line.createEl("span",{cls:"wb-rhythm-row-name",text:name});
  line.createEl("span",{cls:"wb-rhythm-row-value",text:value});
  return line;
}
function dailyFitness(text,day){
  const lines=text.split(/\r?\n/);
  const start=lines.findIndex(s=>s.trim()==="## 每日任务表");
  if(start<0)return null;
  for(let i=start+1;i<lines.length&&!/^##\s/.test(lines[i]);i++){
    const m=lines[i].match(/^\|\s*(周[一二三四五六日])\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|?\s*$/);
    if(m&&m[1]===day)return {task:m[2].trim(),duration:m[3].trim()};
  }
  return null;
}
function personalFitness(rows){
  const words=/(运动|健身|锻炼|训练|力量[ABＡＢ]?|爬坡|快走|慢跑|跑步|游泳|骑行|瑜伽|普拉提|拉伸|有氧|体能|跳操|跳舞|舞蹈|攀岩|深蹲|俯卧撑|划船)/;
  return rows.some(r=>r[1]==="运动"||words.test(r.slice(1).join("｜")));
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
  const weekFile=lookup(WEEK_PLAN),fitnessFile=lookup(FITNESS_NOTE),monthGoalFile=lookup(MONTH_GOAL_SOURCE);
  const mealFile=lookup("Meta/每日三餐灵感.md");
  const optional=file=>file?app.vault.read(file).catch(e=>{if(planInputs)throw e;return null;}):null;
  const cn=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
  const nowDate=[cn.year,cn.month,cn.day].join("-"),dateUTC=Date.parse(nowDate+"T00:00:00Z");
  const mealKind=Number(cn.hour)<10?"早餐":Number(cn.hour)<16?"午餐":"晚餐";
  let weekly,fitnessText,monthText,mealText,weekTasks,dayTasks,nextInputs;
  try{
    if(!weekFile)throw Error("Missing weekly file");
    [weekly,fitnessText,monthText,mealText]=await Promise.all([
      app.vault.read(weekFile),optional(fitnessFile),optional(monthGoalFile),optional(mealFile)
    ]);
    if(thisRender!==renderSerial||!rhythmActive())return;
    nextInputs=[weekFile,weekly,fitnessFile,fitnessText,monthGoalFile,monthText,mealText,nowDate,mealKind];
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
  const todayTitleTrigger=todayTitle.createEl("button",{cls:"wb-life-subheading wb-today-plan-heading",text:"今日计划",attr:{
    type:"button","aria-label":"编辑今日计划","aria-expanded":"false"
  }});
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
      const value=line.createEl("button",{cls:"wb-today-check-text wb-today-edit-entry",text,attr:{type:"button","aria-label":"编辑今日事项："+text}});
      value.addEventListener("click",event=>{
        event.preventDefault();event.stopPropagation();
        openTodayEditor(index);
      });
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
    todayEmpty=todayPreview.createEl("button",{cls:"wb-today-plan-empty wb-today-edit-entry",text:"今天没有提前安排",attr:{type:"button","aria-label":"添加今日事项"}});
    todayEmpty.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();openTodayEditor();});
  }

  const todayEdit=todayPlan.createEl("div",{cls:"wb-month-inline-edit wb-today-inline-edit"});
  todayEdit.hidden=true;
  const todayList=todayEdit.createEl("div",{cls:"wb-today-edit-list"});
  const todayAdd=todayEdit.createEl("button",{cls:"wb-month-add-direction wb-today-add",text:"＋ 添加"});
  todayAdd.type="button";
  const todayError=todayEdit.createEl("div",{cls:"wb-month-edit-error",attr:{"aria-live":"polite"}});
  const todayActions=todayEdit.createEl("div",{cls:"wb-month-inline-actions"});
  const todayCancel=todayActions.createEl("button",{cls:"wb-month-cancel",text:"取消"});
  const todaySave=todayActions.createEl("button",{cls:"wb-month-save",text:"保存"});
  todayCancel.type="button";todaySave.type="button";

  // 今日战果固定在编辑块之后：打开编辑时，编辑器始终位于战果上方。
  const todayProgress=todayPlan.createEl("section",{cls:"wb-today-progress"});
  todayProgress.hidden=true;

  let todayDraft=todayRows.map(r=>({text:r.slice(1).join("｜")}));
  const cleanPlanText=value=>String(value||"").trim().replace(/[|\r\n]+/g,"；").slice(0,120);

  const drawTodayDraft=()=>{
    todayList.empty();
    for(const item of todayDraft){
      const wrap=todayList.createEl("div",{cls:"wb-month-inline-extra-row wb-today-edit-row"});
      const field=wrap.createEl("label",{cls:"wb-today-edit-field"});
      const input=field.createEl("input",{cls:"wb-month-goal-input wb-today-edit-input",attr:{
        type:"text",maxlength:"120","aria-label":"今天事项"
      }});
      input.value=item.text;
      input.addEventListener("input",()=>{item.text=input.value;todayError.setText("");});
      const remove=wrap.createEl("button",{cls:"wb-month-inline-remove wb-today-remove",text:"×",attr:{"aria-label":"移除今天事项"}});
      remove.type="button";
      remove.addEventListener("click",()=>{
        const at=todayDraft.indexOf(item);
        if(at>=0)todayDraft.splice(at,1);
        drawTodayDraft();
      });
    }
  };
  const resetTodayDraft=()=>{
    todayDraft=todayRows.map(r=>({text:r.slice(1).join("｜")}));
    todayError.setText("");
    drawTodayDraft();
  };
  const openTodayEditor=(index=0)=>{
    if(!todayEdit.hidden)return;
    todayEdit.hidden=false;
    todayPreview.hidden=true;
    todayTitleTrigger.setAttribute("aria-expanded","true");
    const inputs=todayList.querySelectorAll(".wb-today-edit-input");
    const target=inputs[index]||inputs[0]||todayAdd;
    target.focus({preventScroll:true});
  };
  const closeTodayEditor=()=>{
    todayEdit.hidden=true;
    todayPreview.hidden=false;
    todayTitleTrigger.setAttribute("aria-expanded","false");
  };
  todayTitleTrigger.addEventListener("click",()=>{
    if(todayEdit.hidden)openTodayEditor();
    else{
      resetTodayDraft();
      closeTodayEditor();
      todayTitleTrigger.focus({preventScroll:true});
    }
  });
  // 提前构建输入节点；点击独立事项按钮时同步显示并聚焦对应真实输入，避免父层回落首行。
  drawTodayDraft();
  todayAdd.addEventListener("click",()=>{
    todayDraft.push({text:""});
    drawTodayDraft();
    const inputs=todayList.querySelectorAll("input");
    inputs[inputs.length-1]?.focus();
  });
  todayCancel.addEventListener("click",()=>{resetTodayDraft();closeTodayEditor();todayTitleTrigger.focus({preventScroll:true});});
  todayEdit.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();resetTodayDraft();closeTodayEditor();todayTitleTrigger.focus({preventScroll:true});}
  });
  todaySave.addEventListener("click",async()=>{
    const nextToday=[...new Set(todayDraft.map(x=>cleanPlanText(x.text)).filter(Boolean))];
    todaySave.disabled=true;todayCancel.disabled=true;todaySave.setAttribute("aria-busy","true");todaySave.setText("保存中…");
    try{
      const raw=await app.vault.read(weekFile);
      const liveToday=list(raw,"确定日期").filter(r=>r[0]===nowDate);
      if(JSON.stringify(liveToday)!==JSON.stringify(todayRows)){
        throw Error("计划已由其他设备修改，请刷新首页后重新编辑。");
      }
      const allFixed=list(raw,"确定日期");
      const fixedReplacement=nextToday.map(text=>[nowDate,text]);
      const next=rewritePlanRows(raw,"确定日期",
        replaceMatchingRows(allFixed,r=>r[0]===nowDate,fixedReplacement));
      if(next!==raw)await app.vault.modify(weekFile,next);
      new Notice("今日计划已保存",1600);
      await render();
    }catch(e){
      todayError.setText(e.message?.startsWith("计划已由其他设备修改")?e.message:"保存失败，请检查同步后重试。");
    }finally{
      todaySave.disabled=false;todayCancel.disabled=false;todaySave.removeAttribute("aria-busy");todaySave.setText("保存");
    }
  });

  // 今日计划主视觉区底部：训练建议与当前餐食只作为文字辅助信息。
  const todayMeta=todayPlan.createEl("div",{cls:"wb-today-meta"});
  // 训练建议只受今天已确定的运动安排影响，不受本周其他日期或未定日期事项影响。
  const ownFitness=personalFitness(todayRows);
  const weekday=["周日","周一","周二","周三","周四","周五","周六"][day];
  const todayFitness=!ownFitness&&fitnessText?dailyFitness(fitnessText,weekday):null;
  if(todayFitness){
    const fitnessRow=todayMeta.createEl("section",{cls:"wb-meta-group wb-training-group"});
    const fitnessHead=fitnessRow.createEl("div",{cls:"wb-meta-head"});
    fitnessHead.createEl("span",{cls:"wb-meta-title",text:"🩰 训练建议"});
    if(fitnessFile){
      openNote(fitnessHead,"↗",FITNESS_NOTE);
      const trainingAction=fitnessHead.querySelector(".wb-rhythm-link");
      trainingAction?.classList.add("wb-meta-action","wb-meta-icon-action");
      trainingAction?.setAttribute("aria-label","查看训练详情");
    }
    const fitnessValue=fitnessRow.createEl("div",{cls:"wb-meta-value wb-training-value"});
    fitnessValue.createEl("span",{cls:"wb-training-task",text:todayFitness.task});
    if(todayFitness.duration!=="无需训练"){
      fitnessValue.createEl("span",{cls:"wb-training-separator",text:" · "});
      fitnessValue.createEl("span",{cls:"wb-training-duration",text:todayFitness.duration});
    }
  }
  // 饮食是单独的灵感，不把菜式当成今天已确定的计划。
  const mealArea=todayMeta.createEl("section",{cls:"wb-meta-group wb-meal-group"});
  // 右侧是同一张白色总卡里的辅助信息列，不再单独包一张卡。
  const plansArea=draft.createEl("section",{cls:"wb-life-section wb-life-plan wb-life-support-panel"});
  const weekFocus=plansArea.createEl("section",{cls:"wb-week-focus wb-side-week-focus"});
  const weekEditTrigger=weekFocus.createEl("button",{cls:"wb-week-focus-title wb-week-edit-trigger",attr:{
    type:"button","aria-label":"编辑本周重点","aria-expanded":"false",title:"编辑本周重点"
  }});
  weekEditTrigger.createEl("span",{cls:"wb-week-title-icon",text:"🌷",attr:{"aria-hidden":"true"}});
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
  const diaryLink=diaryFeedback.createEl("a",{cls:"wb-rhythm-link wb-diary-open",text:"查看当日日记 ↗",attr:{href:"#"}});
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
  const monthBoardLink=monthHead.createEl("a",{cls:"wb-month-board-link",text:"月度看板 ↗",attr:{
    href:"#","aria-label":"打开"+Number(cn.month)+"月月度看板"}});
  monthBoardLink.addEventListener("click",e=>{
    e.preventDefault();e.stopPropagation();
    app.workspace.openLinkText("Profile/月度生活看板.md","",false);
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
  // 今日完整菜单就绪前，延续最近一次已生成的晚餐；不把旧菜单冒称为今日早餐。
  let kind=mealKind;
  let currentChoices=[];
  try{
    if(mealText===null)throw Error("菜单数据尚未同步");
    const records=mealText.split(/\r?\n/).map(line=>{
      const m=line.match(/^- (\d{4}-\d{2}-\d{2}) \| (早餐|午餐|晚餐) \| ([^|]{1,80}) \| ([^|]{1,24})$/);
      return m?{date:m[1],kind:m[2],name:m[3].trim(),method:m[4].trim()}:null;
    }).filter(Boolean);
    const kinds=["早餐","午餐","晚餐"];
    const groups=new Map();
    for(const r of records){
      if(r.date>nowDate||!r.name||!r.method)continue;
      if(!groups.has(r.date))groups.set(r.date,[]);
      groups.get(r.date).push(r);
    }
    const normalize=name=>name.normalize("NFKC").replace(/[\s，。、＋+（）()·\-]/g,"").toLowerCase();
    const complete=rows=>rows?.length===9&&kinds.every(k=>rows.filter(r=>r.kind===k).length===3)&&new Set(rows.map(r=>normalize(r.name))).size===9;
    const today=groups.get(nowDate);
    const thisWeek=records.filter(r=>r.date>=weekMonday&&r.date<=nowDate);
    const weekUnique=new Set(thisWeek.map(r=>normalize(r.name))).size===thisWeek.length;
    const todayReady=complete(today)&&weekUnique;
    const prior=[...groups.keys()].filter(d=>d<nowDate&&complete(groups.get(d))).sort().pop();
    const menuDate=todayReady?nowDate:prior;
    if(menuDate){
      kind=todayReady?kind:"晚餐";
      currentChoices=groups.get(menuDate).filter(r=>r.kind===kind).map(r=>[r.name,r.method]);
    }
  }catch(e){
    console.warn("今日"+kind+"灵感未就绪",e);
  }
  if(currentChoices.length!==3){
    mealArea.hidden=true;
  }else{
    const mealHead=mealArea.createEl("div",{cls:"wb-meta-head"});
    const mealEmoji={早餐:"🥐",午餐:"🍚",晚餐:"🍲"}[kind];
    mealHead.createEl("span",{cls:"wb-meta-title",text:mealEmoji+" "+kind+"灵感"});
    const dish=mealArea.createEl("div",{cls:"wb-meta-value"});
    const swap=mealHead.createEl("button",{cls:"wb-meta-action wb-meta-icon-action",text:"↻",
      attr:{type:"button","aria-label":"换一道"+kind+"灵感"}});
    let index=0;
    const choose=n=>{
      index=((n%currentChoices.length)+currentChoices.length)%currentChoices.length;
      dish.setText(currentChoices[index][0]);
    };
    choose(0);
    let swapping=false;
    swap.addEventListener("click",async()=>{
      if(swapping)return;
      if(!lifeCanAnimate(dish)){choose(index+1);return;}
      swapping=true;
      try{
        await lifeMotion(dish,[{opacity:1},{opacity:0}],80);
        if(!rhythmActive()||!dish.isConnected)return;
        choose(index+1);
        await lifeMotion(dish,[{opacity:0,transform:"translateY(3px)"},{opacity:1,transform:"translateY(0)"}],100);
      }finally{swapping=false;}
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
```

```dataviewjs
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
// Home 阅读模式统一防双击误入编辑；窗口级捕获、精确限定 Home 阅读 DOM，引用计数清理。
(() => {
  const view=dv.container.ownerDocument.defaultView,component=dv.component;
  if(!view||!component?.register||!["Home.md","Demo/Home.md"].includes(dv.current()?.file?.path))return;
  const key=Symbol.for("jade.home.reading.doubletap.guard.v3");
  const registered=component[key]??(component[key]=new Set());
  if(registered.has(view))return;
  let guard=view[key];
  if(!guard){
    const rootFor=(event,skipControls=false)=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target||target.closest(".wb-art-viewer,input,textarea,select,option,[contenteditable]:not([contenteditable=false]),.cm-editor"))return null;
      // 原生控件的连续点击继续生效；正文和新闻卡不能绕过宿主双击防护。
      if(skipControls&&target.closest("button,summary,[role=button],[role=tab]"))return null;
      return target.closest(".markdown-preview-view.workbench");
    };
    // 连点正文也要完成第二次收起：拦截宿主 click 后转交给阅读按钮。
    const readingToggleFor=event=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target?.closest(".wb-reading-preview,.wb-reading-scroll")||
        target.closest("a,button,summary,input,textarea,select,[role=button],[contenteditable]"))return null;
      const card=target.closest(".callout.wb-reading-full[data-callout='seed'],.callout.wb-reading-full[data-callout='read']");
      const button=card?.querySelector(".wb-reading-toggle");
      return button&&!button.hidden?button:null;
    };
    let touch=null,last=null,secondTap=null;
    const stop=event=>{event.stopImmediatePropagation();if(event.cancelable)event.preventDefault();};
    const click=event=>{
      const root=rootFor(event,true);
      if(!root)return;
      const pending=secondTap;
      secondTap=null;
      if(pending&&pending.root===root&&view.performance.now()-pending.at<700){
        stop(event);
        (pending.button||readingToggleFor(event))?.click();
      }else if(event.detail>1&&view.document.body.classList.contains("is-mobile")){
        // 桌面双击选字由原生选择流程处理；只有手机短触需要转交折叠按钮。
        const button=readingToggleFor(event);
        if(button){stop(event);button.click();}
      }
    };
    const dblclick=event=>{
      if(!rootFor(event))return;
      // 双击已经进入浏览器时，阻止宿主监听，但不额外阻止桌面文本选择。
      event.stopImmediatePropagation();
    };
    const reset=()=>{touch=null;last=null;secondTap=null;};
    const touchStart=event=>{
      const root=rootFor(event,true);
      if(!root||event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      touch={root,id:p.identifier,x:p.clientX,y:p.clientY,at:view.performance.now(),moved:false};
    };
    const touchMove=event=>{
      if(!touch)return;
      if(event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      if(p.identifier!==touch.id||Math.hypot(p.clientX-touch.x,p.clientY-touch.y)>12){
        touch.moved=true;last=null;
      }
    };
    const touchEnd=event=>{
      const current=touch;touch=null;
      const root=rootFor(event,true),now=view.performance.now();
      const p=current&&Array.from(event.changedTouches).find(point=>point.identifier===current.id);
      if(!current||!root||root!==current.root||!p||event.touches.length||current.moved||
        now-current.at>400||Math.hypot(p.clientX-current.x,p.clientY-current.y)>12){
        last=null;return;
      }
      const prior=last;
      last={root,x:p.clientX,y:p.clientY,at:now};
      // 阻断第二次 touchend 交给宿主的编辑动作，但不取消浏览器 click；
      // click 捕获阶段再把阅读正文的第二次轻触转成一次明确的收起操作。
      if(prior&&prior.root===root&&now-prior.at<=550&&Math.hypot(p.clientX-prior.x,p.clientY-prior.y)<=30){
        last=null;
        secondTap={root,at:now,button:readingToggleFor(event)};
        event.stopImmediatePropagation();
      }
    };
    const handlers=[["click",click,false],["dblclick",dblclick,true],
      ["touchstart",touchStart,true],["touchmove",touchMove,true],
      ["touchend",touchEnd,false],["touchcancel",reset,true]];
    for(const [type,fn,passive] of handlers)view.addEventListener(type,fn,{capture:true,passive});
    guard={refs:0,dispose:()=>{
      for(const [type,fn] of handlers)view.removeEventListener(type,fn,true);
      reset();
      if(view[key]===guard)delete view[key];
    }};
    view[key]=guard;
  }
  registered.add(view);
  guard.refs++;
  component.register(()=>{
    registered.delete(view);
    if(!registered.size)delete component[key];
    if(--guard.refs===0)guard.dispose();
  });
})();
const p = dv.current();
// closest(".workbench") 而非 querySelector——reading/source 两个视图容器都在 DOM 里,querySelector 只会拿第一个,可能拿到隐藏的那个
const root = dv.container.closest(".workbench");

// 清掉历史版本用 setProperty 写在容器上的内联变量。这两个变量的定义已经搬回 CSS,
// 但内联值挂在 DOM 元素上,删掉写它的代码并不会让它消失——只要视图不被重建就一直
// 压着 CSS 里的新值(2026-08-16:胶囊死活不变色就是 --wb-accent 还留着画作取的土黄)。
// 每次渲染主动 remove 一次,不用靠用户重启 Obsidian
root?.style.removeProperty("--wb-accent");
root?.style.removeProperty("--wb-page-gradient");

const artHeading = dv.container.createEl("div", { cls: "wb-life-editorial-heading wb-art-editorial-heading", text: "DAILY ART" });
const banner = dv.container.createEl("div", { cls: "wb-daily-painting" });
// 美术馆式陈列：左侧原作装裱在展墙上，右侧以作品墙签呈现信息；布局由 CSS 响应式控制。
const imgWrap = banner.createEl("div", { cls: "wb-daily-painting-imgwrap" });
const bimg = imgWrap.createEl("img", { cls: "wb-daily-painting-img" });
bimg.alt = String(p["painting-title"] ?? "每日画作");
const artUrl=String(p["painting-url"]??"");
if(artUrl){
  const view=banner.ownerDocument.defaultView,key=Symbol.for("jade.home.art.intrinsicSizes");
  const sizes=view[key]??(view[key]=new Map());
  const known=sizes.get(artUrl);
  if(known){bimg.width=known[0];bimg.height=known[1];}
  const loaded=()=>{
    if(bimg.naturalWidth&&bimg.naturalHeight){
      bimg.width=bimg.naturalWidth;bimg.height=bimg.naturalHeight;
      sizes.set(artUrl,[bimg.naturalWidth,bimg.naturalHeight]);
      if(sizes.size>16)sizes.delete(sizes.keys().next().value);
    }
  };
  bimg.addEventListener("load",loaded,{once:true});
  bimg.src=artUrl;
  if(bimg.complete)loaded();
}
// 主动赏画：非 IMG 点击层打开导览；仅全屏赏画接管局部缩放手势。
const artDoc=banner.ownerDocument;
const guide = String(p["painting-guide"] ?? "").trim();
// 资料只渲染真实文献外链，不展示图片文件页或裸 URL；与其他 Home 外链共享原生样式。
const artSourceLinks=text=>{
  const entries=[];
  for(const part of text.split("；").map(s=>s.trim()).filter(Boolean)){
    const m=part.match(/^\[([^\[\]\r\n]+)\]\((https?:\/\/[^\s()<>"\\]+)\)$/i);
    // 兼容旧版“资料名称（URL）”记录；新日更只写 Markdown 链接。
    const legacy=m?null:part.match(/^(.+?)\s*[（(](https?:\/\/[^\s()<>"\\）]+)[）)]。?$/i);
    const hit=m||legacy;
    if(!hit)continue;
    const label=hit[1].trim();
    try{
      const url=new URL(hit[2]);
      const path=decodeURIComponent(url.pathname);
      if(!/^https?:$/.test(url.protocol)||url.username||url.password||
        /^(?:commons|upload)\.wikimedia\.org$/i.test(url.hostname)||
        /(?:\/(?:File|Special:FilePath|Special:Redirect\/file):|\/Special:FilePath\/|\.(?:jpe?g|png|gif|webp|svg|tiff?|avif|bmp)$)/i.test(path)||
        /(?:图片资源|图片文件|图片直链|Wikimedia Commons|^https?:)/i.test(label))continue;
      if(!entries.some(x=>x.url===url.href))entries.push({label,url:url.href});
    }catch(_){}
  }
  return entries;
};
const renderGuideRows=host=>{
  for (const row of guide.split("\n").filter(row=>row.trim())) {
    const m = row.match(/^([^:：]+)[:：](.*)$/);
    if(!m){host.createEl("p",{cls:"wb-art-guide-body",text:row});continue;}
    const label=m[1].trim(),body=m[2].trim();
    if(label==="资料"){
      const para = host.createEl("p");
      para.classList.add("wb-painting-guide-source");
      para.createEl("strong",{text:"资料 "});
      const links=artSourceLinks(body);
      if(!links.length){
        para.appendText(body==="模型知识,未联网核查"||body==="模型知识，未联网核查"?body:"暂无可核实的阅读资料");
        continue;
      }
      links.forEach((entry,i)=>{
        if(i)para.appendText("；");
        para.createEl("a",{cls:"external-link",text:entry.label,attr:{href:entry.url,target:"_blank",rel:"noopener noreferrer",title:"打开原文"}});
      });
      continue;
    }
    const section=host.createEl("section",{cls:"wb-art-guide-section"});
    section.createEl("h3",{cls:"wb-art-guide-heading",text:label});
    section.createEl("p",{cls:"wb-art-guide-body",text:body});
  }
};

const canViewArt=Boolean(p["painting-url"]&&typeof artDoc.createElement("dialog").showModal==="function");
let openGuideViewer=null,isArtOpen=()=>false,flushArtRefresh=()=>{};
if(canViewArt){
  // 单页数字美术馆：画布、可调讲解栏、唯一关闭入口。缩放交给本地固定版本 Panzoom。
  const win=artDoc.defaultView;
  const viewer=banner.createEl("dialog",{cls:"wb-art-viewer",attr:{"aria-label":"赏画",autofocus:""}});
  isArtOpen=()=>viewer.open;
  const surface=viewer.createEl("div",{cls:"wb-art-viewer-surface"});
  const header=surface.createEl("div",{cls:"wb-art-viewer-toolbar"});
  const name=String(bimg.alt||"每日画作");
  const titleParts=name.match(/^(.+?)《(.+?)》(?:\((.*?)\))?$/);
  // 有讲解时作品名只出现于墙签，不在页头重复。
  if(!guide)header.createEl("div",{cls:"wb-art-viewer-name",text:titleParts?titleParts[2]:name});
  const close=header.createEl("button",{cls:"wb-art-viewer-close",text:"×",attr:{type:"button","aria-label":"关闭赏画"}});
  const body=surface.createEl("div",{cls:"wb-art-viewer-body"});
  const viewport=body.createEl("div",{cls:"wb-art-viewer-viewport",attr:{tabindex:"0","aria-label":"画作，双指、双击或滚轮缩放；拖动查看细节；键盘加减号缩放，0恢复全图"}});
  const stage=viewport.createEl("div",{cls:"wb-art-viewer-stage"});
  const full=stage.createEl("img",{cls:"wb-art-viewer-image",attr:{alt:name,draggable:"false"}});
  const status=viewport.createEl("div",{cls:"wb-art-viewer-status",attr:{role:"status"}});
  status.hidden=true;
  let handle=null,divider=null,sheet=null,section=null,reading=null,mobileLabel=null;
  if(guide){
    divider=body.createEl("button",{cls:"wb-art-viewer-divider",attr:{type:"button","aria-expanded":"true","aria-label":"调整或收起作品讲解"}});
    divider.createEl("span",{cls:"wb-art-viewer-divider-mark",attr:{"aria-hidden":"true"}});
    body.classList.add("has-sheet");
    sheet=body.createEl("div",{cls:"wb-art-viewer-sheet"});
    handle=sheet.createEl("button",{cls:"wb-art-viewer-handle",attr:{type:"button","aria-expanded":"true","aria-label":"拖动调整讲解或点击收起"}});
    handle.createEl("span",{cls:"wb-art-viewer-sheet-grip",attr:{"aria-hidden":"true"}});
    const label=handle.createEl("span",{cls:"wb-art-viewer-wall-label"});
    label.createEl("span",{cls:"wb-art-viewer-work-title",text:titleParts?titleParts[2]:name});
    if(titleParts)label.createEl("span",{cls:"wb-art-viewer-work-meta",text:titleParts[1]});
    if(titleParts?.[3])label.createEl("span",{cls:"wb-art-viewer-work-meta",text:titleParts[3]});
    handle.createEl("span",{cls:"wb-art-viewer-chevron",attr:{"aria-hidden":"true"}});
    // 手机标题固定于 Sheet 顶部，正文单独滚动；默认只露出这张作品标签。
    mobileLabel=sheet.createEl("div",{cls:"wb-art-viewer-sheet-label"});
    mobileLabel.createEl("div",{cls:"wb-art-viewer-work-title",text:titleParts?titleParts[2]:name});
    if(titleParts)mobileLabel.createEl("div",{cls:"wb-art-viewer-work-meta",text:[titleParts[1],titleParts[3]].filter(Boolean).join(" · ")});
    section=sheet.createEl("section",{cls:"wb-art-viewer-panel",attr:{"aria-label":"作品讲解"}});
    reading=section.createEl("div",{cls:"wb-art-viewer-guide wb-painting-guide",attr:{tabindex:"0"}});
    renderGuideRows(reading);
  }
  const consume=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();};
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  let engine=null,enginePromise=null,pan=null,disposed=false,opening=0,raf=0;
  let trigger=imgWrap,keyboard=false,nativeActive=false,nativePending=false;
  let side=false,panelSize=0,deskFraction=.30,mobileHeight=null,rememberDesk=.30,rememberMobile=null,drag=null,ignoreClick=false,guideScroll=0;
  let lastWinW=0,lastWinH=0,lastSide=null,baseLayout=null,needsInitialCover=false;
  // 已审阅的固定版本随 vault 同步；不使用 CDN，不把第三方对象挂到全局。
  const getEngine=()=>{
    if(engine)return Promise.resolve(engine);
    if(!enginePromise){
      enginePromise=app.vault.adapter.read("Meta/vendor/panzoom-4.6.2.min.js").then(source=>{
        if(!source.includes("Panzoom 4.6.2"))throw Error("Unexpected Panzoom version");
        const mod={exports:{}};
        const make=new win.Function("module","exports","window","document",source+"\n;return module.exports;");
        const factory=make(mod,mod.exports,win,artDoc);
        if(typeof factory!=="function")throw Error("Panzoom factory missing");
        engine=factory;return factory;
      }).catch(error=>{enginePromise=null;throw error;});
    }
    return enginePromise;
  };
  const announce=message=>{status.setText(message);status.hidden=!message;};
  const imageSize=()=>{
    const w=full.naturalWidth||bimg.naturalWidth,h=full.naturalHeight||bimg.naturalHeight;
    return w&&h?{w,h}:null;
  };
  const parseFocus=()=>{
    const raw=p["painting-focus"];
    const n=typeof raw==="number"?raw:parseFloat(String(raw??""));
    return Number.isFinite(n)?clamp(n,0,1):.5;
  };
  // 舞台正好是原图在基准视口里的 contain 尺寸，缩放 1 即完整未裁切原画。
  const layoutFrom=(vw,vh)=>{
    const img=imageSize();
    if(!vw||!vh||!img)return null;
    const base=Math.min(vw/img.w,vh/img.h);
    return {vw,vh,iw:img.w*base,ih:img.h*base,base,cover:Math.max(vw/img.w,vh/img.h)/base};
  };
  const applyStage=g=>{
    if(!g)return;
    stage.style.width=g.iw+"px";
    stage.style.height=g.ih+"px";
  };
  const captureBase=()=>{
    const g=layoutFrom(viewport.clientWidth,viewport.clientHeight);
    if(!g)return null;
    baseLayout=g;applyStage(g);
    lastWinW=win.innerWidth;lastWinH=win.innerHeight;lastSide=side;
    return g;
  };
  // 平移边界相对当前可见窗口与原图像素矩形，不用外层画布外壳。
  const boundedPan=(x,y,scale)=>{
    const box=baseLayout,img=imageSize();
    const vw=viewport.clientWidth,vh=viewport.clientHeight;
    if(!box||!img||!vw||!vh||!scale)return{x,y};
    const dw=box.iw*scale,dh=box.ih*scale;
    const axis=(center,extent,limit)=>extent>=limit?clamp(center,limit-extent/2,extent/2):limit/2;
    const cx=axis(vw/2+x*scale,dw,vw);
    const cy=axis(vh/2+y*scale,dh,vh);
    return{x:(cx-vw/2)/scale,y:(cy-vh/2)/scale};
  };
  const renderTransform=(element,value)=>{
    const {scale}=value;
    const p=boundedPan(value.x,value.y,scale);
    element.style.transform="scale("+scale+") translate("+p.x+"px, "+p.y+"px)";
  };
  // 还原指完整画幅；手机初始是相对默认可见区域的 cover。
  const fit=()=>{if(pan)pan.reset({startScale:1,startX:0,startY:0,animate:false});};
  const coverOptions=()=>{
    const g=baseLayout||captureBase();
    if(!g)return{startScale:1,startX:0,startY:0};
    if(side||!handle)return{startScale:1,startX:0,startY:0};
    const scale=Math.max(1,g.cover);
    const p=boundedPan((.5-parseFocus())*g.iw,0,scale);
    return{startScale:scale,startX:p.x,startY:p.y};
  };
  const engineContain=()=>undefined;
  // 手势完成后同步受限坐标回引擎，避免下一次拖动从不可见位置起步。
  const syncBounds=()=>{
    if(!pan||!baseLayout)return;
    const p=pan.getPan(),scale=pan.getScale(),q=boundedPan(p.x,p.y,scale);
    if(Math.abs(p.x-q.x)>.001||Math.abs(p.y-q.y)>.001)pan.pan(q.x,q.y,{force:true,animate:false});
  };
  const mountEngine=async ticket=>{
    try{
      const factory=await getEngine();
      if(disposed||!viewer.open||ticket!==opening||pan)return;
      // 真实原图按等比放入舞台；铺满靠初始倍率，缩小仍可看到完整原画。
      captureBase();
      const initial=coverOptions();
      needsInitialCover=!side&&!!handle&&!(full.naturalWidth||bimg.naturalWidth);
      pan=factory(stage,{canvas:true,minScale:1,maxScale:Math.max(6,initial.startScale*2),...initial,
        contain:engineContain(),setTransform:renderTransform,panOnlyWhenZoomed:false,pinchAndPan:true,step:.35,
        touchAction:"none",cursor:"grab",overflow:"hidden",animate:false});
      if(baseLayout)pan.reset({...initial,animate:false});
      announce("");
    }catch(error){
      if(!disposed&&viewer.open&&ticket===opening){
        announce("缩放组件暂不可用 · 重新打开赏画可重试");
        console.warn("赏画缩放组件加载失败",error);
      }
    }
  };
  // 提前读本地库，首页仍即时显示；打开时复用，失败下次自动重试。
  void getEngine().catch(()=>{});
  const unmountEngine=()=>{
    if(pan){pan.destroy();pan.resetStyle();pan=null;}
    stage.style.removeProperty("transform");stage.style.removeProperty("transition");
    lastWinW=lastWinH=0;lastSide=null;baseLayout=null;needsInitialCover=false;
    stage.style.removeProperty("width");stage.style.removeProperty("height");
  };
  // Sheet 默认只有作品标题；连续拖动时画布与讲解真实分配空间。
  const mobileAvailable=()=>Math.max(0,body.clientHeight-44);
  const mobileMin=()=>Math.min(mobileAvailable(),Math.max(1,mobileLabel?.offsetHeight||72));
  const panelLimit=()=>side?Math.min(body.clientWidth*.55,650):Math.max(mobileMin(),Math.min(mobileAvailable()*.88,mobileAvailable()-Math.min(160,body.clientHeight*.35)));
  const deskSize=fraction=>fraction===0?0:Math.min(panelLimit(),Math.max(Math.min(260,panelLimit()),body.clientWidth*fraction));
  const setSize=(value)=>{
    if(!handle||!section)return;
    panelSize=clamp(value,side?0:mobileMin(),panelLimit());
    const wasClosed=section.hidden,closed=side?panelSize<1:panelSize<=mobileMin()+1;
    if(closed&&!wasClosed)guideScroll=reading.scrollTop;
    if(closed&&side&&(handle===artDoc.activeElement||section.contains(artDoc.activeElement)))divider.focus({preventScroll:true});
    if(closed&&!side&&section.contains(artDoc.activeElement))handle.focus({preventScroll:true});
    body.style.setProperty("--wb-art-panel-size",panelSize+"px");
    section.hidden=closed;
    body.classList.toggle("is-panel-closed",closed);
    for(const control of [handle,divider]){
      control.setAttribute("aria-expanded",String(!closed));
      control.setAttribute("aria-label",closed?"展开作品讲解，或拖动调整大小":"收起作品讲解，或拖动调整大小");
    }
    if(!closed&&wasClosed)reading.scrollTop=guideScroll;
  };
  const applyPanel=()=>{
    if(!handle||!viewer.open)return;
    side=!artDoc.body.classList.contains("is-mobile")&&body.clientWidth>=760;
    body.classList.toggle("is-side",side);
    setSize(side?deskSize(deskFraction):(mobileHeight??mobileMin()));
  };
  const resizeFrame=()=>{
    if(!viewer.open||disposed||raf)return;
    raf=win.requestAnimationFrame(()=>{
      raf=0;
      if(!viewer.open||disposed)return;
      if(!drag)applyPanel();
      const winChanged=win.innerWidth!==lastWinW||win.innerHeight!==lastWinH||side!==lastSide;
      if(winChanged||!baseLayout){
        captureBase();
        if(pan){
          const initial=coverOptions();
          pan.setOptions({contain:engineContain(),maxScale:Math.max(6,initial.startScale*2)});
          pan.reset({...initial,animate:false});
        }
      }else if(pan){
        // 讲解卡片拖动只更新可见窗口的平移边界，不改画作基准或倍率。
        syncBounds();
      }
    });
  };
  const togglePanel=()=>{
    if(!handle)return;
    if(side){
      if(panelSize>0){rememberDesk=deskFraction||.30;deskFraction=0;}
      else deskFraction=rememberDesk||.30;
    }else{
      if(panelSize>mobileMin()+1){rememberMobile=panelSize;mobileHeight=null;}
      else mobileHeight=rememberMobile??mobileAvailable()*.55;
    }
    applyPanel();resizeFrame();
  };
  if(handle){
    for(const control of [handle,divider]){
      control.addEventListener("pointerdown",e=>{
        if(e.button!==0)return;
        ignoreClick=false;
        if(side&&control===handle)return;
        drag={id:e.pointerId,start:side?e.clientX:e.clientY,size:panelSize,moved:false,side};
        try{control.setPointerCapture(e.pointerId);}catch(_){}
      });
      control.addEventListener("pointermove",e=>{
        if(!drag||e.pointerId!==drag.id)return;
        const delta=drag.start-(drag.side?e.clientX:e.clientY);
        if(Math.abs(delta)>4)drag.moved=true;
        if(!drag.moved)return;
        consume(e);setSize(drag.size+delta);
        resizeFrame();
      });
      const endDrag=(e,cancelled=false)=>{
        if(!drag||drag.id!==e.pointerId)return;
        const moved=drag.moved;drag=null;
        if(moved){
          ignoreClick=true;
          if(side){
            const size=panelSize<120?0:Math.max(260,panelSize);
            deskFraction=body.clientWidth?clamp(size/body.clientWidth,0,.55):.30;
            if(deskFraction)rememberDesk=deskFraction;
          }else{
            // 不吸附、不四舍五入，保留手指释放位置。
            mobileHeight=panelSize<=mobileMin()+1?null:panelSize;
            if(mobileHeight!==null)rememberMobile=mobileHeight;
          }
          applyPanel();resizeFrame();
        }
        if(cancelled)ignoreClick=false;
      };
      control.addEventListener("pointerup",e=>endDrag(e));
      control.addEventListener("pointercancel",e=>endDrag(e,true));
      control.addEventListener("lostpointercapture",e=>endDrag(e,true));
      control.addEventListener("click",e=>{consume(e);if(ignoreClick){ignoreClick=false;return;}togglePanel();});
      control.addEventListener("keydown",e=>{
        if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key))return;
        consume(e);
        const increase=e.key==="ArrowLeft"||e.key==="ArrowUp";
        if(side){
          if(e.key==="Home")deskFraction=0;
          else if(e.key==="End")deskFraction=.55;
          else deskFraction=clamp(deskFraction+(increase?.05:-.05),0,.55);
          if(deskFraction)rememberDesk=deskFraction;
        }else{
          const size=e.key==="Home"?mobileMin():e.key==="End"?panelLimit():clamp(panelSize+(increase?32:-32),mobileMin(),panelLimit());
          mobileHeight=size<=mobileMin()+1?null:size;
          if(mobileHeight!==null)rememberMobile=mobileHeight;
        }
        applyPanel();resizeFrame();
      });
    }
  }
  const fullscreenElement=()=>artDoc.fullscreenElement||artDoc.webkitFullscreenElement||null;
  const ownFullscreen=()=>fullscreenElement()===surface;
  const leaveNative=()=>{
    if(!ownFullscreen())return;
    const exit=artDoc.exitFullscreen||artDoc.webkitExitFullscreen;
    if(typeof exit==="function")try{Promise.resolve(exit.call(artDoc)).catch(()=>{});}catch(_){}
  };
  const closeArt=()=>{leaveNative();if(viewer.open)viewer.close();};
  const onNativeChange=()=>{
    const was=nativeActive;nativeActive=ownFullscreen();
    if(nativeActive&&(!viewer.open||disposed)){leaveNative();return;}
    if(was&&!nativeActive&&viewer.open){viewer.close();return;}
    resizeFrame();
  };
  const requestNative=()=>{
    if(artDoc.body.classList.contains("is-mobile")||fullscreenElement()||nativePending)return;
    const request=surface.requestFullscreen||surface.webkitRequestFullscreen;
    if(typeof request!=="function"||(artDoc.fullscreenEnabled===false&&!artDoc.webkitFullscreenEnabled))return;
    nativePending=true;
    try{Promise.resolve(request.call(surface)).then(()=>{nativePending=false;onNativeChange();},()=>{nativePending=false;resizeFrame();});}
    catch(_){nativePending=false;}
  };
  const openArt=(fromKeyboard,from=imgWrap)=>{
    if(disposed||viewer.open||!viewer.isConnected)return;
    trigger=from;keyboard=fromKeyboard;opening++;
    drag=null;ignoreClick=false;guideScroll=0;deskFraction=.30;mobileHeight=null;rememberDesk=.30;rememberMobile=null;
    needsInitialCover=false;
    full.src=bimg.currentSrc||bimg.src;announce("正在准备画作…");
    if(section){section.hidden=false;reading.scrollTop=0;}
    try{
      viewer.showModal();applyPanel();viewer.focus({preventScroll:true});
      requestNative();void mountEngine(opening);resizeFrame();
    }catch(error){announce("赏画页面暂时无法打开");console.warn(error);}
  };
  openGuideViewer=e=>{consume(e);openArt(e.detail===0,e.currentTarget);};
  imgWrap.classList.add("wb-art-interactive");imgWrap.setAttribute("role","button");imgWrap.tabIndex=0;
  imgWrap.setAttribute("aria-label","欣赏："+name);imgWrap.setAttribute("aria-haspopup","dialog");
  bimg.style.pointerEvents="none";bimg.draggable=false;
  imgWrap.addEventListener("click",e=>{consume(e);openArt(e.detail===0);});
  imgWrap.addEventListener("dblclick",consume);imgWrap.addEventListener("contextmenu",consume);
  imgWrap.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){consume(e);openArt(true);}});
  // 手势由 Panzoom 处理，双击只是常用的放大/还原快捷操作。
  const zoomAt=e=>{
    if(!pan)return;
    if(pan.getScale()>1.01)fit();
    else{pan.zoomToPoint(Math.max(2.5,coverOptions().startScale),{clientX:e.clientX,clientY:e.clientY},{animate:false});syncBounds();}
  };
  stage.addEventListener("panzoomend",syncBounds);
  viewport.addEventListener("wheel",e=>{if(pan){consume(e);pan.zoomWithWheel(e);syncBounds();}},{passive:false});
  viewport.addEventListener("dblclick",e=>{consume(e);zoomAt(e);});
  viewport.addEventListener("contextmenu",consume);
  // 移动 WebView 不一定生成 dblclick；短触序列只作为双击快捷方式，不接管缩放/平移。
  let tap=null,touchTap=null;
  viewport.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="touch")return;
    if(!e.isPrimary){tap=null;touchTap=null;return;}
    touchTap={id:e.pointerId,x:e.clientX,y:e.clientY,at:win.performance.now()};
  },true);
  viewport.addEventListener("pointermove",e=>{
    if(touchTap?.id===e.pointerId&&Math.hypot(e.clientX-touchTap.x,e.clientY-touchTap.y)>10){touchTap=null;tap=null;}
  },true);
  viewport.addEventListener("pointerup",e=>{
    const t=touchTap;touchTap=null;
    if(!t||t.id!==e.pointerId||win.performance.now()-t.at>350)return;
    const now=win.performance.now();
    if(tap&&now-tap.at<350&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<26){tap=null;zoomAt(e);}
    else tap={x:e.clientX,y:e.clientY,at:now};
  },true);
  viewport.addEventListener("pointercancel",()=>{tap=null;touchTap=null;},true);
  viewport.addEventListener("keydown",e=>{
    if(!pan||!["+","=","-","_","0"].includes(e.key))return;
    consume(e);
    if(e.key==="0")fit();else if(e.key==="-"||e.key==="_")pan.zoomOut({animate:false});else pan.zoomIn({animate:false});
    syncBounds();
  });
  full.addEventListener("load",()=>{
    if(viewer.open&&pan&&needsInitialCover){
      needsInitialCover=false;
      captureBase();
      const initial=coverOptions();
      pan.setOptions({contain:engineContain(),maxScale:Math.max(6,initial.startScale*2)});
      pan.reset({...initial,animate:false});
    }
    resizeFrame();
  });
  full.addEventListener("error",()=>{if(viewer.open)announce("画作未能加载，请检查网络后重新打开");});
  const observer=typeof win.ResizeObserver==="function"?new win.ResizeObserver(resizeFrame):null;
  observer?.observe(body);observer?.observe(viewport);
  win.addEventListener("resize",resizeFrame);
  artDoc.addEventListener("fullscreenchange",onNativeChange);artDoc.addEventListener("webkitfullscreenchange",onNativeChange);
  viewer.addEventListener("pointerdown",()=>{keyboard=false;});viewer.addEventListener("keydown",()=>{keyboard=true;});
  close.addEventListener("click",e=>{consume(e);closeArt();});
  viewer.addEventListener("cancel",e=>{consume(e);closeArt();});
  viewer.addEventListener("click",e=>e.stopPropagation());
  viewer.addEventListener("close",()=>{
    opening++;leaveNative();unmountEngine();drag=null;tap=null;touchTap=null;
    if(raf){win.cancelAnimationFrame(raf);raf=0;}
    if(!disposed&&trigger?.isConnected&&keyboard)trigger.focus({preventScroll:true});
    flushArtRefresh();
  });
  wbRenderScope.register(()=>{
    disposed=true;opening++;leaveNative();unmountEngine();
    if(raf)win.cancelAnimationFrame(raf);
    observer?.disconnect();win.removeEventListener("resize",resizeFrame);
    artDoc.removeEventListener("fullscreenchange",onNativeChange);artDoc.removeEventListener("webkitfullscreenchange",onNativeChange);
    if(viewer.open)viewer.close();viewer.remove();
  });
}
// 原作保持完整比例、不裁切；衬纸与画框只由 CSS 呈现，不改动作品图像。
const caption = banner.createEl("div", { cls: "wb-daily-painting-side" });
const artworkTitleText = String(p["painting-title"] ?? "").trim();
const artworkTitleMatch = artworkTitleText.match(/^(.+?)《(.+?)》(?:\((.*?)\))?$/);
if (artworkTitleMatch) {
  caption.createEl("div", { cls: "wb-daily-painting-name", text: artworkTitleMatch[2] });
  caption.createEl("div", { cls: "wb-daily-painting-artist", text: artworkTitleMatch[1] });
  if (artworkTitleMatch[3]) {
    caption.createEl("div", { cls: "wb-daily-painting-meta", text: artworkTitleMatch[3].replace(/、/g, " · ") });
  }
} else if (artworkTitleText) {
  caption.createEl("div", { cls: "wb-daily-painting-name", text: artworkTitleText });
}
caption.createEl("div", { cls: "wb-daily-painting-desc", text: p["painting-intro"] ?? "" });
// 首页只保留轻量文字入口，与画作共享同一赏画窗口；不支持原生模态时保留折叠兜底。
if(guide && openGuideViewer){
  const entry=caption.createEl("button",{cls:"wb-art-guide-entry",attr:{type:"button","aria-haspopup":"dialog","aria-label":"看懂这幅画，打开赏画窗口"}});
  entry.createSpan({text:"看懂这幅画"});
  entry.createSpan({cls:"wb-art-guide-arrow",text:"↗",attr:{"aria-hidden":"true"}});
  entry.addEventListener("click",openGuideViewer);
  entry.addEventListener("dblclick",event=>{event.preventDefault();event.stopImmediatePropagation();});
} else if (guide) {
  const det = caption.createEl("details", { cls: "wb-painting-guide" });
  const guideSummary=det.createEl("summary", { text: "看懂这幅画" });
  // 原生 details 保留键盘点击；在切换后测自然高度，合上动画完成才隐藏正文。
  let guideMotion=null,guideWanted=det.open;
  guideSummary.addEventListener("click",event=>{
    event.preventDefault();
    const from=getComputedStyle(det).height;
    if(guideMotion){guideMotion.cancel();guideMotion=null;}
    guideWanted=!guideWanted;
    const opening=guideWanted;
    det.open=opening;
    if(det.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||typeof det.animate!=="function")return;
    const to=getComputedStyle(det).height;
    if(!opening)det.open=true;
    try{
      const anim=det.animate([{height:from,clipPath:"inset(0)"},{height:to,clipPath:"inset(0)"}],{duration:250,easing:"cubic-bezier(.2,.7,.2,1)",fill:"both"});
      guideMotion=anim;
      anim.finished.then(()=>{if(guideMotion===anim){det.open=opening;guideMotion=null;anim.cancel();}},()=>{});
    }catch(_){det.open=opening;}
  });
  renderGuideRows(det);
}

const artFields=["painting-url","painting-title","painting-intro","painting-guide","painting-focus"];
const artSignature=page=>JSON.stringify(artFields.map(key=>String(page?.[key]??"")));
const currentArtSignature=artSignature(p);
const freshnessMessage=page=>{
  const gen=page?.generated,ms=gen?.toMillis?gen.toMillis():(gen?new Date(String(gen)).getTime():NaN);
  const age=isNaN(ms)?Infinity:(Date.now()-ms)/36e5;
  return age>48?`⚠️ 工作台已 ${isFinite(age)?Math.floor(age/24)+" 天":"很久"}没更新,每日任务可能没在跑`:"";
};
let heartbeat=null;
const syncFreshness=page=>{
  const message=freshnessMessage(page);
  if(!message){heartbeat?.remove();heartbeat=null;return;}
  if(!heartbeat)heartbeat=dv.container.createEl("div",{cls:"wb-heartbeat",text:message});
  else if(heartbeat.textContent!==message)heartbeat.setText(message);
};
syncFreshness(p);
// 同一图片与导览的索引刷新不销毁图像；赏画打开时仍延后实际变化，关闭后合并一次。
{
  const component=dv.component,container=dv.container;
  if(component?.container===container&&typeof component.script==="string"&&typeof component.render==="function"){
    const original=component.render,script=component.script,own=Object.getOwnPropertyDescriptor(component,"render");
    let pending=null;
    const refresh=function(...args){
      if(!component.settings?.enableDataviewJs||component.script!==script||!wbRenderScope.active||
        banner.parentNode!==container){restore();return original.apply(this,args);}
      if(isArtOpen()){pending=args;return Promise.resolve();}
      if(container.closest(".markdown-preview-view.workbench")){
        const next=dv.current();
        if(!next||artSignature(next)===currentArtSignature){if(next)syncFreshness(next);return Promise.resolve();}
      }
      restore();
      return original.apply(this,args);
    };
    const restore=()=>{
      pending=null;flushArtRefresh=()=>{};
      if(component.render!==refresh)return;
      if(own)Object.defineProperty(component,"render",own);else delete component.render;
    };
    if(Reflect.set(component,"render",refresh)){
      flushArtRefresh=()=>{
        const args=pending;pending=null;
        if(args)Promise.resolve().then(()=>{
          if(wbRenderScope.active&&container.isConnected&&component.render===refresh&&!isArtOpen())return refresh.apply(component,args);
        }).catch(e=>console.warn("Home 赏画退出后刷新失败",e));
      };
      wbRenderScope.register(restore);
    }
  }
}
```

> [!feed] 简讯
> **Threat from China looms large over Taiwan’s local elections**
> 台湾举行地方选举，官员警告来自中国的干预
>
> 分类：政治
>
> 据《卫报》报道，台湾选民将在地方选举中选出22个地区的市长、议员和其他地方领导人。地方选举每四年一次，议题通常以住房负担、财富分配等日常生活为主，但报道说，投票是在来自北京的军事压力背景下举行的。中国主张台湾是其领土的一部分，尽管从未统治过这个自治岛屿。台湾官员对成千上万起疑似虚假信息或选举干预事件表示警惕，还有报道称出现大量与中国有关、由人工智能生成、针对北京不喜欢的台湾政治人物的视频。北京称这些干预指控“完全是捏造的”；国台办（中国负责对台事务的官方机构）发言人朱凤莲说，这些说法是在“煽动反华情绪以争取选票”。政治学者颜维霆指出，地方选举本身不围绕中国，但其结果会对两岸关系产生很大影响。主要竞争发生在执政的民进党和主张与北京走得更近的国民党之间。影响:(推论)地方选举的结果会被用来判断台湾内部政治风向，也可能影响北京评估自己影响台湾社会的方式；计票结果仍要以官方公布为准。
>
> 原文：[查看原文](https://www.theguardian.com/world/2026/nov/27/threat-from-china-looms-large-over-taiwan-local-elections)
>
> ---
> **SAIC's MG goes all-in on NEVs, to halt ICE vehicle production for Chinese mainland in 2027**
> 上汽名爵：2027年起在中国大陆停产现有纯燃油车
>
> 分类：汽车
>
> 据CnEVPost报道，上汽集团旗下品牌名爵（MG）在广州车展宣布，自2027年1月1日起，将停止为中国大陆市场生产目前在售的纯内燃机车型，把重点全部转向新能源汽车。新能源汽车通常包括纯电动和可插电的混动车，不完全等于“只能用电”。名爵表示，将继续为现有燃油车车主提供维修保养和全生命周期配件。它也说，海外市场会尊重当地能源结构、消费习惯和政策，因此海外燃油车产品线目前不会被这次大陆停产直接牵连。报道称，10月名爵全球新能源车销量超过8.5万辆，其中中国超过3.1万辆；在欧洲，它是首个累计交付超过100万辆的中国汽车品牌。这使名爵成为继比亚迪2022年3月完全停产燃油车之后，又一家在中国放弃纯燃油车的主流车企。中国乘用车市场信息联席会的数据显示，10月中国乘用车新能源零售渗透率（新能源车在零售销量中的占比）达到创纪录的67.5%，并预计11月将首次超过70%。影响:(推论)中国大陆的燃油车市场份额还在加快收缩，更多主流品牌可能把国内产品重心转到新能源；海外是否跟进，仍取决于当地市场，而不是一次宣布就能决定。
>
> 原文：[查看原文](https://cnevpost.com/2026/11/27/saic-mg-to-halt-ice-vehicle-production-chinese-mainland-2027/)
>
> ---
> **Canada's top court largely upholds Quebec ban on religious symbols for public servants**
> 加拿大最高法院大体维持魁北克公职人员宗教符号禁令
>
> 分类：国际
>
> 据BBC报道，加拿大最高法院大体维持了魁北克一项禁止公职人员佩戴宗教符号的法律，包括头巾（hijab）和十字架。该法被称为第21号法案，2019年通过，曾面临穆斯林、锡克教和天主教女教师等群体的法律挑战，他们认为这侵犯了基本权利。魁北克立法时动用了加拿大宪法中独特的「尽管条款」（notwithstanding clause）：这是一项允许政府在一定条件下绕过部分权利保障（如宗教自由）的机制。民权组织批评该法对戴头巾的穆斯林女性影响尤其大，认为它把她们排除在省内一些重要公共职位之外。法院确认该法大体有效，但判定它侵犯了民主权利：禁止民选官员因宗教原因遮住面部。法院还认为，即使动用了尽管条款，法院仍有权指出某项法律是否符合《权利与自由宪章》，只是在本案中没有作这一宣布。七名法官中的多数认为该法大体有效；持不同意见的法官则认为，尽管条款“不能被用来授权与加拿大作为自由民主国家的根本性质不相容的法律”，并认为该法侵犯了宪章保障的宗教自由、表达自由和平等权。魁北克方面主张，该法对于维护该省的国家世俗主义（laïcité，即公共机构保持宗教中立）及其身份认同是必要的。影响:(推论)这项裁决让魁北克的禁令在大部分情况下可以继续执行，同时也说明尽管条款并非完全不受审查；它会直接影响哪些人能够担任教师、警察等公职，并可能被其他地区当作先例来观察。
>
> 原文：[查看原文](https://www.bbc.co.uk/news/articles/cq3dgpy9lem3o?at_medium=RSS&at_campaign=rss)
>
> ---
> **Norse Atlantic Airways files for bankruptcy and cancels all future flights**
> 挪威低成本航司因燃油暴涨申请破产并取消全部航班
>
> 分类：财经
>
> 据《卫报》报道，挪威航空公司 Norse Atlantic Airways 已申请破产，并取消所有后续航班。该公司在网站上提醒乘客不要再前往机场，包括滞留在外地的旅客。它经营低成本长途航线，包括从伦敦盖特威克和美国飞往欧洲与亚洲的航班；报道提到，原定稍后从盖特威克和曼彻斯特飞往泰国，以及伦敦飞往南非和美国的航班都已被取消。董事会认为运营已不可持续：伊朗战争使全球航油价格上涨到约两倍，同时抑制了消费需求。首席执行官罗阿尔（Eivind Roald）向奥斯陆证券交易所表示，尽管公司和集团已努力寻找解决方案，仍不得不申请破产，并对乘客、员工和合作方受到的影响深表歉意。控股集团及其英国子公司仍在为剩余业务寻求继续运营的办法。在此之前，公司曾因财务危急暂停航班；随后出租方对机队中的12架飞机发出了终止通知。Norse 成立于2021年，曾试图复制 Norwegian Air 的低成本长途模式，使用波音787客机。影响:(推论)油价持续高位会让更多抗风险能力较弱的航司承压，乘客可能面对更高票价或更少廉价长途选择；已购票旅客需要通过旅行社、保险或信用卡寻求补救，因为该公司已关闭常规客服渠道。
>
> 原文：[查看原文](https://www.theguardian.com/business/2026/nov/27/norse-atlantic-airways-files-for-bankruptcy-cancels-all-future-flights)
```dataviewjs
// Home 阅读模式统一防双击误入编辑；窗口级捕获、精确限定 Home 阅读 DOM，引用计数清理。
(() => {
  const view=dv.container.ownerDocument.defaultView,component=dv.component;
  if(!view||!component?.register||!["Home.md","Demo/Home.md"].includes(dv.current()?.file?.path))return;
  const key=Symbol.for("jade.home.reading.doubletap.guard.v3");
  const registered=component[key]??(component[key]=new Set());
  if(registered.has(view))return;
  let guard=view[key];
  if(!guard){
    const rootFor=(event,skipControls=false)=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target||target.closest(".wb-art-viewer,input,textarea,select,option,[contenteditable]:not([contenteditable=false]),.cm-editor"))return null;
      // 原生控件的连续点击继续生效；正文和新闻卡不能绕过宿主双击防护。
      if(skipControls&&target.closest("button,summary,[role=button],[role=tab]"))return null;
      return target.closest(".markdown-preview-view.workbench");
    };
    // 连点正文也要完成第二次收起：拦截宿主 click 后转交给阅读按钮。
    const readingToggleFor=event=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target?.closest(".wb-reading-preview,.wb-reading-scroll")||
        target.closest("a,button,summary,input,textarea,select,[role=button],[contenteditable]"))return null;
      const card=target.closest(".callout.wb-reading-full[data-callout='seed'],.callout.wb-reading-full[data-callout='read']");
      const button=card?.querySelector(".wb-reading-toggle");
      return button&&!button.hidden?button:null;
    };
    let touch=null,last=null,secondTap=null;
    const stop=event=>{event.stopImmediatePropagation();if(event.cancelable)event.preventDefault();};
    const click=event=>{
      const root=rootFor(event,true);
      if(!root)return;
      const pending=secondTap;
      secondTap=null;
      if(pending&&pending.root===root&&view.performance.now()-pending.at<700){
        stop(event);
        (pending.button||readingToggleFor(event))?.click();
      }else if(event.detail>1&&view.document.body.classList.contains("is-mobile")){
        // 桌面双击选字由原生选择流程处理；只有手机短触需要转交折叠按钮。
        const button=readingToggleFor(event);
        if(button){stop(event);button.click();}
      }
    };
    const dblclick=event=>{
      if(!rootFor(event))return;
      // 双击已经进入浏览器时，阻止宿主监听，但不额外阻止桌面文本选择。
      event.stopImmediatePropagation();
    };
    const reset=()=>{touch=null;last=null;secondTap=null;};
    const touchStart=event=>{
      const root=rootFor(event,true);
      if(!root||event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      touch={root,id:p.identifier,x:p.clientX,y:p.clientY,at:view.performance.now(),moved:false};
    };
    const touchMove=event=>{
      if(!touch)return;
      if(event.touches.length!==1){reset();return;}
      const p=event.touches[0];
      if(p.identifier!==touch.id||Math.hypot(p.clientX-touch.x,p.clientY-touch.y)>12){
        touch.moved=true;last=null;
      }
    };
    const touchEnd=event=>{
      const current=touch;touch=null;
      const root=rootFor(event,true),now=view.performance.now();
      const p=current&&Array.from(event.changedTouches).find(point=>point.identifier===current.id);
      if(!current||!root||root!==current.root||!p||event.touches.length||current.moved||
        now-current.at>400||Math.hypot(p.clientX-current.x,p.clientY-current.y)>12){
        last=null;return;
      }
      const prior=last;
      last={root,x:p.clientX,y:p.clientY,at:now};
      // 阻断第二次 touchend 交给宿主的编辑动作，但不取消浏览器 click；
      // click 捕获阶段再把阅读正文的第二次轻触转成一次明确的收起操作。
      if(prior&&prior.root===root&&now-prior.at<=550&&Math.hypot(p.clientX-prior.x,p.clientY-prior.y)<=30){
        last=null;
        secondTap={root,at:now,button:readingToggleFor(event)};
        event.stopImmediatePropagation();
      }
    };
    const handlers=[["click",click,false],["dblclick",dblclick,true],
      ["touchstart",touchStart,true],["touchmove",touchMove,true],
      ["touchend",touchEnd,false],["touchcancel",reset,true]];
    for(const [type,fn,passive] of handlers)view.addEventListener(type,fn,{capture:true,passive});
    guard={refs:0,dispose:()=>{
      for(const [type,fn] of handlers)view.removeEventListener(type,fn,true);
      reset();
      if(view[key]===guard)delete view[key];
    }};
    view[key]=guard;
  }
  registered.add(view);
  guard.refs++;
  component.register(()=>{
    registered.delete(view);
    if(!registered.size)delete component[key];
    if(--guard.refs===0)guard.dispose();
  });
})();
// 随机重逢:选中的笔记存 localStorage,重开页面保持不变,点击卡片或主动横滑才换一篇；只有重逢胶囊打开原笔记(存的那篇被删/改名则退回随机一篇)
// 新闻和探索的独立渲染控制器；仅当前 Home 视图，不依赖统计或随机笔记数据。
const editorialRoot=()=>dv.container.closest(".workbench")||
  dv.container.closest(".workspace-leaf")||dv.container;
const editorialSelector='.callout[data-callout="feed"],.callout[data-callout="draw"],.callout[data-callout="seed"],.callout[data-callout="read"]';
let expectedFeedCount=4;
const feedSourceShape=raw=>{
  const block=raw.match(/^> \[!feed\][+-]? 简讯\s*\n((?:>[^\n]*(?:\n|$))*)/m)?.[1]||"";
  return (block.match(/^> \*\*[^\n]+\*\*\s*$/gm)||[]).length;
};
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
// NEWS：保留四条原始 Markdown，横向吸附分页；分类、来源从原数据读取。
const feedCategory=node=>{
  if(node.tagName!=="P")return "";
  return (/^(?:分类|category|tag|topic)\s*[:：]\s*([\u3400-\u9fff]{2})\s*$/i.exec((node.textContent||"").trim())||[])[1]||"";
};
// 只提取明确的句首报道归属；无法可靠分离时保留原文，不推测媒体名称。
const splitFeedAttribution=text=>{
  const match=/^((?:据|根据)[^，,。！？；：\n]{1,100}?(?:报道|消息|发布的消息|公布的消息|发布的公告)(?:（[^）\n]{1,120}）|\([^)\n]{1,120}\))?)[，,]\s*/u.exec(text);
  if(!match||!text.slice(match[0].length).trim())return {source:"",summary:text};
  return {source:match[1],summary:text.slice(match[0].length).trim()};
};

// 源 Markdown 保留原文链接校验格式；卡片只渲染外链图标，旧轨道迁移亦识别已增强的来源节点。
const feedArticleSource=node=>node.tagName==="P"&&(
  node.classList.contains("wb-feed-source-link")||/^原文[:：]/.test((node.textContent||"").trim())
);
const renderFeedArticleSource=(node,sourceRow)=>{
  const link=node.querySelector("a[href]");
  if(!link)return;
  const attribution=sourceRow.querySelector(".wb-feed-attribution");
  node.classList.add("wb-feed-source-link");
  link.classList.remove("wb-feed-source-icon");
  link.classList.add("external-link");
  link.setAttribute("aria-label",attribution?.textContent?attribution.textContent+"，查看原文":"查看原文");
  link.setAttribute("title","查看原文");
  // 与探索区「参考资料」一样使用 Obsidian 原生外链标记，不额外绘制 SVG 或按钮。
  link.replaceChildren(attribution||node.ownerDocument.createTextNode("\u00a0"));
  node.replaceChildren(link);
};
const feedReducedMotion=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
// 收起时用四行纯文本预览，原始 Markdown 及其中的链接在展开后按原样显示。
const readingFolds=new Map();
const readingLineCap=node=>{
  const style=getComputedStyle(node);
  const fontSize=parseFloat(style.fontSize)||14;
  const lineHeight=style.lineHeight==="normal"?fontSize*1.6:parseFloat(style.lineHeight);
  return (Number.isFinite(lineHeight)&&lineHeight>0?lineHeight:fontSize*1.6)*4;
};
const readingOverflow=preview=>{
  if(!preview.clientWidth)return false;
  const root=preview.closest(".workbench")||preview.ownerDocument.body;
  let host=root.querySelector(":scope > .wb-reading-probe-host");
  if(!host){
    host=preview.ownerDocument.createElement("div");
    host.className="wb-reading-probe-host";
    host.setAttribute("aria-hidden","true");
    root.appendChild(host);
  }
  const style=getComputedStyle(preview);
  const probe=host.firstElementChild||host.appendChild(preview.ownerDocument.createElement("div"));
  probe.className="wb-reading-probe";
  probe.style.width=preview.clientWidth+"px";
  probe.style.fontSize=style.fontSize;
  probe.style.fontFamily=style.fontFamily;
  probe.style.fontWeight=style.fontWeight;
  probe.style.fontStyle=style.fontStyle;
  probe.style.lineHeight=style.lineHeight;
  probe.style.letterSpacing=style.letterSpacing;
  probe.style.whiteSpace="pre-line";
  probe.style.overflowWrap=style.overflowWrap;
  probe.style.wordBreak=style.wordBreak;
  if(probe.textContent!==preview.textContent)probe.textContent=preview.textContent;
  return probe.scrollHeight-readingLineCap(probe)>1;
};
const syncReadingFold=preview=>{
  const controls=preview.parentElement,body=controls.parentElement;
  const button=controls.querySelector(":scope > .wb-reading-toggle")||
    body.querySelector(":scope > .wb-seed-sources > .wb-reading-toggle")||
    body.parentElement?.querySelector(":scope > .wb-feed-source > .wb-reading-toggle");
  if(!button||!preview.clientWidth)return;
  // 用脱离文档流的探针判断是否超过四行，避免可见预览在绝对定位与文档流之间
  // 切换时 scrollHeight/clientHeight 结论相反，折叠类来回开关并带动页面高度。
  const long=readingOverflow(preview);
  const expanded=long&&button.getAttribute("aria-expanded")==="true";
  body.classList.toggle("wb-reading-collapsed",long&&!expanded);
  button.hidden=!long;
  const label=expanded?"收起":"展开全文";
  if(button.textContent!==label)button.textContent=label;
  button.setAttribute("aria-expanded",String(expanded));
};
const readingResize=typeof ResizeObserver==="function"?new ResizeObserver(records=>{
  for(const {target} of records)if(readingFolds.has(target))syncReadingFold(target);
}):null;
const bindReadingFold=(body,nodes,before=null,footer=null)=>{
  let controls=body.querySelector(":scope > .wb-reading-controls");
  if(!controls){
    controls=body.ownerDocument.createElement("div");
    controls.className="wb-reading-controls";
    controls.createEl("div",{cls:"wb-reading-preview"});
    controls.createEl("button",{cls:"wb-reading-toggle",attr:{type:"button","aria-expanded":"false",hidden:""}});
    body.insertBefore(controls,before);
  }else if(before&&controls.nextElementSibling!==before){
    // 来源栏与阅读框分离后，预览始终在正文框前面。
    body.insertBefore(controls,before);
  }
  const preview=controls.firstElementChild;
  const button=controls.querySelector(":scope > .wb-reading-toggle")||
    footer?.querySelector(":scope > .wb-reading-toggle");
  if(footer&&button.parentElement!==footer)footer.appendChild(button);
  for(const node of nodes)node.classList.add("wb-reading-part");
  const text=nodes.map(node=>node.textContent.trim()).filter(Boolean).join("\n");
  if(preview.textContent!==text)preview.textContent=text;
  button.onclick=event=>{
    event.stopPropagation();
    button.setAttribute("aria-expanded",String(button.getAttribute("aria-expanded")!=="true"));
    syncReadingFold(preview);
  };
  if(!readingFolds.has(preview)){
    readingFolds.set(preview,body);
    readingResize?.observe(preview);
  }
};
const refreshReadingFolds=()=>{
  for(const [card,unbind] of cardReadingBindings){
    if(!card.isConnected||!editorialHost?.contains(card)){unbind();cardReadingBindings.delete(card);}
  }
  for(const [preview,body] of readingFolds){
    if(body.isConnected&&editorialHost?.contains(body))syncReadingFold(preview);
    else{readingResize?.unobserve(preview);readingFolds.delete(preview);}
  }
};
// 探索正文轻触切换：独立按钮和来源链接正常操作；滑动/选字不误触发。
const cardReadingBindings=new Map();
const bindCardReadingClick=card=>{
  if(cardReadingBindings.has(card))return;
  let gesture=null;
  const start=event=>{
    gesture=event.isPrimary?{id:event.pointerId,x:event.clientX,y:event.clientY,moved:false}:null;
  };
  const track=event=>{
    if(gesture&&event.pointerId===gesture.id&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>10)gesture.moved=true;
  };
  const cancel=()=>{if(gesture)gesture.moved=true;};
  const click=event=>{
    const moved=gesture?.moved;
    gesture=null;
    const button=card.querySelector(".wb-reading-toggle");
    if(moved||!button||button.hidden||event.defaultPrevented)return;
    // 桌面双击选字不应让阅读卡在第二次 click 时折叠。
    if(event.detail>1&&!card.ownerDocument.body.classList.contains("is-mobile"))return;
    const target=event.target;
    if(!(target instanceof Element)||!target.closest(".wb-reading-preview,.wb-reading-scroll")||
      target.closest("a,button,summary,input,textarea,select,[role='button'],[contenteditable='true'],.wb-seed-sources"))return;
    if(card.ownerDocument.getSelection?.()?.toString())return;
    // 捕获正文轻触，避免 Obsidian 或残留的冒泡监听把一次点击重复折叠。
    event.stopPropagation();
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
const feedTracks=new WeakSet();
const enhanceFeed=()=>{
  for(const feed of editorialRoot().querySelectorAll('.callout[data-callout="feed"]')){
    const title=feed.querySelector(":scope > .callout-title");
    const titleInner=title?.querySelector(".callout-title-inner");
    const content=feed.querySelector(":scope > .callout-content");
    if(!title||!titleInner||!content)continue;
    if(titleInner.textContent!=="NEWS")titleInner.textContent="NEWS";
    const oldTrack=content.querySelector(":scope > .wb-feed-track");
    const rawHeadings=[...content.children].some(node=>node.tagName==="P"&&node.firstElementChild?.tagName==="STRONG");
    if(oldTrack&&feedTracks.has(oldTrack)&&!rawHeadings)continue;
    // 旧版横轨也必须迁移，以保留原内容及当前浏览位置。
    // 迁移原详情与原文链接（来源已分离时单独保留），不重新生成新闻。
    const oldItems=[...(oldTrack||content).querySelectorAll(":scope > .wb-feed-item")];
    let groups=[],nodes=[],initialIndex=0;
    if(!rawHeadings&&oldItems.length===expectedFeedCount&&oldItems.length>0){
      if(oldTrack){
        const edge=oldTrack.getBoundingClientRect().left+(parseFloat(getComputedStyle(oldTrack).paddingLeft)||0);
        initialIndex=oldItems.reduce((best,item,i)=>Math.abs(item.getBoundingClientRect().left-edge)<Math.abs(oldItems[best].getBoundingClientRect().left-edge)?i:best,0);
      }
      groups=oldItems.map(item=>{
        const body=item.querySelector(".wb-feed-detail-body")||item.querySelector(".wb-feed-detail-inner");
        const sourceRow=item.querySelector(".wb-feed-source");
        const sourceLinks=sourceRow&&!body?.contains(sourceRow)?[...sourceRow.querySelectorAll(":scope > p")]:[];
        return {headline:item.querySelector(".wb-feed-headline")?.textContent?.trim()||"",
          category:item.dataset.category||"",attribution:sourceRow?.querySelector(".wb-feed-attribution")?.textContent||"",
          body:[...[...(body?.children||[])].filter(node=>!node.classList.contains("wb-reading-controls")),...sourceLinks]};
      });
    }else{
      for(const legacy of [...content.querySelectorAll(":scope > .wb-feed-native")]){
        const summary=legacy.querySelector(":scope > summary"),heading=summary?.querySelector(":scope > p");
        if(heading)content.insertBefore(heading,legacy);
        for(const node of [...legacy.children])if(node!==summary)content.insertBefore(node,legacy);
        legacy.remove();
      }
      nodes=[...content.children];
      for(const el of nodes){
        if(el.tagName==="P"&&el.firstElementChild?.tagName==="STRONG"){
          const copy=el.cloneNode(true);
          copy.querySelector("strong")?.remove();
          copy.querySelectorAll("br").forEach(node=>node.remove());
          const heading=(copy.textContent||"").replace(/\s+/g," ").trim();
          const attribution=/^(.*?)\s*[·•]\s*来源[:：]\s*(.+)$/u.exec(heading);
          groups.push({headline:attribution?attribution[1].trim():heading,category:"",attribution:attribution?.[2]||"",body:[]});
        }else if(groups.length&&el.tagName!=="HR")groups[groups.length-1].body.push(el);
      }
    }
    // 只提交完整分组；允许源文件经校验合法少于四条，不提前吞掉异步到达的末条。
    if(!expectedFeedCount||groups.length!==expectedFeedCount||groups.some(group=>!group.headline||
      !group.body.some(node=>node.tagName==="P"&&!feedCategory(node)&&!feedArticleSource(node)&&(node.textContent||"").trim())||
      (!group.attribution&&!group.body.some(node=>feedArticleSource(node)&&node.querySelector("a[href]")))))continue;
    // 在离屏副本构造全部卡片后一次替换；中途异常不得破坏原始 Markdown 渲染。
    groups=groups.map(group=>({...group,body:group.body.map(node=>node.cloneNode(true))}));
    const counter=document.createElement("span");counter.className="wb-feed-counter";
    const current=counter.createEl("span",{cls:"wb-feed-counter-current",text:"1"});
    const total=counter.createEl("span",{cls:"wb-feed-counter-total",text:" / "+groups.length});
    const track=document.createElement("div");track.className="wb-feed-track";
    track.setAttribute("role","region");track.setAttribute("aria-label","新闻横向浏览");track.tabIndex=0;
    const pagination=document.createElement("div");pagination.className="wb-feed-pagination";
    pagination.setAttribute("role","group");pagination.setAttribute("aria-label","新闻分页");
    const items=[],dots=[];
    // CSS 决定静态网格或紧凑横轨；桌面完全不参与轮播状态更新。
    const view=feed.ownerDocument.defaultView||window;
    const isGrid=()=>view.getComputedStyle(track).display==="grid";
    let active=initialIndex,renderedPage=-1,frame=0,lastWidth=0,lastGrid=null;
    const setFeedAttr=(node,name,value)=>{if(value===null){if(node.hasAttribute(name))node.removeAttribute(name);}else if(node.getAttribute(name)!==value)node.setAttribute(name,value);};
    const offset=item=>item.getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft-(parseFloat(getComputedStyle(track).paddingLeft)||0);
    const updatePage=()=>{
      frame=0;
      if(!track.isConnected||!track.clientWidth||isGrid())return;
      let nearest=0,best=Infinity;
      for(let i=0;i<items.length;i++){
        const distance=Math.abs(offset(items[i])-track.scrollLeft);
        if(distance<best){best=distance;nearest=i;}
      }
      active=nearest;
      // 滑动时只在最近新闻发生变化时更新分页，避免每帧写样式触发滚动条重绘。
      if(renderedPage===nearest)return;
      renderedPage=nearest;
      const currentText=String(active+1),totalText=" / "+items.length;
      if(current.textContent!==currentText)current.textContent=currentText;
      if(total.textContent!==totalText)total.textContent=totalText;
      dots.forEach((dot,i)=>{
        const selected=i===active;
        if(dot.hidden)dot.hidden=false;
        if(dot.tabIndex!==0)dot.tabIndex=0;
        setFeedAttr(dot,"aria-hidden",null);
        if(dot.classList.contains("is-active")!==selected)dot.classList.toggle("is-active",selected);
        setFeedAttr(dot,"aria-current",selected?"true":null);
      });
    };
    const go=(index,instant=false)=>{
      if(isGrid())return;
      const item=items[Math.max(0,Math.min(items.length-1,index))];
      if(item){
        const target=Math.max(0,Math.min(track.scrollWidth-track.clientWidth,offset(item)));
        if(instant&&Math.abs(track.scrollLeft-target)<0.5)return;
        track.scrollTo({left:target,behavior:instant||feedReducedMotion()?"auto":"smooth"});
      }
    };
    groups.forEach((group,index)=>{
      const item=track.createEl("section",{cls:"wb-feed-item wb-feed-full"});
      const head=item.createEl("div",{cls:"wb-feed-head"});
      const meta=head.createEl("span",{cls:"wb-feed-card-meta"});
      const left=meta.createEl("span",{cls:"wb-feed-card-meta-left"});
      const category=group.category||group.body.map(feedCategory).find(Boolean)||"";
      item.dataset.category=category;
      if(category){
        left.createEl("span",{cls:"wb-feed-card-category",text:category});
      }
      head.createEl("span",{cls:"wb-feed-headline",text:group.headline});
      const paragraph=group.body.find(node=>node.tagName==="P"&&!feedCategory(node)&&!feedArticleSource(node)&&(node.textContent||"").trim());
      const raw=(paragraph?.textContent||"").replace(/\s+/g," ").trim();
      const {source,summary}=splitFeedAttribution(raw);
      const detail=item.createEl("div",{cls:"wb-feed-detail"});
      const inner=detail.createEl("div",{cls:"wb-feed-detail-inner"});
      const body=inner.createEl("div",{cls:"wb-feed-detail-body"});
      const sourceRow=inner.createEl("div",{cls:"wb-feed-source"});
      // 仅在纯文本段落中移出明确归属；复杂 Markdown 原样保留，避免破坏链接或强调。
      if(group.attribution){
        sourceRow.createEl("span",{cls:"wb-feed-attribution",text:group.attribution});
      }else if(source&&paragraph&&paragraph.childNodes.length===1&&paragraph.firstChild.nodeType===3){
        paragraph.textContent=summary;
        sourceRow.createEl("span",{cls:"wb-feed-attribution",text:source});
      }
      for(const node of group.body){
        if(feedCategory(node)){node.remove();continue;}
        if(feedArticleSource(node)&&node.querySelector("a[href]")){
          renderFeedArticleSource(node,sourceRow);sourceRow.appendChild(node);
        }else body.appendChild(node);
      }
      // NEWS 默认完整阅读；正文独立滚动，来源固定在框外。
      body.setAttribute("role","region");
      body.setAttribute("aria-label","第 "+(index+1)+" 条新闻正文");
      body.tabIndex=0;
      items.push(item);
      const dot=pagination.createEl("button",{cls:"wb-feed-page-dot"+(index===0?" is-active":""),attr:{type:"button","aria-label":"第 "+(index+1)+" 条新闻"}});
      if(index===0)dot.setAttribute("aria-current","true");
      dot.addEventListener("click",()=>go(index));dots.push(dot);
    });
    // 紧凑布局末尾补足可滚动空间；宽屏四卡无需占位。
    track.createEl("span",{cls:"wb-feed-end-spacer",attr:{"aria-hidden":"true"}});
    content.replaceChildren(track,pagination);
    title.querySelector(":scope > .wb-feed-counter")?.remove();
    title.appendChild(counter);
    feed.classList.remove("wb-feed-native-mode","wb-feed-two-up");
    feed.classList.add("wb-feed-frontpage-mode","wb-feed-carousel-mode");
    feedTracks.add(track);
    const syncLayout=()=>{
      if(!track.isConnected)return;
      const width=track.clientWidth,grid=isGrid();
      if(!width||(width===lastWidth&&grid===lastGrid))return;
      lastWidth=width;lastGrid=grid;
      track.tabIndex=grid?-1:0;
      pagination.hidden=grid;
      if(grid)return;
      go(active,true);
      updatePage();
    };
    track.addEventListener("scroll",()=>{if(!isGrid()&&!frame)frame=requestAnimationFrame(updatePage);},{passive:true});
    track.addEventListener("keydown",event=>{
      if(isGrid()||event.target!==track)return;
      if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();go(active+(event.key==="ArrowRight"?1:-1));}
      else if(event.key==="Home"||event.key==="End"){event.preventDefault();go(event.key==="Home"?0:items.length-1);}
    });
    // 监听器仅绑定本卡轨道/节点，无全局滚动监听；节点移除后不继续工作。
    if(typeof ResizeObserver==="function"){
      const resize=new ResizeObserver(()=>{
        if(!track.isConnected){resize.disconnect();return;}
        syncLayout();
      });
      resize.observe(track);
      dv.component?.register?.(()=>{resize.disconnect();if(frame)cancelAnimationFrame(frame);});
    }else{
      window.addEventListener("resize",syncLayout);
      dv.component?.register?.(()=>window.removeEventListener("resize",syncLayout));
    }
    syncLayout();
    // 初次渲染或 CSS 同步稍晚时，在下一帧重新读取实际布局；无需轮询。
    const initialFrame=view.requestAnimationFrame(syncLayout);
    dv.component?.register?.(()=>view.cancelAnimationFrame(initialFrame));
  }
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
const enhanceDraw=(card,title,content)=>{
  const ol=content.querySelector(":scope > ol"),question=ol?.firstElementChild||content.querySelector(":scope > h4");
  const oldStub=content.querySelector(":scope > .wb-ticket-stub");
  const binding=oldStub&&drawBindings.get(oldStub);
  if(binding?.title===title&&binding?.content===content){
    const late=findRenderedDrawAnswer(content);
    if(late)binding.attachAnswer(late);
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
  if(ol)Array.from(ol.children).slice(1).forEach(x=>{x.hidden=true;});
  card.classList.add("wb-explore-entry","wb-explore-draw","wb-ticket");
  title.removeAttribute("role");title.removeAttribute("tabindex");title.removeAttribute("aria-expanded");
  // 即使正文尚未渲染完成，也生成可见、可点击的副券。
  const stub=content.createEl("div",{cls:"wb-ticket-stub"});
  const button=stub.createEl("button",{cls:"wb-ticket-toggle",text:"翻看参考答案",attr:{type:"button","aria-expanded":"false"}});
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
    body.textContent="正在读取参考答案…";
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
      }else body.textContent="当前抽卡没有可读取的参考答案，请稍后再试或查看原笔记。";
    }catch(error){
      if(stub.isConnected&&!actual)body.textContent="参考答案读取失败，请收起后重试。";
      console.warn("Home draw answer fallback failed",error);
    }finally{loading=false;}
  };
  const setOpen=open=>{
    card.classList.toggle("wb-draw-answer-open",open);
    button.textContent=open?"收起参考答案":"翻看参考答案";
    button.setAttribute("aria-expanded",String(open));
    panel.setAttribute("aria-hidden",String(!open));
    inner.toggleAttribute("inert",!open);
    if(open)void ensureAnswer();
  };
  // 原生阅读/编辑手势与票根交互隔离。只在副券内拦截，不阻止滚动、选字或真实链接。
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
    if(isNativeControl(event)||event.target.closest?.(".wb-ticket-toggle"))return;
    if(hasSelection()){event.stopPropagation();return;}
    handleToggle(event);
  };
  drawBindings.set(stub,{title,content,attachAnswer});
  setOpen(wasOpen);
};
// 今日探索仍沿用自身原生 details；按真实 DOM 重新同步，避免迟到的正文漏掉。
const enhanceExplore=()=>{
  for(const kind of ["draw","seed","read"]){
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
      // 允许重复增强：原始段落已经进入独立滚动框时继续复用。
      if(!heading||!content.querySelector(":scope > p,:scope > .wb-reading-scroll > p"))continue;
      if((kind==="seed"||kind==="read")&&!content.querySelector(":scope > .wb-seed-sources")){
        // 即使没有来源链接也保留底部操作栏，避免按钮滞留在正文预览上方。
        const sources=content.createEl("div",{cls:"wb-seed-sources"+(kind==="read"?" wb-read-sources":"")});
        const links=[...content.querySelectorAll("a[href]")].slice(0,2);
        if(links.length){
          sources.createEl("span",{text:"来源 · "});
          links.forEach((a,i)=>{
            if(i)sources.appendChild(document.createTextNode(" · "));
            // 来源快捷入口只保留短标签；原文中长链接或误解析的文字不应撑开收起态。
            const link=a.cloneNode(true),original=(a.textContent||"").trim();
            link.textContent=i===0?(original.length<=12?original:"原笔记"):
              (original.length<=18?original:"参考资料");
            sources.appendChild(link);
          });
        }
      }
      // 标题维持静态，正文使用独立按钮，来源快捷链接在收起时仍可用。
      title.querySelector(".wb-explore-native")?.remove();
      if(title.getAttribute("role")==="button")title.removeAttribute("role");
      title.removeAttribute("tabindex");
      title.removeAttribute("aria-expanded");
      for(const node of content.children)if(!node.classList.contains("wb-reading-controls"))node.hidden=false;
      const sources=content.querySelector(":scope > .wb-seed-sources");
      if(sources&&sources.childNodes.length&&!sources.querySelector(":scope > .wb-reading-source-meta")){
        // 来源与展开按钮共用底栏，单行不足时仅截短来源，不挤走操作。
        const meta=sources.createEl("span",{cls:"wb-reading-source-meta"});
        for(const node of [...sources.childNodes]){
          if(node!==meta&&!(node.nodeType===1&&node.classList.contains("wb-reading-toggle")))meta.appendChild(node);
        }
        sources.prepend(meta);
      }
      // 仅正文内滚：分类标题、四行预览和底部来源／收起操作不滚动。
      let readingScroll=content.querySelector(":scope > .wb-reading-scroll");
      if(!readingScroll){
        readingScroll=content.createEl("div",{cls:"wb-reading-scroll"});
        content.insertBefore(readingScroll,sources||content.querySelector(":scope > .wb-reading-controls"));
      }
      for(const node of [...content.children]){
        if(node!==heading&&node!==sources&&node!==readingScroll&&!node.classList.contains("wb-reading-controls"))readingScroll.appendChild(node);
      }
      bindReadingFold(content,[...readingScroll.children],readingScroll,sources);
      card.classList.add("wb-explore-entry","wb-explore-"+kind,"wb-icons-ready","wb-explore-expanded","wb-reading-full");
      bindCardReadingClick(card);
      }catch(e){console.warn("Home "+kind+" native details enhancement failed",e);}
    }
  }
};
// 手机可能在首次成功后因切换视图/滚动而重新创建 Callout。只观察当前 Home 视图内
// 有关四个模块的结构变化，合并到下一帧；处理自身 DOM 变更时暂停观察，避免自激循环。
let editorialDisposed=false,editorialHost=null,editorialObserver=null,editorialFrame=0;
// 单卡聚焦：保留四个真实渲染节点及其事件，不搬动 Markdown 或重建内容。
const focusOptions=[["reunion","🎲 重逢","随机重逢"],["draw","🎴 抽卡","今日抽卡"],["seed","🌱 延伸","今日延伸"],["read","📖 一读","今日一读"]];
const focusKey="jade-home-explore-active";
let focusActive="reunion";
try{
  const saved=window.localStorage.getItem(focusKey);
  if(focusOptions.some(([key])=>key===saved))focusActive=saved;
}catch(_){}
let spreadSizer=null,spreadObserver=null,spreadWide=null,spreadViewportWide=null,spreadMarks=[],focusPanels=[],focusCards=[],focusSwitch=null,focusMotion=null;
const clearSpread=()=>{
  focusMotion?.cancel();focusMotion=null;
  for(const {node} of focusPanels)node.classList.remove("wb-focus-off");
  focusPanels=[];
  for(const {node} of focusCards)node.classList.remove("wb-explore-focus-card","wb-focus-off");
  focusCards=[];
  focusSwitch?.remove();focusSwitch=null;
  for(const [node,cls] of spreadMarks)node.classList.remove(cls);
  spreadMarks=[];
};
const detachSpread=()=>{
  clearSpread();
  spreadObserver?.disconnect();spreadObserver=null;
  spreadSizer=null;spreadWide=null;spreadViewportWide=null;
};
const spreadIsWide=sizer=>{
  if(!sizer||editorialMobile())return false;
  const style=sizer.ownerDocument.defaultView.getComputedStyle(sizer);
  return sizer.clientWidth-(parseFloat(style.paddingLeft)||0)-(parseFloat(style.paddingRight)||0)>=768;
};
// 目录只在宽屏创建标题行，直接读取真实节点（包括隐藏卡片），不读取摘要或复制内容。
const syncFocusDirectory=()=>{
  if(!spreadWide||!focusSwitch?.isConnected)return;
  for(const {key,node} of focusPanels){
    const btn=focusSwitch.querySelector('button[data-focus-key="'+key+'"]');
    const line=btn?.querySelector(".wb-focus-directory-title");
    if(!line)continue;
    const heading=key==="reunion"?node.querySelector(".wb-reunion-note:not(.wb-reunion-outgoing) .wb-reunion-note-title"):
      key==="draw"?(node.querySelector('.callout[data-callout="draw"] > .callout-content > ol > li:first-child')||node.querySelector('.callout[data-callout="draw"] > .callout-content > h4')):
      node.querySelector('.callout[data-callout="'+key+'"] > .callout-content > h4');
    const value=(heading?.textContent||"").replace(/\s+/g," ").trim();
    if(line.textContent!==value)line.textContent=value;
    if(line.getAttribute("title")!==value)line.setAttribute("title",value);
  }
};
const activateExplore=(key,animate=false)=>{
  if(!focusPanels.some(item=>item.key===key))return;
  const changed=focusActive!==key;
  focusActive=key;
  try{window.localStorage.setItem(focusKey,key);}catch(_){}
  focusMotion?.cancel();focusMotion=null;
  for(const {key:id,node} of focusPanels)node.classList.toggle("wb-focus-off",id!==key);
  // 单卡显隐直接作用于原始 Callout；不依赖 Obsidian 的动态包装结构。
  for(const {key:id,node} of focusCards){
    node.classList.add("wb-explore-focus-card");
    node.classList.toggle("wb-focus-off",id!==key);
  }
  for(const btn of focusSwitch?.querySelectorAll("button[data-focus-key]")||[]){
    const selected=btn.dataset.focusKey===key;
    btn.setAttribute("aria-pressed",String(selected));
  }
  const panel=focusPanels.find(item=>item.key===key)?.node;
  if(changed&&animate&&panel?.animate&&!panel.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){
    try{
      const animation=panel.animate([{opacity:0.55},{opacity:1}],{duration:180,easing:"ease-out"});
      focusMotion=animation;
      animation.finished.then(()=>{if(focusMotion===animation)focusMotion=null;},()=>{});
    }catch(_){}
  }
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
  const reunion=dv.container.querySelector(":scope > .wb-reunion-section");
  const heading=dv.container.querySelector(":scope > .wb-explore-only-heading");
  if(!reunion||!heading)return;
  const chain=[];
  for(let node=dv.container;node&&node!==sizer;node=node.parentElement)chain.push(node);
  const top=chain[chain.length-1];
  if(!top||top.parentElement!==sizer)return;
  const rows=["draw","seed","read"].map(kind=>{
    const cards=[...sizer.querySelectorAll('.callout[data-callout="'+kind+'"]')];
    if(cards.length!==1)return null;
    let wrapper=cards[0];
    while(wrapper&&wrapper.parentElement!==sizer)wrapper=wrapper.parentElement;
    return {kind,wrapper,card:cards[0]};
  });
  if(rows.some(row=>!row))return;
  // Callout 可能共用顶层包装，甚至与重逢同属一个包装；这时直接切换真实卡片。
  const distinctWrappers=rows.every(row=>row.wrapper&&row.wrapper!==top)&&
    new Set(rows.map(row=>row.wrapper)).size===3;
  spreadWide=preferWide&&distinctWrappers;
  const focusRows=rows.map(({kind,wrapper,card})=>({kind,wrapper:distinctWrappers?wrapper:card}));
  const next=[[sizer,"wb-magazine-spread"],[sizer,spreadWide?"wb-spread-wide":"wb-spread-compact"],...chain.map(node=>[node,"wb-spread-pass"]),[heading,"wb-spread-heading"],[reunion,"wb-spread-reunion"],...focusRows.flatMap(({kind,wrapper})=>[[wrapper,"wb-spread-row"],[wrapper,"wb-spread-"+kind]])];
  if(focusSwitch?.isConnected&&next.length===spreadMarks.length&&next.every(([node,cls],i)=>node===spreadMarks[i][0]&&cls===spreadMarks[i][1]&&node.classList.contains(cls))){
    activateExplore(focusActive);
    syncFocusDirectory();
    return;
  }
  const hadFocus=focusSwitch?.contains(sizer.ownerDocument.activeElement);
  clearSpread();
  spreadMarks=next;
  for(const [node,cls] of spreadMarks)node.classList.add(cls);
  focusPanels=[{key:"reunion",node:reunion},...focusRows.map(({kind,wrapper})=>({key:kind,node:wrapper}))];
  focusCards=rows.map(({kind,card})=>({key:kind,node:card}));
  focusSwitch=dv.container.createEl("nav",{cls:"wb-focus-switcher",attr:{"aria-label":"今日探索切换"}});
  // 紧凑文档流直接使用正确 DOM 顺序，不依赖宿主包装节点的 flex/order。
  dv.container.insertBefore(focusSwitch,reunion);
  for(const [key,label,fullLabel] of focusOptions){
    const btn=focusSwitch.createEl("button",{cls:"wb-focus-switch",text:spreadWide?"":label,attr:{type:"button","data-focus-key":key,"aria-label":fullLabel,"aria-pressed":"false",title:fullLabel}});
    if(spreadWide){
      btn.createEl("span",{cls:"wb-focus-directory-label",text:label.split(" ")[0]+" "+fullLabel});
      btn.createEl("span",{cls:"wb-focus-directory-title"});
    }
    btn.onclick=event=>{event.preventDefault();event.stopPropagation();activateExplore(key,true);};
  }
  activateExplore(focusActive);
  syncFocusDirectory();
  if(hadFocus)focusSwitch.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:true});
};
const editorialOwner=Symbol.for("jade.home.editorial.controller");
const isEditorialMutation=record=>{
  const target=record.target.nodeType===1?record.target:record.target.parentElement;
  // 分页数字、折叠控件和生成的内容的正常交互不触发重新初始化。
  if(target?.closest(".wb-reading-controls,.wb-feed-track,.wb-feed-pagination,.wb-feed-counter,.wb-explore-native,.wb-draw-answer-toggle,.wb-ticket-stub,.wb-seed-sources,.wb-draw-answer-panel"))return false;
  if(spreadWide&&target?.closest(".wb-reunion-note:not(.wb-reunion-outgoing)"))return true;
  if(target?.closest(editorialSelector))return true;
  return [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1&&
    (node.matches(editorialSelector+",.wb-explore")||node.querySelector(editorialSelector+",.wb-explore")));
};
const handleExploreTitleClick=event=>{
  const card=event.target?.closest?.(editorialSelector);
  if(!card||!editorialHost?.contains(card))return;
  const kind=card.getAttribute("data-callout");
  if(kind==="feed"){
    if(!card.querySelector(".wb-feed-track"))mountEditorialOnce();
    return;
  }
  // 延伸、一读只阅读；抽卡副券继续独立处理开合。
  if(kind==="draw"&&!card.querySelector(".wb-ticket-stub"))mountEditorialOnce();
};
const queueEditorial=()=>{
  if(editorialDisposed||editorialFrame)return;
  editorialFrame=window.requestAnimationFrame(()=>{editorialFrame=0;mountEditorialOnce();});
};
const detachEditorialHost=()=>{
  detachSpread();
  for(const unbind of cardReadingBindings.values())unbind();
  cardReadingBindings.clear();
  readingResize?.disconnect();readingFolds.clear();
  editorialHost?.querySelector(":scope > .wb-reading-probe-host")?.remove();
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
    try{enhanceFeed();}catch(e){console.warn("Home feed 初始化失败",e);}
    try{enhanceExplore();}catch(e){console.warn("Home explore 初始化失败",e);}
    try{syncSpreadLayout();}catch(e){clearSpread();console.warn("Home magazine layout failed",e);}
    refreshReadingFolds();
    try{ensureInitialReunion();}catch(e){console.warn("Home reunion initialization failed",e);}
  }finally{
    if(!editorialDisposed&&editorialHost?.isConnected)editorialObserver?.observe(editorialHost,{childList:true,subtree:true,characterData:true});
  }
};
// 仅用于宿主尚未挂载时的有限启动兜底；挂载后由事件驱动，不做轮询。
const editorialTimers=[450,1200,4000].map(delay=>window.setTimeout(mountEditorialOnce,delay));
dv.component?.register?.(disposeEditorial);
// 从当前源文件识别合法的少于四条新闻，不依赖 RSS、网络或任何统计卡。
let sourceReadSerial=0;
const refreshFeedShape=async()=>{
  const serial=++sourceReadSerial;
  const file=app.vault.getAbstractFileByPath(dv.current().file.path);
  if(!file)return;
  const raw=await app.vault.cachedRead(file);
  if(editorialDisposed||serial!==sourceReadSerial)return;
  const count=feedSourceShape(raw);
  if(count>=0&&count<=4&&count!==expectedFeedCount){
    expectedFeedCount=count;
    queueEditorial();
  }
};
void refreshFeedShape().catch(e=>console.warn("Home news source shape unavailable",e));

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
  const refresh=head.createEl("button",{cls:"wb-reunion-note-refresh",text:"↻",attr:{type:"button","aria-label":"换一篇随机重逢",title:"换一篇"}});
  refresh.onclick=event=>{
    event.preventDefault();event.stopPropagation();
    if(reunionBusy)return;
    const focus=container.ownerDocument.activeElement===refresh||event.detail===0?"refresh":null;
    void changeReunion(-1,0,focus);
  };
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
    stamp.createEl("span",{text:" 天前 · 重逢"});
  } else {
    stamp.createEl("span",{text:days===0?"今天 · 重逢":"重逢"});
  }
  stamp.createEl("span",{cls:"wb-reunion-open-arrow",text:"↗",attr:{"aria-hidden":"true"}});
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
      reunionEl.querySelector(focusTarget==="refresh"?".wb-reunion-note-refresh":".wb-reunion-note-main")?.focus({preventScroll:true});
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
// 双端共用今日探索眉题；默认重逢，syncSpreadLayout 负责单卡聚焦。
dv.container.createEl("div", { cls: "wb-explore-heading wb-explore-only-heading", text: "TODAY'S EXPLORATION" });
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
    if(reunionEl.querySelector(".wb-reunion-note-main"))reunionEl.dataset.reunionState="ready";
    else if(reunionEl.dataset.reunionState!=="empty")showReunionStatus("随机重逢暂未加载","error");
  }).catch(error=>{
    if(!reunionDisposed){
      reunionCurrent=null;
      showReunionStatus("随机重逢暂未加载，请重试","error");
    }
    console.warn("Home reunion load failed",error);
  }).finally(()=>{
    initialReunionLoading=false;
    initialReunionReady=true;
    reunionEl.removeAttribute("aria-busy");
    if(!reunionDisposed&&!editorialDisposed)syncFocusDirectory();
  });
};
ensureInitialReunion();
mountEditorialOnce();
queueEditorial();
// 阅读的索引刷新保留 NEWS 分页、探索选择和重逢卡；真实内容变化才更新。
{
  const component=dv.component,container=dv.container;
  if(component?.container===container&&typeof component.script==="string"&&typeof component.render==="function"){
    const original=component.render,script=component.script,own=Object.getOwnPropertyDescriptor(component,"render");
    let checking=false;
    const refresh=async function(...args){
      if(!component.settings?.enableDataviewJs||component.script!==script||reunionDisposed||editorialDisposed||
        reunionSection.parentNode!==container||!container.closest(".markdown-preview-view.workbench")){restore();return original.apply(this,args);}
      void refreshFeedShape().catch(e=>console.warn("Home news source shape unavailable",e));
      queueEditorial();
      if(checking||reunionBusy||reunionDrag||initialReunionLoading)return;
      if(!initialReunionReady){ensureInitialReunion();return;}
      checking=true;
      try{
        await renderReunion(reunionEl,false,-1,0,true);
        if(!reunionDisposed)syncFocusDirectory();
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
```

> [!draw] 🎴 今日抽卡
> #### 想要的感觉，为什么不能都拿「做了就会来」来等？
> [[Notes/个人/动机与改变/想要的感觉分三类-会自动来的要记账的和不能直接追的|想要的感觉分三类]]
> 1. 笔记把“想要的感觉”分成哪三类，它们和行动的关系有什么不同？
> 2. 为什么“做到了却没有感觉”在第二类里说得通？中间隔着什么？
> 3. 碰到贵气、松弛这类第三类感觉，笔记建议先问哪一句？
>
> 参考答案：第一类是和行动贴得很近的内在质地，如被听见、有能力，但不保证立刻出现；第二类是对结果的解读，如“我有价值”，做成了也可能被说成运气；第三类是注意力落在别处时的副产品，越直接盯着追，越容易被监控赶跑。

> [!seed] 🌱 今日延伸
> #### 离太阳越远，为什么反而更热？
> [事实，已联网核查] 按日常经验，离热源越远应该越凉。但太阳不是这样。日冕是太阳大气的最外层，通常比明亮的表面暗得多，日全食时才能被肉眼看见。NASA介绍，日冕温度可高达约200万华氏度（约110万摄氏度），而大约1000英里（约1600公里）之下的太阳表面约1万华氏度（约5500摄氏度）；按该文给出的数字，日冕大约是表面的近200倍热。这个与常理相反的现象，天文学称为「日冕加热问题」，至今仍没有被单独证实的最终答案。日冕密度大约只有太阳表面的千万分之一，所以虽然极热，看起来却很暗。日冕里的气体已被加热到等离子体状态（气体中的原子失去部分电子，变成可导电的离子和电子流），并向外延伸，形成吹遍太阳系的太阳风。
>
> [推论] 目前较常讨论的两种解释，都和太阳外层像开锅一样的沸腾运动及其磁场有关：一种认为，磁场会把一种叫阿尔芬波（Alfvén waves，沿磁力线传播的磁流体波动）送进日冕，推动带电粒子并加热大气；另一种认为，磁场扭到一定程度会像绷断的橡皮筋那样猛然重接，爆出许多被称为纳耀斑（nanoflares）的小型爆炸。NASA写道，这两种机制不一定互相排斥，也可能一起起作用。关键仍未解决：这些过程是持续发生，还是一阵一阵地释放能量。
>
> 参考研究：[NASA：帕克太阳探测器与日冕为何极热](https://www.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-and-the-curious-case-of-the-hot-corona/)；[NASA Space Place：什么是日冕](https://spaceplace.nasa.gov/sun-corona/en/)

> [!read] 📖 今日一读 · 旧信
> #### 那次旅行里，真正被她留下来的是安静的那一处
> 2026-10-04 的日记里，她先被一处「十多年前金碧辉煌」、还摆着假模特的汤泉震到说不出话，晚上又被超复古澡堂吓了出来。写到李叔同故居时，语气完全换了：那是她「最喜欢的一个地方，安静，建筑内雅致」，她写「很喜欢弘一法师以及他的字体」，并说「这个人也是我最为尊敬的一类」。同一天里还有很好吃的、不加火腿肠的煎饼果子。这些句子是本人当天写下的原话，不是事后总结。
>
> > [!note] 📮 2026-10-04 的日记
> > 很喜欢弘一法师 以及他的字体 真是一个值得仰慕和钦佩的大艺术家
> > 李叔同故居是我最喜欢的一个地方，安静，建筑内雅致，这个人也是我最为尊敬的一类。
>
> 第二天她还写了玄武湖「打造得好烂」，没有感受到她期待的大气；而夫子庙的赤豆元宵、正宗的鸭血粉丝汤，却被她记得清楚。开心的落点很具体：一个安静的故居、一种本地人吃法的小吃、一路上边走边讨论灯光和历史。
>
> [推论] 从这些原句里，已经能看见她会被什么留住、会被什么推开。日记本身只记下了当天的喜欢和讨厌，不必把一天的感受，写成已经定型的旅行哲学。
>
> **落点：** 先看她实际被什么留住：安静、有内容、能慢慢待。金碧辉煌和人气项目如果让她说不出话或想逃，那就不是她的高光。下次要选的时候，与其追更热闹的名单，不如先问：这里能不能让人安静地待一会儿。
