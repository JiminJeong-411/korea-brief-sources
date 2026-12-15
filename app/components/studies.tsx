'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {studies,benchmarks} from '@/lib/research/studies';
import reviewed from '@/lib/research/reviewed.json';
import {comparison,download,link,toCSV,type Signal} from '@/lib/research/observatory';

const fmt=(n:number)=>n.toFixed(1);
export function Geography({en}:{en:boolean}){
 const t=(z:string,e:string)=>en?e:z;
 return <section id="markets" className="kb-box">
 <div className="kb-row"><h2>{t('海外收入与经营表现','Sales abroad and performance')}</h2>
 <button className="kb-btn" onClick={()=>download('KoreaBrief-labels-2023-25.csv',toCSV([['Firm','FY','Revenue KRW bn','Domestic KRW bn','Operating profit KRW bn','Non-domestic %','Operating margin %','Filing'],...benchmarks.map(r=>Object.values(r))]),'text/csv')}>CSV ↓</button></div>
 <p className="kb-note">{t('固定研究样本 · 合并报表 · 十亿韩元 · 从年报地区销售与损益数据计算，不随新闻筛选变化。','Fixed panel · consolidated KRW bn · annual geographic and income disclosures, independent of news filters.')}</p>
 <div className="kb-compare">{['HYBE','SM','JYP','YG'].map(firm=>{
 const cases=benchmarks.filter(b=>b.company===firm);
 return <div key={firm}><strong>{firm}</strong>
 {cases.map(b=><div className="kb-pair" key={b.year}>
 <small>{b.year}</small>
 <span><i style={{width:b.share+'%'}}/>{fmt(b.share)}%</span>
 <span><i style={{width:Math.abs(b.margin)+'%',background:b.margin<0?'repeating-linear-gradient(45deg,#333 0 1px,#eee 1px 3px)':'#aaa'}}/>{fmt(b.margin)}%</span>
 </div>)}</div>;
 })}</div>
 <p className="kb-note">{t('每年上行：海外占比。下行：营业利润率，斜纹表示亏损。两行使用相同的百分比刻度。','For each year: non-domestic share above, operating margin below. Hatching marks a loss. Both use the same percentage scale.')}</p>
 <div className="kb-scroll"><table><thead><tr>{(en?['Firm','FY','Sales','Domestic','Op. profit','Abroad*','Margin']:['企业','财年','营收','韩国收入','营业利润','海外占比*','营业利润率']).map(n=><th key={n}>{n}</th>)}</tr></thead>
 <tbody>{benchmarks.map(r=><tr key={r.company+r.year}><td><a target="_blank" rel="noreferrer" href={r.url}>{r.company} ↗</a></td><td>{r.year}</td><td>{fmt(r.sales)}</td><td>{fmt(r.domestic)}</td><td>{fmt(r.operating)}</td>
 <td><span className="kb-meter"><i style={{width:r.share+'%'}}/></span>{fmt(r.share)}%</td><td>{fmt(r.margin)}%</td></tr>)}</tbody></table></div>
 <p className="kb-note">{t('* (营收 − 韩国收入) / 营收；营业利润率 = 营业利润 / 营收。总收入中非本土部分是 FSTS 的近似指标。YG 按出口；其他企业按地区销售。2025 年报及比较栏，JYP 的 2023 年数据取上年年报。财年与地理口径请点公司名复核。','* (Sales − domestic) / sales, a proxy for foreign sales to total sales. Margin = operating profit / sales. YG uses exports. FY2025 statements and comparative columns; FY2024 filing for JYP’s 2023 figures. Follow company names for source tables.')}</p><p className="kb-note"><a href="https://kind.krx.co.kr/external/2025/03/17/000723/20250317003160/11011.htm" target="_blank" rel="noreferrer">JYP · KRX FY2024 ↗</a> · <a href="https://financialfilings.com/filings/jyp-entertainment-corporation/annual-report/2026/32972856/" target="_blank" rel="noreferrer">{t('JYP 2025 年报文本副本','JYP FY2025 · text mirror')} ↗</a></p></section>;
}

type Paper=typeof studies[number];
type Edition={id:string;language:string;by:string;date:string;body:string;reviewed:boolean};
const editions=(reviewed as Edition[]).filter(x=>x.reviewed===true&&x.by?.trim()&&/^20\d\d-\d\d-\d\d$/.test(x.date)&&x.body?.trim());
function draft(s:Paper,en:boolean){
 const i=Number(en);
 return [s.title[i],s.lead[i],...s.sections.map(a=>'## '+a[i]+'\n'+a[2+i]),'## '+(en?'Sources':'来源'),...s.refs.map(([name,url],n)=>'['+(n+1)+'] '+name+' '+url)].join('\n\n');
}

function Notebook({s,en,evidence}:{s:Paper;en:boolean;evidence:string}){
 const language=en?'en':'zh',key='kb-notes:'+s.id+':'+language;
 const [body,set]=useState(draft(s,en)),[warn,warning]=useState(false),[by,author]=useState(''),[verified,review]=useState(false);
 const t=(z:string,e:string)=>en?e:z;
 useEffect(()=>{try{set(localStorage.getItem(key)||draft(s,en));}catch{warning(true);}},[key,en,s]);
 function save(value:string){set(value);review(false);try{localStorage.setItem(key,value);}catch{warning(true);}}
 const title='KoreaBrief-'+s.id+'-'+language;
 const packet={id:s.id,language,body,by:by.trim(),reviewed:verified,date:new Date().toISOString().slice(0,10)};
 return <div className="kb-box"><h2>{t('本地研究笔记','Personal notebook')}</h2>
 <p>{t('仅保存在本浏览器。编辑、导入和导出均不会在站点公开发布。','Saved in this browser only. Editing, importing or exporting does not publish anything.')}</p>
 {warn&&<p role="alert">{t('存储不可用或文件无法读取，请下载备份。','Storage unavailable or file invalid. Download a backup.')}</p>}
 <textarea aria-label="Draft" value={body} onChange={e=>save(e.target.value)} rows={15}/>
 <div className="kb-pills">
 <button disabled={!evidence||body.includes(evidence)} onClick={()=>save(body+'\n\n## '+t('待核对资料','Evidence to verify')+'\n'+evidence)}>{t('插入本次资料','Insert evidence')}</button>
 <button onClick={()=>download(title+'.md',body,'text/markdown')}>Markdown ↓</button>
 <button onClick={()=>download(title+'.json',JSON.stringify({...packet,reviewed:false},null,2),'application/json')}>JSON ↓</button>
 <label>{t('载入备份','Restore draft')} <input type="file" accept=".json" onChange={async e=>{
 const f=e.target.files?.[0];if(!f)return;
 try{const j=JSON.parse(await f.text());if(j.id!==s.id||j.language!==language||typeof j.body!=='string')throw Error();if(confirm(t('覆盖本地笔记？','Replace local notes?')))save(j.body);}catch{warning(true);}
 }}/></label></div>
 <details><summary>{t('作者审阅与交稿','Prepare an author review')}</summary>
 <p>{t('须由作者核对原始文件、改写论证并署名。站点只从维护者合入的审阅记录发布作者版本。','Check primary documents, revise the analysis and sign your work. Only maintainer-accepted records can become a published edition.')}</p>
 <input type="text" aria-label="Byline" placeholder={t('作者署名','Byline')} value={by} onChange={e=>author(e.target.value)}/>
 <label><input type="checkbox" checked={verified} onChange={e=>review(e.target.checked)}/> {t('我已查证来源并对文中观点负责','I checked the sources and take responsibility for this text.')}</label>
 <button className="kb-btn" disabled={!verified||!by.trim()||body.trim().length<150||body===draft(s,en)} onClick={()=>download(title+'-review.json',JSON.stringify(packet,null,2),'application/json')}>{t('导出审阅稿','Export reviewed copy')}</button>
 </details></div>;
}

export function Studies({en,params,firms,records,notice}:{en:boolean;params:string;firms:any[];records:Signal[];notice:ReactNode}){
 const t=(z:string,e:string)=>en?e:z;
 const query=new URLSearchParams(params),s=studies.find(a=>a.id===query.get('study'));
 const lang=en?'en':'zh',i=Number(en);
 const [market,filter]=useState(''),[copied,copy]=useState('');
 const edition=(a:Paper)=>editions.find(e=>e.id===a.id&&e.language===lang);
 const badge=(a:Paper)=>edition(a)?t('作者研究 · 已审核','Author research · reviewed'):t('AI 辅助草稿 · 待作者审核','AI-assisted draft · awaiting review');
 if(!s)return <>
 <div className="kb-row"><h2>{t('专题工作稿','Working papers')}</h2><a href={link('briefs',en)}>{t('单条新闻的 AI 影响简报','AI impact briefs')} →</a></div>
 {studies.map((a,n)=><article key={a.id} className="kb-box">
 <small>{String(n+1).padStart(2,'0')} / {n<2?'WORKING PAPER':'RESEARCH NOTE'} · {badge(a)}</small>
 <h2><a href={link('research',en,{study:a.id})}>{a.title[i]} ↗</a></h2><p>{a.lead[i]}</p>
 <div className="kb-row"><small>{a.refs.length} {t('条参考资料','references')}</small><a href={link('industry',en,{sector:a.sector})}>{t('查看行业','Sector')} →</a></div>
 </article>)}</>;
 const published=edition(s);
 const related=records.filter(x=>x.mentions.some(id=>s.firms.includes(id))&&(!market||[x.title,x.terms,x.titleEn].join(' ').toLowerCase().includes(market.toLowerCase()))).slice(0,10);
 const filings=firms.filter(c=>s.firms.includes(c.id)).flatMap(c=>(c.profile?.financials||[]).slice(0,2).map((f:any)=>comparison(c,f.period,f.scope)));
 const lines=[...related.map(x=>x.date.slice(0,10)+' · '+(en?x.titleEn:x.title)+' · '+x.source+' '+x.url),
 ...filings.map(f=>[f.company,f.period,f.scope,'KRW',t('营收','Sales'),f.revenue??'—',t('营业利润','Op profit'),f.profit??'—',f.url].join(' '))];
 const evidence=lines.join('\n');
 return <><div className="kb-pills kb-screen"><a href={link('research',en)}>← {t('所有专题','All studies')}</a>
 <button onClick={()=>window.print()}>{t('打印 / 保存 PDF','Print / PDF')}</button>
 <button onClick={async()=>{try{await navigator.clipboard.writeText(location.href);copy(t('已复制','Copied'));}catch{copy(location.href);}}}>{copied||t('复制链接','Copy link')}</button>
 <a href={link('data',en,{sector:s.sector})}>{t('查看数据','Explore data')}</a></div>
 <article className="kb-paper"><small>KOREA BRIEF / {badge(s)}</small>
 <h1>{s.title[i]}</h1>
 {published?<><p>{published.by} · {published.date}</p><p style={{whiteSpace:'pre-wrap'}}>{published.body}</p></>:<>
 <p className="kb-lead">{s.lead[i]}</p>
 {s.sections.map((a,n)=><section key={a[0]}><h2>{a[i]}</h2><p>{a[2+i]}</p>{s.id==='resilience'&&n===1&&<Geography en={en}/>}</section>)}
 <h2>{t('出处与复核','References')}</h2>
 {s.refs.map(([name,url],n)=><p key={url}><a href={url} target="_blank" rel="noreferrer">[{n+1}] {name} ↗</a></p>)}
 </>}</article>

 <div className="kb-screen"><details className="kb-box"><summary>{t('持续跟踪 · 新资料不自动改变正文','Follow-up sources · excluded from the paper')} ({lines.length})</summary>
 {notice}<input type="search" placeholder={t('在公司新闻中筛选市场或关键词','Filter company headlines')} aria-label="Market" value={market} onChange={e=>filter(e.target.value)}/>
 <div className="kb-pills">{firms.filter(f=>s.firms.includes(f.id)).map(f=><a key={f.id} href={link('companies',en,{company:f.id})}>{f.name_en}</a>)}</div>
 {lines.map((l,n)=><p key={n}><a href={l.slice(l.lastIndexOf(' ')+1)} target="_blank" rel="noreferrer">{l.slice(0,l.lastIndexOf(' '))} ↗</a></p>)}</details>
 <details className="kb-box"><summary>{t('用本文和最新资料建立个人笔记','Start a personal research notebook')}</summary><Notebook key={s.id+lang} s={s} en={en} evidence={evidence}/></details></div>
 </>;
}
