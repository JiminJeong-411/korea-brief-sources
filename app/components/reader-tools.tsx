'use client';
import {useState} from 'react';
import {link,sectors} from '@/lib/research/observatory';
import {REGIONS} from '@/lib/research/strategy-domain.mjs';
export const labelsEn:Record<string,string>={featured:'Picks',stream:'News',hot:'Top stories',daily:'Daily brief',regions:'Regions',community:'Social trends',companies:'Companies',industry:'Industries',policy:'Policy tracker',data:'Data dashboard',research:'Research',favorites:'Saved',sources:'Sources',about:'About & methods',briefs:'AI briefs'};
export const intros:Record<string,string>={featured:'Global events with a documented link to Korea and its firms.',stream:'Important stories across markets, grouped by event.',hot:'Ranked by Korean relevance, importance and evidence quality.',daily:'Follow daily developments and compare editions in Korea time.',regions:'Browse news by market.',community:'Read platform topics and follow the underlying posts. These samples are not public opinion polls.',companies:'Track 17 Korean companies through DART disclosures and investor materials.',industry:'Connect company filings with events and policy across five sectors.',policy:'Read dated policy milestones alongside the original documents.',data:'Explore event coverage, financial statements and overseas sales.',research:'Read comparative studies, inspect their evidence and follow new developments.',favorites:'Return to saved stories and impact notes.',sources:'Coverage is a source list, not a guarantee of successful collection.',about:'A public news and research project on Korean business in a global context.',briefs:'Single-source AI analysis. Open the original to verify its claims.'};
export function Connections({id,en}:{id:string;en:boolean}){
 const s=sectors.find(x=>x.ids.includes(id));
 return <div className="kb kb-pills"><a href={link('data',en,{company:id})}>{en?'Financials & events':'财报与事件'} ↗</a>{s&&<><a href={link('industry',en,{sector:s.id})}>{en?s.en:s.zh} ↗</a>
 <a href={link('policy',en,{sector:s.id})}>{en?'Policy':'政策跟踪'} ↗</a><a href={link('research',en,{study:s.id==='culture'?(id==='cj-enm'?'markets':'resilience'):s.id==='cars'?'autos':'rules'})}>{en?'Research':'专题研究'} ↗</a></>}</div>;
}

export function AboutEN(){
 return <article className="kb kb-paper"><h2>Why Korea Brief exists</h2>
 <p>Korea Brief is an independent project for readers following how cross-border changes affect Korean firms. The project’s creator brings a software background to a research interest in cultural exports, international expansion and corporate resilience.</p>
 <h2>Editorial method</h2><p>Collection is scheduled twice daily. RSS feeds have different depths. News requires importance of at least 60/100. Picks also require Korean relevance of 70, non-low confidence and a supporting passage. Top stories require 70 for importance and 80 for relevance. These scores are editorial estimates, not probabilities.</p>
 <p>Duplicate reports are grouped by event. One lead source supplies a card’s score and summary. Multiple publishers need not be independent evidence. Older articles retain original headlines and may have only Chinese summaries.</p>
 <h2>Evidence and authorship</h2><p>AI summaries and single-story impact briefs rely on available excerpts. Studies link primary documents and update comparisons automatically. AI interpretations show their date and sources. Only a signed, reviewed edition is presented as author research. Platform samples do not represent the population. Missing financial data are never treated as zero.</p>
 <div className="kb-pills"><a href={link('sources',true)}>Source list ↗</a><a href={link('research',true)}>Research ↗</a><a href={link('data',true)}>Data ↗</a></div></article>;
}

export function EnglishFeed({items,result,view,page,change,loading,category,setCategory,kind,setKind,read,save,pins,pending,apply}:{[k:string]:any}){
 return <section className="kb">
 <div className="kb-pills">{['','economy','politics','society','entertainment','technology','sports'].map(c=><button key={c} aria-pressed={c===category} onClick={()=>setCategory(c)}>{c?c[0].toUpperCase()+c.slice(1):'All'}</button>)}</div>
 {view==='featured'&&<div className="kb-pills"><button aria-pressed={!kind} onClick={()=>setKind('')}>All stories</button><button aria-pressed={kind==='brief'} onClick={()=>setKind('brief')}>With an AI brief</button></div>}
 {pending&&<button className="kb-btn" onClick={apply}>Show new results ↓</button>}
 {loading?<p role="status">Reading news…</p>:!items.length?<div className="kb-box">No matches in this window. <a href={link('stream',true)}>Browse news ↗</a></div>:<>
 {items.map((r:any,n:number)=><article key={r.id} className="kb-box"><div className="kb-row"><small>{view==='hot'?'#'+((page-1)*10+n+1)+' · ':''}{r.source} · {new Date(r.date).toLocaleString('en-GB')} {r.date_basis==='ingested'?'(collected)':''}</small><small>Importance {r.intelligence.importance} / Korea {r.intelligence.korea}</small></div>
 <h2><a href={r.url} target="_blank" rel="noreferrer">{r.title_en||r.title} ↗</a></h2>
 {r.summary_en?<p>{r.summary_en}</p>:<details><summary>Original headline · Chinese summary available</summary><p lang="zh">{r.summary}</p></details>}
 <div className="kb-pills">{r.regions.map((id:string)=><a key={id} href={link('regions',true,{region:id})}>{REGIONS.find(x=>x.id===id)?.en}</a>)}
 {r.hasReport&&<button onClick={()=>read(r)}>Read AI brief ↗</button>}<button onClick={()=>save(r)}>{pins.some((p:any)=>p.id===r.id)?'Unsave':'Save'}</button></div>
 <details><summary>{r.source_count} publishers · {r.article_count} reports</summary>
 {r.sources.map((s:any)=><p key={s.url}><a target="_blank" rel="noreferrer" href={s.url}>{s.source} · {s.title} ↗</a></p>)}</details>
 </article>)}
 <div className="kb-pills"><button disabled={page<=1} onClick={()=>change(page-1)}>Previous</button>{page} / {result.total_pages}<button disabled={page>=result.total_pages} onClick={()=>change(page+1)}>Next</button></div></>}</section>;
}

export function LocalSaved({pins,save,read,en}:{[k:string]:any}){
 return <section className="kb"><p className="kb-note">{en?'Saved on this browser · original links and available AI briefs':'本浏览器收藏 · 可回看原文和仍可用的 AI 简报'}</p>
 {pins.map((x:any)=><article className="kb-box" key={x.id}><small>{x.source} · {String(x.date).slice(0,10)}</small><h2><a href={x.url} target="_blank" rel="noreferrer">{en?x.title_en||x.title:x.title} ↗</a></h2>
 <div className="kb-pills">{x.hasReport&&<button onClick={()=>read(x)}>{en?'AI brief':'AI 影响简报'}</button>}<button onClick={()=>save(x)}>{en?'Remove':'取消收藏'}</button></div></article>)}
 {!pins.length&&<a href={link('featured',en)}>{en?'Find stories to save':'从精选新闻开始收藏'} →</a>}</section>;
}

export function socialStories(items:any[],overview:any){
 const grouped=overview?.trends?.filter((t:any)=>t.sources?.some((s:any)=>s.samples?.length))||[];
 const used=new Set<string>();
 const main=grouped.filter((t:any)=>t.sources.every((s:any)=>s.samples?.every((p:any)=>items.some(x=>x.community?.samples?.some((v:any)=>v.url===p.url))))).map((t:any)=>{
  t.sources.forEach((s:any)=>(s.samples||[]).forEach((p:any)=>used.add(p.url)));
  return {title:t.title,summary:t.summary,opinions:t.opinions||[],links:t.sources.flatMap((s:any)=>(s.samples||[]).map((p:any)=>({...p,platform:s.platform}))),date:overview.observedAt};
 });
 const rest=items.flatMap(x=>(x.community?.themes||[]).flatMap((t:any)=>{
  const links=(x.community.samples||[]).filter((s:any)=>t.refs?.includes(s.id)&&!used.has(s.url)).map((s:any)=>({...s,platform:x.source}));
  if(!links.length)return [];links.forEach((s:any)=>used.add(s.url));
  return [{title:t.title,summary:t.evidenceLevel==='title_only'&&!links.every((l:any)=>l.linkKind==='topic_search')?'这个话题进入了平台热榜；目前仅取得标题，点击下方原帖了解详情。':t.summary,opinions:(t.commentObservations||[]).map((o:any)=>({text:o.summary,evidence:o.citations||[]})),links,date:x.community.observedAt}];
 }));
 return [...main,...rest];
}

export function Social({items,overview,en,loading,query}:{items:any[];overview:any;en:boolean;loading:boolean;query:string}){
 const [platform,filter]=useState(''),[count,more]=useState(10);
 const t=(z:string,e:string)=>en?e:z;
 const all=socialStories(items,overview);
 const platforms=Array.from(new Set<string>(all.flatMap(s=>s.links.map((l:any)=>l.platform))));
 const list=all.filter(s=>(!platform||s.links.some((l:any)=>l.platform===platform))&&(!query||JSON.stringify(s).toLowerCase().includes(query.toLowerCase())));
 return <section className="kb">
 <div className="kb-pills">{['',...platforms].map(p=><button key={p} aria-pressed={p===platform} onClick={()=>{filter(p);more(10);}}>{p||t('全部话题','All topics')}</button>)}</div>
 <p className="kb-note">{t('点击标题下的链接查看原帖。X 趋势指向话题搜索，只有取得具体评论和出处时才归纳观点。','Open posts below. X trends link to search, not sampled posts. Only comments with source links inform viewpoints. AI summaries are in Chinese.')}</p>
 {loading?<p>{t('读取话题…','Loading topics…')}</p>:!list.length?<div className="kb-box">{t('该时段没有可核对的匹配话题，试试更长时段。','No matching topics. Try a wider date range.')}</div>:null}
 {list.slice(0,count).map((s,i)=><article className="kb-box" key={s.title+i}>
 <small>{[...new Set(s.links.map((l:any)=>l.platform))].join(' / ')} · {new Date(s.date).toLocaleString(en?'en-GB':'zh-CN')}</small>
 <h2>{s.title}</h2><p>{s.summary}</p>
 {s.links.map((l:any,j:number)=><div key={l.url+j} className="kb-line"><span>{l.platform}
 {l.trendRank?' #'+l.trendRank:''}{l.posts!=null?' · '+l.posts+t(' 帖',' posts'):''}{l.views!=null?' · '+l.views+t(' 浏览',' views'):''}{l.likes!=null?' · '+l.likes+t(' 赞',' likes'):''}{l.comments!=null?' · '+l.comments+t(' 评论',' comments'):''}</span>
 <a target="_blank" rel="noreferrer" href={l.url}>{l.linkKind==='topic_search'?t('搜索话题','Topic search'):t('原帖','Original')} · {l.title} ↗</a></div>)}
 {!!s.opinions.length&&<h3>{t('评论中的观点','Sampled comments')}</h3>}
 {s.opinions.map((o:any,j:number)=><div key={j}><p>{o.text}</p>{o.evidence.map((e:any,k:number)=><blockquote key={k}><a href={e.url} target="_blank" rel="noreferrer">{e.quote} ↗</a>{e.likes!=null?' · '+e.likes+t(' 赞',' likes'):''}</blockquote>)}</div>)}</article>)}
 {count<list.length&&<button className="kb-btn" onClick={()=>more(n=>n+10)}>{t('更多话题','More topics')}</button>}</section>;
}
