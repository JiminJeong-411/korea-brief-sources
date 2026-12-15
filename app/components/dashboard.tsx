'use client';
import {useState} from 'react';
import {ArrowUpRight,Layers,Building2,Globe,Newspaper,ArrowLeft,ChevronLeft,ChevronRight} from 'lucide-react';
import {REGIONS} from '@/lib/research/strategy-domain.mjs';
import {risks,sectors} from '@/lib/research/observatory';
import {timeline,relevantRows,type Row,type Band} from '@/lib/research/dashboard';
import companies from '@/lib/research/companies.json';

export type Slice={name:string;by:string;value:string;extra?:string};
type Drill=(s:Slice)=>void;
type Props={rows:Row[];en:boolean;open:Drill};
const ratio=(a:number,b:number)=>b?(a*100/b).toFixed(1)+'%':'—';
const count=(n:number)=>n.toLocaleString('en-US');

function Series({rows,en,open}:Props){
 const bands=timeline(rows);
 const [cursor,hover]=useState(-1);
 const day=cursor<0||cursor>=bands.length?bands.length-1:cursor;
 const max=Math.max(...bands.map(b=>b.count)),step=Math.max(1,Math.ceil(max/4));
 const x=(n:number)=>(n+.5)*1000/bands.length;
 const y=(n:number)=>200-50*n/step;
 const label=(b:Band)=>b.start+(b.start===b.end?'':' – '+b.end);
 const focus=bands[day];
 const path=(field:'count'|'linked')=>bands.map((b,i)=>!b.count?'':((i&&bands[i-1].count)?'L':'M')+x(i)+' '+y(b[field])).join(' ');
 const left=path('count');
 const tick=Math.max(1,Math.ceil(bands.length/5));
 return <section className="db-panel db-trend">
  <div className="db-title"><h3>{en?'Event volume':'事件趋势'}</h3><small>{bands.every(b=>b.start===b.end)?(en?'Daily':'按日'):(en?'By interval':'按区间')} · KST</small></div>
  <div className="db-caption" aria-live="polite"><span>{label(focus)}</span>
  <span><i/>{en?'Events':'全部'} <b>{focus.count}</b></span><span><i/>{en?'KR ≥ 70':'韩国关联 ≥ 70'} <b>{focus.linked}</b></span></div>
  <div className="db-graph" onMouseLeave={()=>hover(-1)}>
   {[0,1,2,3,4].map(n=><div key={n} className="db-y" style={{bottom:25*n+'%'}}><span>{n*step}</span></div>)}
   <svg viewBox="0 0 1000 200" aria-hidden="true" preserveAspectRatio="none">
    <defs><linearGradient id="db-volume" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#151515" stopOpacity=".14"/><stop offset="100%" stopColor="#151515" stopOpacity=".015"/></linearGradient></defs>
    {left.split('M').filter(Boolean).map((s,i)=><path key={i} d={'M'+s+' L'+s.split('L').at(-1)!.split(' ')[0]+' 200 L'+s.split(' ')[0]+' 200 Z'} fill="url(#db-volume)"/>)}
    <path d={left} fill="none" stroke="#171717" strokeWidth="2.15" vectorEffect="non-scaling-stroke"/>
    <path d={path('linked')} fill="none" stroke="#858585" strokeWidth="1.8" strokeDasharray="5 3" vectorEffect="non-scaling-stroke"/>
   </svg>
   {bands.map((b,i)=><button key={b.start} className={'db-hit '+(day===i?'on ':'')+(b.count?'':'gap')} onMouseEnter={()=>hover(i)} onFocus={()=>hover(i)}
    aria-label={label(b)+' · '+b.count+' / KR ≥ 70: '+b.linked} aria-disabled={!b.count}
    onClick={()=>b.count&&open({name:label(b),by:'date',value:b.start,extra:b.end})}>
    {b.count>0&&<><i style={{top:y(b.count)/2+'%'}}/><i style={{top:y(b.linked)/2+'%'}}/></>}
    {(bands.length===1||i===bands.length-1||i%tick===0&&bands.length-1-i>=tick)&&<span>{b.start.slice(5)}</span>}
   </button>)}
  </div>
  <small>{en?'Select a period for source rows. Gaps indicate no matching observations.':'点选区间查看原文。断点表示没有匹配样本。'}</small>
 </section>;
}

function Breakdown({rows,en,open}:Props){
 const bands=[['high',en?'High · 70–100':'高关联 · 70–100'],['mid',en?'Medium · 50–69':'中关联 · 50–69'],['low',en?'Low · 0–49':'低关联 · 0–49']];
 const totals=bands.map(([v])=>relevantRows(rows,'korea',v).length);
 const high=100*totals[0]/rows.length,mid=100*(totals[0]+totals[1])/rows.length;
 return <section className="db-panel">
  <div className="db-title"><h3>{en?'Korea relevance':'韩国关联度'}</h3><small>0 – 100</small></div>
  <button className="db-wheel" style={{background:'conic-gradient(#181818 0% '+high+'%, #909090 '+high+'% '+mid+'%, #e5e5e5 '+mid+'% 100%)'}} disabled={!totals[0]} onClick={()=>open({name:bands[0][1],by:'korea',value:'high'})}>
   <span><b>{ratio(totals[0],rows.length)}</b><small>{en?'High share':'高关联占比'}</small></span></button>
  {bands.map(([value,name],i)=><button className="db-key" key={value} disabled={!totals[i]} onClick={()=>open({name,by:'korea',value})}>
   <i style={{background:['#181818','#909090','#e5e5e5'][i]}}/>{name}<b>{count(totals[i])}</b><ArrowUpRight size={13}/></button>)}
 </section>;
}
type Rank={id:string;name:string;n:number};
function Ranking({title,by,items,open,en}:{title:string;by:string;items:Rank[];open:Drill;en:boolean}){
 const all=items.filter(x=>x.n).sort((a,b)=>b.n-a.n);
 return <section className="db-panel">
  <div className="db-title"><h3>{title}</h3><small>{en?'Events':'事件数'}{all.length>8?' · TOP 8':''}</small></div>
  <div className="db-ranks">{all.slice(0,8).map(({id,name,n})=><button key={id} onClick={()=>open({name,by,value:id})}><span>{name}</span>
   <i><i style={{width:(100*n/all[0].n)+'%'}}/></i><b>{count(n)}</b></button>)}
  {!all.length&&<small>{en?'No matches in this sample.':'样本内未匹配到相关事件。'}</small>}</div>
 </section>;
}

function Matrix({rows,en,open}:Props){
 const table=sectors.map(s=>REGIONS.map(r=>relevantRows(rows,'market',r.id,s.id).length));
 const max=Math.max(1,...table.flat());
 return <section className="db-panel db-matrix">
  <div className="db-title"><h3>{en?'Sectors by market':'行业 × 地区'}</h3>
   <small>0 <i/> {max} {en?'events':'个事件'}</small></div>
  <div className="kb-scroll"><table><thead><tr><th>{en?'Sector':'行业'}</th>{REGIONS.map(r=><th key={r.id}>{en?r.en:r.title}</th>)}</tr></thead>
   <tbody>{sectors.map((s,k)=><tr key={s.id}><th>{en?s.en:s.zh}</th>
    {table[k].map((n,i)=>{
     const r=REGIONS[i],v=Math.sqrt(n/max),name=(en?s.en:s.zh)+' / '+(en?r.en:r.title);
     return <td key={r.id}><button disabled={!n} aria-label={name+' · '+n} onClick={()=>open({by:'market',name,value:r.id,extra:s.id})} style={{background:n?'rgba(18,18,18,'+(.08+v*.9)+')':'#f3f3f3',color:v>.52?'white':'#191919'}}>{n||'–'}</button></td>;
    })}</tr>)}</tbody></table></div>
  <small>{en?'One event can carry multiple sector, market and risk labels. Select a cell for the underlying headlines.':'单个事件可涉及多个行业、地区及风险线索，计数会重叠。点击格子查看底稿。'}</small>
 </section>;
}
export function Dashboard({rows,en,open}:Props){
 const t=(zh:string,eng:string)=>en?eng:zh;
 const total=rows.length;
 if(!total)return <p className="kb-box">{t('当前筛选没有匹配事件。可重置条件或更改截止日。','No matches. Reset filters or move the end date.')}</p>;
 const high=rows.filter(r=>r.korea>=70).length,multi=rows.filter(r=>r.articles>1).length,named=rows.filter(r=>r.mentions.length).length;
 const kpis=[
  {title:t('聚合事件','Events'),n:total,sub:count(rows.reduce((s,r)=>s+r.articles,0))+t(' 篇报道',' reports'),Icon:Newspaper,by:''},
  {title:t('韩国高关联','High relevance'),n:high,sub:'KR ≥ 70 · '+ratio(high,total),Icon:Globe,by:'korea'},
  {title:t('多篇报道事件','Multiple reports'),n:multi,sub:t('占样本 ','Share · ')+ratio(multi,total),Icon:Layers,by:'multi'},
  {title:t('提及观察企业','Named companies'),n:named,sub:new Set(rows.flatMap(r=>r.mentions)).size+t(' 家企业',' firms'),Icon:Building2,by:'named'}
 ];
 const props={rows,en,open};
 return <><div className="db-kpis">{kpis.map(({title,n,sub,Icon,by})=><button key={by} disabled={!n} onClick={()=>open({name:title,value:'high',by})}>
  <span>{title}<Icon size={16} strokeWidth={1.65}/></span><strong>{count(n)}</strong><small>{sub} <ArrowUpRight size={13}/></small>
 </button>)}</div>
 <div className="db-grid db-primary"><Series {...props}/><Breakdown {...props}/></div>
 <div className="db-grid db-three">
 <Ranking en={en} title={t('地区覆盖','Markets')} by="market" open={open} items={REGIONS.map(r=>({id:r.id,name:en?r.en:r.title,n:rows.filter(x=>x.regions.includes(r.id)).length}))}/>
 <Ranking en={en} title={t('企业提及','Firm mentions')} by="company" open={open} items={companies.map(c=>({id:c.id,name:en?c.name_en:c.name,n:rows.filter(x=>x.mentions.includes(c.id)).length}))}/>
 <Ranking en={en} title={t('风险线索','Risk signals')} by="risk" open={open} items={risks.map(r=>({id:r.id,name:en?r.en:r.zh,n:rows.filter(x=>x.risks.includes(r.id)).length}))}/>
 </div>
 <Matrix {...props}/></>;
}
export function Ledger({rows,en,slice,back}:{rows:Row[];en:boolean;slice:Slice|null;back:()=>void}){
 const [index,go]=useState(0);
 const pages=Math.max(1,Math.ceil(rows.length/10)),page=Math.min(index,pages-1);
 const headers=en?['KST','Headline / source','KR','Importance','Reports']:['日期 · KST','标题与出处','韩国关联','重要性','报道数'];
 return <section className="db-panel db-book">
  <div className="db-title"><h3>{slice?.name||(en?'All events':'全部事件')} · {count(rows.length)}</h3><button onClick={back}><ArrowLeft size={13}/>{en?'Dashboard':'返回看板'}</button></div>
  <div className="kb-scroll"><table><thead><tr>{headers.map(title=><th key={title}>{title}</th>)}</tr></thead>
  <tbody>{rows.slice(page*10,page*10+10).map(r=><tr key={r.id}><td>{r.day}{r.basis==='ingested'&&<small>{en?'Collected':'入库日'}</small>}</td>
   <td><a href={r.url} rel="noreferrer" target="_blank">{en?r.titleEn||r.title:r.title} ↗</a><small>{r.source} · {r.original}</small></td>
   <td>{r.korea}</td><td>{r.importance}</td><td>{r.articles}</td></tr>)}</tbody></table></div>
  {!rows.length&&<p>{en?'No results':'当前条件下没有匹配的事件。'}</p>}
  <div className="db-pages"><button aria-label={en?'Previous':'上一页'} disabled={!page} onClick={()=>go(page-1)}><ChevronLeft size={16}/></button>{page+1} / {pages}
   <button aria-label={en?'Next':'下一页'} disabled={page>=pages-1} onClick={()=>go(page+1)}><ChevronRight size={16}/></button></div>
 </section>;
}
