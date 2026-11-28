// Home 阅读模式统一防双击误入编辑；窗口级捕获、精确限定 Home 阅读 DOM，引用计数清理。
(() => {
  const view=input?.container?.ownerDocument?.defaultView,component=input?.component;
  if(!view||!component?.register||!["Home.md","Demo/Home.md"].includes(input?.path))return;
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
    // 连续短触仍转给同一探索卡的按钮，链接、控件和选字不参与。
    const readingButtonFor=event=>{
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      if(!target?.closest(".wb-reading-excerpt,.wb-reading-body")||
        target.closest("a,button,summary,input,textarea,select,[role=button],[contenteditable]")||
        view.getSelection?.()?.toString())return null;
      const button=target.closest(".callout.wb-reading-ready")?.querySelector(".wb-reading-button");
      return button?.isConnected&&!button.hidden?button:null;
    };
    let touch=null,last=null,secondTap=null;
    const stop=event=>{event.stopImmediatePropagation();if(event.cancelable)event.preventDefault();};
    const click=event=>{
      const root=rootFor(event,true);
      if(!root)return;
      const pending=secondTap;
      secondTap=null;
      if(pending&&pending.root===root&&view.performance.now()-pending.at<700){
        const button=readingButtonFor(event);
        stop(event);
        if(button&&button===pending.button)button.click();
      }else if(event.detail>1&&view.document.body.classList.contains("is-mobile")){
        const button=readingButtonFor(event);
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
      // click 捕获阶段仅转发同一探索卡的第二次短触。
      if(prior&&prior.root===root&&now-prior.at<=550&&Math.hypot(p.clientX-prior.x,p.clientY-prior.y)<=30){
        last=null;
        secondTap={root,at:now,button:readingButtonFor(event)};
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
