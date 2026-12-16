// Memory · 这周在做什么 | Scriptable iOS 主屏幕小组件
// 参数可填 Obsidian 的实际 vault 名，默认 Memory。只读公开仓库，不需要 token。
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
function list(text,section){
  const lines=text.split(/\r?\n/),start=lines.findIndex(s=>s.trim()==="## "+section);
  if(start<0)return [];
  let end=start+1;while(end<lines.length&&!/^##\s/.test(lines[end]))end++;
  return lines.slice(start+1,end).filter(s=>/^\s*-\s+/.test(s)).map(s=>s.replace(/^\s*-\s+/,"").split("|").map(x=>x.trim()));
}
function itemsFor(weekText,nowDate){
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
  return {monday,sunday,weekItems};
}

const SOURCE="https://raw.githubusercontent.com/jadecoltrane/Memory/main/"+["Profile","规划","每周计划.md"].map(encodeURIComponent).join("/");
const fm=FileManager.local();
const cache=fm.joinPath(fm.documentsDirectory(),"memory-week-widget-cache.md");
const now=new Date();
const nowDate=new Date(now.getTime()+8*3600000).toISOString().slice(0,10);
let weekText="",stale=false,failed=false;
try{
  const req=new Request(SOURCE);
  req.timeoutInterval=10;
  const value=await req.loadString();
  if(req.response?.statusCode!==200||!/^## 周重点\s*$/m.test(value)||!/^## 确定日期\s*$/m.test(value))throw Error("Invalid weekly plan");
  weekText=value;
  try{fm.writeString(cache,value);}catch(e){console.warn(String(e));}
}catch(e){
  stale=true;
  try{if(fm.fileExists(cache))weekText=fm.readString(cache);else failed=true;}catch(_){failed=true;}
}
const {monday,sunday,weekItems}=itemsFor(weekText,nowDate);
const family=config.widgetFamily||"medium";
const small=family==="small";
const limit=small?3:family==="large"||family==="extraLarge"?6:4;
const color=(a,b)=>Color.dynamic(new Color(a),new Color(b));
const ink=color("#29282b","#eeedf0"), muted=color("#68676f","#a6a5ad"), accent=color("#d69198","#dca2ab");
const widget=new ListWidget();
widget.backgroundColor=color("#faf9f7","#202124");
widget.setPadding(small?12:14,small?12:16,small?12:14,small?12:16);
widget.spacing=0;
const vault=(args.widgetParameter||"Memory").trim()||"Memory";
widget.url="obsidian://open?vault="+encodeURIComponent(vault)+"&file="+encodeURIComponent("Profile/规划/每周计划.md");
widget.refreshAfterDate=new Date(now.getTime()+30*60000);
function line(host,value,size,foreground,bold=false){
  const t=host.addText(value);
  t.font=bold?Font.semiboldSystemFont(size):Font.systemFont(size);
  t.textColor=foreground;t.lineLimit=1;t.minimumScaleFactor=0.85;
  return t;
}
const head=widget.addStack();head.centerAlignContent();head.spacing=7;
const mark=head.addStack();mark.size=new Size(3,32);mark.cornerRadius=1.5;mark.backgroundColor=accent;
const labels=head.addStack();labels.layoutVertically();labels.spacing=2;
line(labels,monday.slice(5)+" – "+sunday.slice(5),10,muted);
line(labels,"这周在做什么",small?15:17,ink,true);
widget.addSpacer(7);
if(failed){line(widget,"暂时无法读取计划",12,muted);}
else if(!weekItems.length){line(widget,stale?"缓存中无本周计划":"这周留白",12,muted);}
else{
  for(const item of weekItems.slice(0,limit)){
    const r=widget.addStack();r.centerAlignContent();r.spacing=5;
    const tag=r.addStack();tag.size=new Size(small?32:38,0);
    line(tag,item.date||"·",10,muted);
    line(r,item.body,small?11:13,ink);
    r.addSpacer();
    widget.addSpacer(small?4:3);
  }
}
widget.addSpacer();
const remaining=Math.max(0,weekItems.length-limit);
line(widget,(stale?"离线缓存 · ":"")+(remaining?"另有 "+remaining+" 项 ›":"每周计划 ›"),10,muted);
if(config.runsInWidget)Script.setWidget(widget);else await widget.presentMedium();
Script.complete();
