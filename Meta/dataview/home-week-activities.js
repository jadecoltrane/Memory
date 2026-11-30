// Home 和 Demo 从各自的活动备忘读取当天预览。
const {host,path,date,isCurrent}=input;
const file=app.vault.getAbstractFileByPath(path);
return Promise.resolve(file?app.vault.read(file):"").then(renderActivities,error=>{
  console.warn("Home 今日活动备忘读取失败",error);
});

function renderActivities(text){
  if(!isCurrent())return;

  const lines=text.split(/\r?\n/);
  const start=lines.findIndex(line=>line.trim()==="## 这周");
  const dateUTC=Date.parse(date+"T00:00:00Z");
  const day=new Date(dateUTC).getUTCDay();
  const weekday="日一二三四五六"[day];
  const monday=dateUTC-((day+6)%7)*86400000;
  const properties=text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)?.[1];
  const updated=properties?.match(/^updated:[ \t]*(\d{4}-\d{2}-\d{2})[ \t]*$/m)?.[1];
  const updatedUTC=Date.parse(updated+"T00:00:00Z");
  const sameWeek=updatedUTC>=monday&&updatedUTC<monday+7*86400000;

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
    if(explicitDate===date||(!explicitDate&&sameWeek&&namedDay===weekday)){
      const clock=schedule.match(/\b([01]?\d|2[0-3])[:：]([0-5]\d)\b/);
      const allDay=!clock&&schedule.includes("全天");
      const time=clock?clock[1].padStart(2,"0")+":"+clock[2]:allDay?"全天":"时间待定";
      const order=clock?Number(clock[1])*60+Number(clock[2]):allDay?-1:1440;
      activities.push({title,time,order});
    }
    title="";
  }
  const preview=activities.sort((a,b)=>a.order-b.order||Number(a.title.includes("备选"))-Number(b.title.includes("备选"))).slice(0,2);
  const signature=JSON.stringify(preview);
  if(host.dataset.preview!==signature){
    host.replaceChildren();
    if(preview.length){
      host.createEl("div",{cls:"wb-week-activities-title",text:"今日活动"});
      const list=host.createEl("ul",{cls:"wb-week-activities-list"});
      for(const activity of preview){
        const row=list.createEl("li");
        row.createEl("span",{cls:"wb-week-activities-time",text:activity.time});
        row.createEl("span",{cls:"wb-week-activities-name",text:activity.title,attr:{title:activity.title}});
      }
    }
    host.dataset.preview=signature;
  }
  host.hidden=preview.length===0;
}
