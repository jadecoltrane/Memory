const {host,content,weekMonday,todayDate,onSync,onOpen}=input;
if(!host||!content||!weekMonday||!todayDate){if(host){host.replaceChildren();host.hidden=true;}onSync?.(0,null);return;}
host.replaceChildren();
const lines=String(content).split(/\r?\n/);
let inWeek=false,current=null;
const events=[];
for(const line of lines){
  const section=line.match(/^##\s+(.+?)\s*$/);
  if(section){if(inWeek)break;inWeek=section[1].trim()==="这周";continue;}
  if(!inWeek)continue;
  const heading=line.match(/^###\s+(.+?)\s*$/);
  if(heading){current={title:heading[1].trim(),timeText:"",location:""};events.push(current);continue;}
  if(!current)continue;
  const time=line.match(/^\s*-\s*时间[：:]\s*(.+?)\s*$/);
  if(time){current.timeText=time[1];continue;}
  const location=line.match(/^\s*-\s*地点[：:]\s*(.+?)\s*$/);
  if(location)current.location=location[1].replace(/\[([^\]]+)\]\([^)]+\)/g,"$1");
}
const monday=Date.parse(weekMonday+"T00:00:00Z");
const today=Date.parse(todayDate+"T00:00:00Z");
const weekdayIndex={"一":0,"二":1,"三":2,"四":3,"五":4,"六":5,"日":6,"天":6};
const weekdayNames=["周日","周一","周二","周三","周四","周五","周六"];
const two=n=>String(n).padStart(2,"0");
// 本周从今天起的全部活动，按日期和开始时间排序，不限条数。
const parsed=events.map(event=>{
  const dateMatch=event.timeText.match(/(20\d{2}-\d{2}-\d{2})/);
  const weekdayMatch=event.timeText.match(/周([一二三四五六日天])/);
  const day=dateMatch?Date.parse(dateMatch[1]+"T00:00:00Z"):weekdayMatch?monday+weekdayIndex[weekdayMatch[1]]*86400000:NaN;
  if(!Number.isFinite(day)||day<today||day<monday||day>=monday+7*86400000)return null;
  const clock=event.timeText.match(/(\d{1,2}:\d{2})(?:\s*[–—~～-]\s*(?:约\s*)?(\d{1,2}:\d{2}))?/);
  const start=clock?clock[1]:"",end=clock?.[2]||"";
  return {...event,day,startKey:start?start.padStart(5,"0"):"",time:start?(end?start+"–"+end:start):"时间待定"};
}).filter(Boolean).sort((a,b)=>a.day-b.day||a.startKey.localeCompare(b.startKey));
if(!parsed.length){host.hidden=true;onSync?.(0,null);return;}
const renderList=(target,hidden=false,includeOpenLink=false)=>{
  const list=target.createEl("div",{cls:"wb-week-activities-list",attr:hidden?{hidden:true}:{}});
  for(const event of parsed){
    const date=new Date(event.day),row=list.createEl("div",{cls:"wb-week-activities-row"});
    const dateBox=row.createEl("div",{cls:"wb-week-activities-date"});
    dateBox.createEl("span",{cls:"wb-week-activities-date-number",text:two(date.getUTCMonth()+1)+"."+two(date.getUTCDate())});
    dateBox.createEl("span",{cls:"wb-week-activities-weekday",text:weekdayNames[date.getUTCDay()]});
    row.createEl("span",{cls:"wb-week-activities-rule",attr:{"aria-hidden":"true"}});
    const body=row.createEl("div",{cls:"wb-week-activities-body"});
    body.createEl("div",{cls:"wb-week-activities-name",text:event.title,attr:{title:event.title}});
    const metaText=event.location?event.time+" · "+event.location:event.time;
    body.createEl("div",{cls:"wb-week-activities-meta",text:metaText,attr:{title:metaText}});
  }
  if(includeOpenLink&&typeof onOpen==="function"){
    const foot=list.createEl("div",{cls:"wb-week-activities-more"});
    const btn=foot.createEl("button",{cls:"wb-recent-footer-link wb-link-chevron",text:"本周的活动",attr:{type:"button","aria-label":"打开本周的活动原文"}});
    btn.addEventListener("click",onOpen);
  }
  return list;
};
host.hidden=false;
const head=host.createEl("div",{cls:"wb-month-inline-head wb-week-focus-head"});
const toggle=head.createEl("button",{cls:"wb-week-focus-title wb-week-activities-toggle",attr:{
  type:"button","aria-label":"展开最近活动","aria-expanded":"false"
}});
toggle.createEl("span",{cls:"wb-week-title-icon",text:"🎐",attr:{"aria-hidden":"true"}});
toggle.createEl("span",{cls:"wb-week-title-label",text:"最近活动"});
toggle.createEl("span",{cls:"wb-week-activities-chevron",attr:{"aria-hidden":"true"}});
const list=renderList(host,true,true);
toggle.addEventListener("click",()=>{
  const expanded=toggle.getAttribute("aria-expanded")!=="true";
  toggle.setAttribute("aria-expanded",String(expanded));
  toggle.setAttribute("aria-label",expanded?"收起最近活动":"展开最近活动");
  list.hidden=!expanded;
});
onSync?.(parsed.length,container=>renderList(container,false,false));
