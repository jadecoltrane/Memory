const {host,content,weekMonday,todayDate}=input;
if(!host||!content||!weekMonday||!todayDate){if(host)host.replaceChildren();return;}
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
const parsed=events.map(event=>{
  const dateMatch=event.timeText.match(/(20\d{2}-\d{2}-\d{2})/);
  const weekdayMatch=event.timeText.match(/周([一二三四五六日天])/);
  const day=dateMatch?Date.parse(dateMatch[1]+"T00:00:00Z"):weekdayMatch?monday+weekdayIndex[weekdayMatch[1]]*86400000:NaN;
  if(!Number.isFinite(day)||day<today||day<monday||day>=monday+7*86400000)return null;
  const clock=event.timeText.match(/(\d{1,2}:\d{2})(?:\s*[–—~～-]\s*(?:约\s*)?(\d{1,2}:\d{2}))?/);
  const start=clock?clock[1]:"",end=clock?.[2]||"";
  const date=new Date(day);
  const weekdayNames=["周日","周一","周二","周三","周四","周五","周六"];
  const dateLabel=String(date.getUTCMonth()+1).padStart(2,"0")+"."+String(date.getUTCDate()).padStart(2,"0")+" "+weekdayNames[date.getUTCDay()];
  return {...event,day,start,dateLabel,time:start?(end?start+"–"+end:start):"时间待定"};
}).filter(Boolean).sort((a,b)=>a.day-b.day||a.start.localeCompare(b.start)).slice(0,2);
if(!parsed.length){host.hidden=true;return;}
host.hidden=false;
const details=host.createEl("details",{cls:"wb-week-activities"});
const summary=details.createEl("summary",{cls:"wb-week-focus-title wb-week-activities-summary"});
summary.createEl("span",{cls:"wb-week-title-icon",text:"🎟️",attr:{"aria-hidden":"true"}});
summary.createEl("span",{cls:"wb-week-title-label",text:"本周活动"});
summary.createEl("span",{cls:"wb-week-activities-count",text:parsed.length+" 场"});
const list=details.createEl("div",{cls:"wb-week-activities-list"});
const weekdayNames=["周日","周一","周二","周三","周四","周五","周六"];
const two=n=>String(n).padStart(2,"0");
for(const event of parsed){
  const date=new Date(event.day),row=list.createEl("div",{cls:"wb-week-activities-row"});
  const dateBox=row.createEl("div",{cls:"wb-week-activities-date"});
  dateBox.createEl("span",{cls:"wb-week-activities-date-number",text:two(date.getUTCMonth()+1)+"."+two(date.getUTCDate())});
  dateBox.createEl("span",{cls:"wb-week-activities-weekday",text:weekdayNames[date.getUTCDay()]});
  row.createEl("span",{cls:"wb-week-activities-rule",attr:{"aria-hidden":"true"}});
  const body=row.createEl("div",{cls:"wb-week-activities-body"});
  body.createEl("div",{cls:"wb-week-activities-name",text:event.title});
  body.createEl("div",{cls:"wb-week-activities-time",text:event.time});
  if(event.location)body.createEl("div",{cls:"wb-week-activities-location",text:event.location});
}
});
for(const event of parsed){
  const row=list.createEl("div",{cls:"wb-week-focus-item"});
  const copy=row.createEl("div",{cls:"wb-week-focus-copy"});
  copy.createEl("div",{cls:"wb-week-focus-text",text:event.title});
  const meta=copy.createEl("div",{cls:"wb-week-focus-meta"});
  meta.createEl("span",{text:event.dateLabel+" · "+event.time});
  if(event.location)copy.createEl("div",{cls:"wb-week-focus-note",text:event.location});
}
