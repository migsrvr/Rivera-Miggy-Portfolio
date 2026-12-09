// Shared by the static renderer and the browser, so this module has no imports.
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value));

export function isActivity(value){
  return Boolean(value&&typeof value==='object'&&typeof value.username==='string'&&value.username.length<=39&&typeof value.fetchedAt==='string'&&!Number.isNaN(Date.parse(value.fetchedAt))
    &&Array.isArray(value.days)&&value.days.length>=1&&value.days.length<=371
    &&value.days.every(day=>day&&validDate(day.date)&&Number.isInteger(day.count)&&day.count>=0&&day.count<=100000&&Number.isInteger(day.level)&&day.level>=0&&day.level<=4));
}

export function calendarHtml(activity){
  const days=[...activity.days].sort((a,b)=>a.date.localeCompare(b.date)),start=Date.parse(days[0].date),offset=new Date(start).getUTCDay(),columns=Math.ceil((days.length+offset)/7),width=columns*14+4,total=days.reduce((sum,day)=>sum+day.count,0),months=[];
  let lastMonth=-1,lastX=-100;
  const cells=days.map(day=>{const date=new Date(day.date+'T00:00:00Z'),index=Math.round((date-start)/86400000)+offset,x=Math.floor(index/7)*14,y=index%7*14+22;
    if(date.getUTCMonth()!==lastMonth){lastMonth=date.getUTCMonth();if(x-lastX>=42){months.push(`<text x="${x}" y="12">${date.toLocaleDateString('en',{month:'short',timeZone:'UTC'})}</text>`);lastX=x;}}
    return `<rect x="${x}" y="${y}" width="10" height="10" data-level="${day.level}"><title>${escape(day.date)}: ${day.count} contribution${day.count===1?'':'s'}</title></rect>`;
  }).join('');
  return `<p class="activity-summary">${total.toLocaleString('en')} contribution${total===1?'':'s'} in the last year</p><div class="contribution-scroll" tabindex="0" role="region" aria-label="GitHub contribution calendar; scroll horizontally to see the full year"><svg class="contribution-calendar" viewBox="0 0 ${width} 122" role="img" aria-label="${total} contributions from ${escape(days[0].date)} to ${escape(days.at(-1).date)}">${months.join('')}${cells}</svg></div><div class="activity-meta"><p>Updated ${new Date(activity.fetchedAt).toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</p><div class="activity-legend" aria-label="Contribution intensity from fewer to more"><span>Less</span>${[0,1,2,3,4].map(level=>`<span class="legend-cell" data-level="${level}" aria-hidden="true"></span>`).join('')}<span>More</span></div></div>`;
}
