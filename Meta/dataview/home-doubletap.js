// Home 阅读模式统一防双击误入编辑；窗口级捕获、精确限定 Home 阅读 DOM，引用计数清理。
(() => {
  const view=input?.container?.ownerDocument?.defaultView,component=input?.component;
  if(!view||!component?.register||!["Home.md","Demo/Home.md"].includes(input?.path))return;
  const key=Symbol.for("jade.home.reading.doubletap.guard.v3");
  const registered=component[key]??(component[key]=new Set());
  if(registered.has(view))return;
  let guard=view[key];
  if(!guard){
    const targetFor=event=>event.target?.nodeType===1?event.target:event.target?.parentElement;
    const rootFor=event=>{
      const target=targetFor(event);
      if(!target||target.closest(".wb-art-viewer,input,textarea,select,option,[contenteditable]:not([contenteditable=false]),.cm-editor"))return null;
      return target.closest(".markdown-preview-view.workbench");
    };
    const nativeControl=target=>target?.closest("button,summary,[role=button],[role=tab]");
    const mobile=()=>view.document.body.classList.contains("is-mobile");
    // 第二次短触由同一真实交互入口执行一次；不把普通文本或链接当作编辑操作。
    const actionFor=event=>{
      const target=targetFor(event);
      if(!target||view.getSelection?.()?.toString()||target.closest("a,[contenteditable]"))return null;
      const control=nativeControl(target);
      if(control)return control.isConnected&&!control.disabled&&control.getAttribute("aria-disabled")!=="true"?control:null;
      if(!target.closest(".wb-reading-excerpt,.wb-reading-body"))return null;
      const button=target.closest(".callout.wb-reading-ready")?.querySelector(".wb-reading-button");
      return button?.isConnected&&!button.hidden?button:null;
    };
    let touch=null,last=null,secondTap=null;
    const stop=event=>{event.stopImmediatePropagation();if(event.cancelable)event.preventDefault();};
    const activate=action=>{if(action?.isConnected)action.click();};
    const click=event=>{
      // 我们转发的合成 click 仍交由原按钮处理，不再次被窗口捕获层吞掉。
      if(event.isTrusted===false)return;
      const root=rootFor(event);
      if(!root)return;
      const pending=secondTap;
      secondTap=null;
      if(pending&&pending.root===root&&view.performance.now()-pending.at<700){
        // 某些 WebView 即使取消 touchend 仍生成兼容 click；绝不执行第二遍。
        stop(event);return;
      }
      if(mobile()&&event.detail>1){
        const action=actionFor(event);
        stop(event);activate(action);
      }
    };
    const dblclick=event=>{
      if(!rootFor(event))return;
      // 手机取消浏览器双击默认动作；桌面只隔离宿主监听，保留原生选字。
      if(mobile())stop(event);else event.stopImmediatePropagation();
    };
    const reset=()=>{touch=null;last=null;secondTap=null;};
    const touchStart=event=>{
      secondTap=null;
      const root=rootFor(event);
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
      const root=rootFor(event),now=view.performance.now();
      const p=current&&Array.from(event.changedTouches).find(point=>point.identifier===current.id);
      if(!current||!root||root!==current.root||!p||event.touches.length||current.moved||
        now-current.at>400||Math.hypot(p.clientX-current.x,p.clientY-current.y)>12){
        last=null;return;
      }
      const prior=last;
      last={root,x:p.clientX,y:p.clientY,at:now};
      if(prior&&prior.root===root&&now-prior.at<=550&&Math.hypot(p.clientX-prior.x,p.clientY-prior.y)<=30){
        last=null;
        const action=actionFor(event);
        secondTap={root,at:now};
        // 第二次短触取消默认行为并拦截宿主；真实控件或探索阅读按钮立即激活一次。
        stop(event);activate(action);
      }
    };
    const handlers=[["click",click,false],["dblclick",dblclick,false],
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
