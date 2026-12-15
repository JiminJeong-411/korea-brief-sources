import type {tag} from './observatory';
export type Row=ReturnType<typeof tag>;
export type Band={start:string;end:string;count:number;linked:number};
const day=86400000;
const iso=(n:number)=>new Date(n).toISOString().slice(0,10);
export function timeline(rows:Row[]):Band[]{
 if(!rows.length)return [];
 const days=rows.map(r=>Date.parse(r.day));
 const first=Math.min(...days),last=Math.max(...days);
 const span=Math.round((last-first)/day)+1;
 const step=span<=45?1:span<=315?7:Math.ceil(span/45);
 const bands=Array.from({length:Math.ceil(span/step)},(_,i)=>({
  start:iso(first+i*step*day),end:iso(Math.min(last,first+((i+1)*step-1)*day)),count:0,linked:0
 }));
 for(const [i,time] of days.entries()){
  const item=bands[Math.floor((time-first)/day/step)];
  item.count++;
  if(rows[i].korea>=70)item.linked++;
 }
 return bands;
}
export function relevantRows(rows:Row[],by:string,value:string,extra=''){
 return rows.filter(r=>{
  switch(by){
   case 'date':return r.day>=value&&r.day<=extra;
   case 'market':return r.regions.includes(value)&&(!extra||r.sectors.includes(extra));
   case 'company':return r.mentions.includes(value);
   case 'risk':return r.risks.includes(value);
   case 'korea':return value==='high'?r.korea>=70:value==='mid'?r.korea>=50&&r.korea<70:r.korea<50;
   case 'multi':return r.articles>1;
   case 'named':return r.mentions.length>0;
   default:return true;
  }
 });
}
