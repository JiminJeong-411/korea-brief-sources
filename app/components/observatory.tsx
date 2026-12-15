'use client';
import {useMemo,useRef,useState,useEffect} from 'react';
import companies from '@/lib/research/companies.json';
import {REGIONS} from '@/lib/research/strategy-domain.mjs';
import {koreaDay} from '@/lib/research/records';
import {sectors,risks,comparison,tag,selectSignals,link,toCSV,download,fmtAmount,pct,fiscalLabel} from '@/lib/research/observatory';
import {policies} from '@/lib/research/policy';
import {Dashboard,Ledger,type Slice} from './dashboard';
import {relevantRows} from '@/lib/research/dashboard';
import {Studies,Geography} from './studies';
import {TimedCache} from '@/lib/research/cache';

const cache=new TimedCache<any>(5*60000,6);
function useDataset(url:string,refresh:number){
 const [state,set]=useState<any>({}),seen=useRef(refresh);
 useEffect(()=>{
   if(!url)return;
   let active=true;
   const reload=seen.current!==refresh;seen.current=refresh;
   cache.get(url,async()=>{
     const r=await fetch(url+(reload?(url.includes('?')?'&':'?')+'fresh=1':''));
     if(!r.ok)throw Error(String(r.status));return await r.json();
   },reload).then(data=>{if(active)set({url,data});}).catch(()=>{if(active)set({url,error:true});});
   return ()=>{active=false;};
 },[url,refresh]);
 return state.url===url?state:{};
}
type Row=ReturnType<typeof tag>;
type Bin={name:string;n:number;id:string};
function Chart({title,values,en,onPick,caption}:{title:string;values:Bin[];en:boolean;onPick?:(id:string)=>void;caption:string}){
 const ref=useRef<SVGSVGElement>(null);
 const max=Math.max(1,...values.map(v=>Math.abs(v.n))),height=78+values.length*30;
 const neg=values.some(v=>v.n<0);
 return <section className="kb-box"><div className="kb-row"><h3>{title}</h3>
 <button className="kb-link" onClick={()=>{if(ref.current)download('KoreaBrief-'+title+'.svg',new XMLSerializer().serializeToString(ref.current),'image/svg+xml');}}>SVG ↓</button></div>
 <svg ref={ref} role="img" aria-label={title} viewBox={'0 0 460 '+height} width="100%" style={{maxHeight:520}} xmlns="http://www.w3.org/2000/svg">
 <rect width="460" height={height} fill="#fff"/><g fontFamily="Arial,sans-serif" fontSize="13" fill="#222">
 <text x="8" y="21" fontWeight="bold">{title}</text>
 {values.map(({id,n,name},i)=>{
 const w=Math.abs(n)/max*(neg?116:228),x=neg?272:150;
 return <g key={id} transform={'translate(0 '+(46+30*i)+')'} style={{cursor:onPick?'pointer':'auto'}} onClick={()=>onPick?.(id)}>
 <rect width="459" height="28" y="-16" fill="transparent"/><text x="8" y="3">{name.slice(0,21)}</text>
 <rect x={x-(n<0?w:0)} y="-9" width={w} height="12" fill={n<0?'#969696':'#222'}/><text x="451" y="3" textAnchor="end">{n}</text></g>;
 })}
 <text x="8" y={height-10} fontSize="11" fill="#555">Korea Brief · {caption}</text></g></svg>
 {onPick&&<div className="kb-pills">{values.filter(v=>v.n>0).map(v=><button key={v.id} onClick={()=>onPick(v.id)}>{v.name} {v.n}</button>)}</div>}</section>;
}

export function Financials({firms,en,ids}:{firms:any[];en:boolean;ids:string[]}){
 const [period,choose]=useState(''),[scope,setScope]=useState('CFS'),[trend,focus]=useState('');
 const t=(z:string,e:string)=>en?e:z;
 const cohort=firms.filter(c=>!ids.length||ids.includes(c.id));
 const periods=[...new Set<string>(cohort.flatMap(c=>(c.profile?.financials||[]).filter((f:any)=>f.scope===scope).map((f:any)=>f.period)))].sort().reverse();
 const selected=periods.includes(period)?period:periods[0]||'';
 const table=cohort.map(c=>comparison(c,selected,scope));
 const subject=cohort.find(c=>c.id===trend)||cohort.find(c=>comparison(c,selected,scope).url)||cohort[0];
 const times=subject?periods.filter(p=>p.endsWith('-12')===selected.endsWith('-12')).reverse().map(p=>comparison(subject,p,scope)).filter(r=>r.margin!=null):[];
 return <section className="kb-box" id="finance"><div className="kb-row"><h2>{t('财报对照','Financial comparison')}</h2>
 <div className="kb-pills"><select aria-label={t('报表范围','Statement scope')} value={scope} onChange={e=>setScope(e.target.value)}><option value="CFS">{t('合并报表','Consolidated')}</option><option value="OFS">{t('单体报表','Standalone')}</option></select>
 <select aria-label={t('报告期','Reporting period')} value={selected} onChange={e=>choose(e.target.value)}>{periods.map(p=><option key={p} value={p}>{fiscalLabel(p)}</option>)}</select>
 <button disabled={!selected} onClick={()=>download('DART-'+selected+'.csv',toCSV([['Company','Id','Period','Scope','Revenue KRW','Op profit KRW','Margin %','Revenue YoY %','Liabilities/assets %','Disclosed','Source'],...table.map(r=>Object.values(r))]),'text/csv')}>CSV ↓</button></div></div>
 <p className="kb-note">{t('单位：十亿韩元。财报期单独选择，不随新闻日期变化。季度为单季，FY 为全年；负债率为期末总负债 / 总资产。缺失值不计作零。','KRW bn. Choose filing dates separately from news. Single quarters or full fiscal years; debt = end-period liabilities/assets. Missing values are not zero.')}</p>
 {!selected?<p>{t('该口径暂无可对照的财报。','No filings for this scope.')}</p>:<>
 <div className="kb-scroll"><table><thead><tr>{(en?['Company','Sales','Sales YoY','Op. profit','Margin','Debt','Filing']:['企业','营收','营收同比','营业利润','营业利润率','负债率','财报原文']).map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>
 {table.map(r=><tr key={r.id}><td><a href={link('companies',en,{company:r.id})}>{r.company}</a></td><td>{fmtAmount(r.revenue)}</td><td>{pct(r.growth)}</td><td>{fmtAmount(r.profit)}</td><td>{pct(r.margin)}</td><td>{pct(r.debt)}</td><td>{r.url?<a target="_blank" rel="noreferrer" href={r.url}>{r.date} ↗</a>:'—'}</td></tr>)}</tbody></table></div>
 <div className="kb-grid"><Chart en={en} title={t('营业利润率 (%)','Operating margin (%)')} caption={fiscalLabel(selected)+' · DART / '+scope} values={table.filter(r=>r.margin!=null).map(r=>({id:r.id,name:r.company,n:r.margin}))}/>
 <div><select aria-label={t('历史对比企业','Trend company')} value={subject?.id||''} onChange={e=>focus(e.target.value)}>{cohort.map(c=><option key={c.id} value={c.id}>{c.name_en}</option>)}</select>
 {times.length>1?<><Chart en={en} title={subject.name_en+' · '+t('历史营业利润率 (%)','Margin history (%)')} caption={'DART / '+scope} values={times.map(r=>({id:r.period,name:fiscalLabel(r.period),n:r.margin}))}/><div className="kb-pills">{times.map(r=><a href={r.url} key={r.period} target="_blank" rel="noreferrer">{fiscalLabel(r.period)} ↗</a>)}</div></>:<p className="kb-note">{t('至少需要两个同口径期间才展示趋势。','At least two comparable periods needed.')}</p>}</div></div></>}
 </section>;
}

function Evidence({rows,en}:{rows:Row[];en:boolean}){
 const [count,more]=useState(8);
 return <div>{rows.slice(0,count).map(r=><div className="kb-line" key={r.id}><span>{r.day} · {r.source} · KR {r.korea}{r.basis==='ingested'?(en?' · collected':' · 入库日'):''}</span><a target="_blank" rel="noreferrer" href={r.url}>{en?r.titleEn||r.title:r.title} ↗</a></div>)}
 {!rows.length&&<p className="kb-note">{en?'No matching events in the sample.':'范围内没有匹配的事件。'}</p>}
 {count<rows.length&&<button className="kb-btn" onClick={()=>more(n=>n+10)}>{en?'Show more':'查看更多'} ↓</button>}</div>;
}

export function Observatory({view,en,params,refresh}:{view:string;en:boolean;params:string;refresh:number}){
 const t=(z:string,e:string)=>en?e:z;
 const p=new URLSearchParams(params);
 const [mode,switchTo]=useState('dashboard'),[slice,drill]=useState<Slice|null>(null);
 const board=useRef<HTMLDivElement>(null);
 const [windowDays,setWindow]=useState(0);
 const [sector,setSector]=useState(p.get('sector')||(view==='industry'?'culture':''));
 const [company,setCompany]=useState(p.get('company')||''),[keyword,search]=useState('');
 const [start,from]=useState(''),[end,to]=useState(''),[region,locate]=useState(''),[risk,identify]=useState(''),[score,scoreMin]=useState('');
 const studies=useDataset(view==='research'?'/api/public/studies':'',refresh);
 const finance=useDataset('/api/public/companies',refresh);
 const signals=useDataset('/api/public/data'+(end?'?before='+end:''),refresh);
 const dataset=signals.data,firms:any[]=finance.data?.items||[];
 const sectorInfo=sectors.find(s=>s.id===sector);
 const companyInfo=companies.find(c=>c.id===company);
 const ids=companyInfo?[companyInfo.id]:sectorInfo?.ids||[];
 const rows:Row[]=useMemo(()=>(dataset?.items||[]).map(tag),[dataset]);
 const lastDay=rows.map(r=>r.day).sort().at(-1);
 const lower=windowDays&&lastDay?new Date(Date.parse(lastDay)-(windowDays-1)*86400000).toISOString().slice(0,10):start;
 const selected=selectSignals(rows,{start:lower,end,sector,company,region,risk,score,keyword});
 const title=(s:{zh:string;en:string})=>en?s.en:s.zh;
 const sample=selected.length;
 const fields=companies.filter(c=>!sectorInfo||sectorInfo.ids.includes(c.id));
 const dataLink=link('data',en,{sector,company});
 const day=(s:string)=>s?koreaDay(Date.parse(s)):'—';
 const notice=<>{(finance.error||signals.error)&&<p className="kb-box" role="alert">{signals.error?t('新闻样本读取失败。','News unavailable. '):''}{finance.error?t('财报读取失败。','Filings unavailable.'):''}{t('请刷新重试。',' Refresh to retry.')}</p>}
 {!dataset&&!signals.error&&<p className="kb-note" role="status">{t('正在核对事件与来源…','Matching events to their sources…')}</p>}
 {dataset&&<p className="kb-note">{t('入库样本','Collection window')} {day(dataset.oldest)} — {day(dataset.newest)} KST · {dataset.scanned} {t('条记录','rows')} · {dataset.pending} {t('待评估','pending')} · {dataset.capped?t('已达 2,000 条上限，更早记录未计入。可调整截止日期查询历史样本。','2,000-row cap reached. Move the end date back to inspect earlier records.'):t('仅代表已收录的信源。','Observed sources only.')}</p>}</>;

 const links=<div className="kb-pills">{fields.map(c=><a key={c.id} href={link('companies',en,{company:c.id})}>{en?c.name_en:c.name} ↗</a>)}</div>;
 const chooseSector=(id:string)=>{drill(null);setSector(id);setCompany('');};
 const tabs=<div className="kb-pills">{view!=='industry'&&<button aria-pressed={!sector} onClick={()=>chooseSector('')}>{t('全部行业','All sectors')}</button>}{sectors.map(s=><button key={s.id} aria-pressed={sector===s.id} onClick={()=>chooseSector(s.id)}>{title(s)}</button>)}</div>;
 const policyList=policies.filter(a=>(!sector||sector===a.sector)&&(!keyword||[a.zh,a.en,a.source,a.area,...a.question].join(' ').toLowerCase().includes(keyword.toLowerCase())));
 const policyCards=policyList.map(a=>{
   const matches=rows.filter(r=>r.sectors.includes(a.sector)&&a.terms.test(r.title+' '+r.terms));
   const s=sectors.find(s=>s.id===a.sector)!;
   return <article key={a.id} className="kb-box"><div className="kb-row"><small>{a.area} / {title(s)}</small><a href={a.url} target="_blank" rel="noreferrer">{a.source} ↗</a></div>
    <h2>{title(a)}</h2><ol className="kb-path">{a.steps.map(([date,zh,eng])=><li key={date}><time>{date}</time>{t(zh,eng)}</li>)}</ol>
    <p>{a.question[en?1:0]}</p><div className="kb-pills"><a href={link('industry',en,{sector:a.sector})}>{t('行业观察','Sector')}</a>
    {s.ids.map(id=><a key={id} href={link('companies',en,{company:id})}>{companies.find(c=>c.id===id)?.name_en}</a>)}
    <a href={link('research',en,{study:a.sector==='cars'?'autos':a.sector==='culture'?'japan':a.sector==='platforms'?'platforms':'rules'})}>{t('研究问题','Research question')} →</a></div>
    <details><summary>{t('相关报道线索，非政策进展','Related leads, not verified milestones')} · {matches.length}</summary><Evidence rows={matches} en={en}/></details></article>;
 });
 if(view==='research')return <div className="kb"><Studies en={en} params={params} firms={firms} records={rows} notice={notice} ready={!!dataset&&(!!finance.data||!!finance.error)} failed={!!studies.error} history={studies.data?.editions||{}}/></div>;
 if(view==='policy')return <div className="kb">{tabs}<input type="search" placeholder={t('搜索政策、机构或地区','Find a policy, authority or region')} aria-label="Policy" value={keyword} onChange={e=>search(e.target.value)}/>
 <p className="kb-note">{t('时间线记录原始文件中的历史节点，并非实时法规清单。企业为跟踪对象；新闻标题匹配不能证明企业已经响应。','Historical milestones, not a live register. Companies are watchlists. Headline matches do not establish a response.')}</p>
 {policyCards.length?policyCards:<p>{t('未找到相关政策','No matching policies')}</p>}{notice}</div>;
 if(view==='industry')return <div className="kb">{tabs}{links}
 <div className="kb-row"><a href={dataLink}>{t('对比行业数据','Compare sector data')} ↗</a><a href={link('research',en,{study:sector==='culture'?'resilience':sector==='cars'?'autos':sector==='platforms'?'platforms':'rules'})}>{t('关联专题','Related study')} →</a></div>
 {notice}<div className="kb-box"><h2>{t('行业事件','Sector events')} · {sample}</h2><Evidence key={sector} rows={selected} en={en}/></div>{policyCards}<Financials firms={firms} ids={ids} en={en}/></div>;

 const ledger=slice?relevantRows(selected,slice.by,slice.value,slice.extra):selected;
 const viewLedger=(choice:Slice)=>{drill(choice);switchTo('ledger');board.current?.scrollIntoView({block:'start'});};
 const change=(key:string)=>{drill(null);switchTo(key);};
 const modes=[['dashboard',t('事件看板','Dashboard')],['ledger',t('数据底稿','Ledger')],['filings',t('财报对比','Financials')],['geo',t('海外营收','Overseas sales')]];
 const period=(n:number)=>{setWindow(n);from('');to('');drill(null);};
 const range=selected.map(r=>r.day).sort();
 const excel=()=>download('KoreaBrief-events.csv',toCSV([['Event','KST','Time basis','Headline','Original headline','Publisher','Original','Reports','Regions','Korea','Importance','Sectors','Watch terms','Companies','Selection','Collection start','Collection end','Capped'],...ledger.map(r=>[r.id,r.day,r.basis,en?r.titleEn||r.title:r.title,r.original,r.source,r.url,r.articles,r.regions.join('|'),r.korea,r.importance,r.sectors.join('|'),r.risks.join('|'),r.mentions.join('|'),dataset.version,dataset.oldest,dataset.newest,dataset.capped])]),'text/csv');
 return <div className="kb db" ref={board}>
 <div className="db-nav"><nav aria-label={t('数据视图','Data views')}>{modes.map(([key,label])=><button aria-pressed={mode===key} key={key} onClick={()=>change(key)}>{label}</button>)}</nav>
 {(mode==='dashboard'||mode==='ledger')&&<button className="db-export" disabled={!ledger.length} onClick={excel}>{t('导出','Export')} CSV ↓</button>}</div>
 {mode==='filings'?<>{tabs}{finance.error&&<p role="alert">{t('财报加载失败','Filings unavailable')}</p>}<Financials firms={firms} ids={ids} en={en}/></>:mode==='geo'?<Geography en={en}/>:<>
 <div className="db-tools">
 <div className="db-range"><div className="db-days">{[0,7,30,90].map(n=><button key={n} aria-pressed={n===windowDays&&!start&&!end} onClick={()=>period(n)}>{n?n+(en?'D':' 天'):t('全部','All')}</button>)}</div>
 <small>{signals.error?t('读取失败','Unavailable'):!dataset?t('正在读取数据…','Loading data…'):sample?range[0]+' — '+range.at(-1)+' · KST':t('暂无匹配事件','No events')}</small></div>
 <div className="kb-pills db-scope" onChange={()=>drill(null)}>
 <select aria-label="Sector" value={sector} onChange={e=>chooseSector(e.target.value)}><option value="">{t('全部行业','All sectors')}</option>{sectors.map(s=><option key={s.id} value={s.id}>{title(s)}</option>)}</select>
 <select value={region} aria-label="Region" onChange={e=>locate(e.target.value)}><option value="">{t('全部地区','All regions')}</option>{REGIONS.map(r=><option key={r.id} value={r.id}>{en?r.en:r.title}</option>)}</select>
 <select value={company} aria-label="Company" onChange={e=>setCompany(e.target.value)}><option value="">{t('全部企业','All firms')}</option>{fields.map(c=><option key={c.id} value={c.id}>{en?c.name_en:c.name}</option>)}</select>
 <select value={risk} aria-label="Risk" onChange={e=>identify(e.target.value)}><option value="">{t('全部风险线索','All risk signals')}</option>{risks.map(r=><option key={r.id} value={r.id}>{title(r)}</option>)}</select>
 <select value={score} aria-label="Korea" onChange={e=>scoreMin(e.target.value)}><option value="">{t('全部关联度','All scores')}</option><option value="70">KR ≥ 70</option><option value="85">KR ≥ 85</option></select>
 <input type="search" aria-label="Keyword" placeholder={t('标题关键词','Headline')} value={keyword} onChange={e=>search(e.target.value)}/>
 <details className="db-date"><summary>{t('自选日期','Dates')}</summary><div> <label>{t('开始','From')} <input type="date" min="2000-01-01" max={end||koreaDay()} value={lower} onChange={e=>{setWindow(0);from(e.target.value);drill(null);}}/></label>
 <label>{t('截至','Through')} <input type="date" min={start||'2000-01-01'} max={koreaDay()} value={end} onChange={e=>{setWindow(0);to(e.target.value);drill(null);}}/></label>
</div></details>
 <button onClick={()=>{period(0);chooseSector('');locate('');identify('');search('');scoreMin('');}}>{t('重置','Reset')}</button></div>
 </div>
 {start&&end&&start>end&&<p role="alert">{t('开始日期晚于截止日期。','Invalid date range.')}</p>}
 {!dataset&&!signals.error&&<div className="db-skeleton" aria-hidden="true"><div className="db-kpis"><span/><span/><span/><span/></div><div className="db-grid db-primary"><span/><span/></div></div>}
 {dataset&&(mode==='ledger'?<Ledger key={JSON.stringify([slice,lower,end,region,sector,risk,company,score,keyword])} rows={ledger} en={en} slice={slice} back={()=>change('dashboard')}/>:<Dashboard rows={selected} en={en} open={viewLedger}/>)}
 {notice}
 <p className="kb-note">{t('快捷时段以样本最新事件为终点。按每个事件最后一篇入选报道的韩国日期计数，缺少发布时间时用入库日。自选截止日期也限制入库时间。企业只统计原文标题中的提及；风险词不等于实际损失。','Presets end on the latest observed event. Last eligible report per event in KST; collection date if missing. Custom end dates also limit collection. Firm names come from original headlines. Keywords do not imply losses.')}</p>
 </>}
 </div>;
}
