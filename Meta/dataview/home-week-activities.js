// Home 和 Demo 从各自的活动备忘读取未来七天预览。
const {host,path,date,isCurrent}=input;
const file=app.vault.getAbstractFileByPath(path);
return Promise.resolve(file?app.vault.read(file):"").then(renderActivities,error=>{
  console.warn("Home 本周活动备忘读取失败",error);
});

function renderActivities(text){
  if(!isCurrent())return;

  const lines=text.split(/\r?\n/);
  const start=lines.findIndex(line=>line.trim()==="## 这周");
  const dateUTC=Date.parse(date+"T00:00:00Z");
  const endUTC=dateUTC+7*86400000;
  const day=new Date(dateUTC).getUTCDay();
  const monday=dateUTC-((day+6)%7)*86400000;
  const properties=text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)?.[1];
  const updated=properties?.match(/^updated:[ \t]*(\d{4}-\d{2}-\d{2})[ \t]*$/m)?.[1];
  const updatedUTC=Date.parse(updated+"T00:00:00Z");
  const sameWeek=Number.isFinite(updatedUTC)&&updatedUTC>=monday&&updatedUTC<monday+7*86400000;
  const weekdayIndex={日:0,一:1,二:2,三:3,四:4,五:5,六:6};

  const activities=[];
  let title="";
  for(let i=start+1;start>=0&&i<lines.length;i++){
    const line=lines[i].trim();
    if(/^#{1,2}(?:\s|$)/.test(line))break;
    const heading=line.match(/^###\s+(.+)$/);
    if(heading){
      title=heading[1].trim();
      continue;
    }
    const field=line.match(/^-\s+时间[：:]\s*(.+)$/);
    if(!title||!field)continue;
    const schedule=field[1];
    const explicitDate=schedule.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
    const namedDay=schedule.match(/(?:周|星期)([日天一二三四五六])/)?.[1]?.replace("天","日");
    let eventUTC=explicitDate?Date.parse(explicitDate+"T00:00:00Z"):
      (sameWeek&&namedDay?monday+weekdayIndex[namedDay]*86400000:NaN);
    if(Number.isFinite(eventUTC)&&eventUTC>=dateUTC&&eventUTC<endUTC){
      const clock=schedule.match(/\b([01]?\d|2[0-3])[:：]([0-5]\d)\b/);
      const range=schedule.match(/(?:[01]?\d|2[0-3])[:：][0-5]\d\s*[–—-]\s*(?:约\s*)?(?:[01]?\d|2[0-3])[:：][0-5]\d/)?.[0];
      const allDay=!clock&&schedule.includes("全天");
      const time=range|| (clock?clock[1].padStart(2,"0")+":"+clock[2]:allDay?"全天":"时间待定");
      const order=clock?Number(clock[1])*60+Number(clock[2]):allDay?-1:1440;
      const offset=Math.round((eventUTC-dateUTC)/86400000);
      const eventDay=new Date(eventUTC);
      const dateCaption=offset===0?"今天":offset===1?"明天":"周"+"日一二三四五六"[eventDay.getUTCDay()];
      const dateNumber=String(eventDay.getUTCDate()).padStart(2,"0");
      activities.push({title,dateCaption,dateNumber,time,day:eventUTC,order});
    }
    title="";
  }
  const preview=activities.sort((a,b)=>a.day-b.day||a.order-b.order||
    Number(a.title.includes("备选"))-Number(b.title.includes("备选"))).slice(0,2);
  const signature=JSON.stringify(preview);
  if(host.dataset.preview!==signature){
    host.replaceChildren();
    if(preview.length){
      host.createEl("div",{cls:"wb-week-activities-title",text:"本周活动"});
      const list=host.createEl("ul",{cls:"wb-week-activities-list"});
      for(const activity of preview){
        const row=list.createEl("li");
        const date=row.createEl("div",{cls:"wb-week-activities-date"});
        date.createEl("span",{cls:"wb-week-activities-day",text:activity.dateNumber});
        date.createEl("span",{cls:"wb-week-activities-weekday",text:activity.dateCaption});
        row.createEl("span",{cls:"wb-week-activities-rule",attr:{"aria-hidden":"true"}});
        const content=row.createEl("div",{cls:"wb-week-activities-content"});
        content.createEl("span",{cls:"wb-week-activities-name",text:activity.title,attr:{title:activity.title}});
        content.createEl("span",{cls:"wb-week-activities-time",text:activity.time});
      }
    }
    host.dataset.preview=signature;
  }
  host.hidden=preview.length===0;
}
