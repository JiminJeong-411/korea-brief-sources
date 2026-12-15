'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {studies,benchmarks} from '@/lib/research/studies';
import {japanSales,change} from '@/lib/research/japan';
import {studyWindow,type Editions,type Update,type Source} from '@/lib/research/study-engine';
import {koreaDay} from '@/lib/research/records';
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


function Sources({sources,en}:{sources:Source[];en:boolean}){
 return <>{sources.map(x=><div key={x.id} className="kb-line">
  <span>{x.id} · {x.publisher} · {x.date}</span>
  <a target="_blank" rel="noreferrer" href={x.url}>{x.title[Number(en)]} ↗</a>
 </div>)}</>;
}
function Interpretation({edition,en}:{edition:Update;en:boolean}){
 const i=Number(en);
 return <div className="study-reading">
  <small>AI · {edition.model} / {koreaDay(Date.parse(edition.at))} KST</small>
  <p>{edition.reading[i]}</p>
  <p><strong>{en?'Alternative interpretation: ':'另一种解释：'}</strong>{edition.alternative[i]}</p>
  <p><strong>{en?'Indicator to watch: ':'验证指标：'}</strong>{edition.watch[i]}</p>
  <details><summary>{en?'Evidence for this edition':'本期引用依据'} · {edition.sources.length}</summary><Sources sources={edition.sources} en={en}/></details>
 </div>;
}

function JapanComparison({en,url}:{en:boolean;url:string}){
 const t=(z:string,e:string)=>en?e:z;
 const data=[
  {name:t('日本收入','Japan'),values:japanSales.map(r=>(r.japan/1e6).toFixed(2)),growth:change.japan},
  {name:t('合并收入','Group'),values:japanSales.map(r=>(r.total/1e6).toFixed(2)),growth:change.total}
 ];
 const exportSales=()=>download('SM-Japan-FY2024-25.csv',toCSV([
  ['FY','Japan (KRW thousand)','Group (KRW thousand)','Japan / group (%)','Filing'],
  ...japanSales.map(r=>[r.year,r.japan,r.total,r.share,url])
 ]),'text/csv');
 return <figure className="jp-comparison">
  <figcaption className="kb-row"><strong>{t('SM 娱乐 · 日本与集团收入','SM Entertainment · Japan vs group')}</strong>
   <button className="kb-btn kb-screen" onClick={exportSales}>{t('下载底稿','Source data')} ↓ CSV</button>
  </figcaption>
  <div className="jp-bars">
   {data.map(row=><div key={row.name}><span>{row.name}</span><span><i style={{width:100*row.growth/Math.max(...data.map(x=>x.growth))+'%'}}/></span><b>+{fmt(row.growth)}%</b></div>)}
  </div>
  <table aria-label={t('收入与日本市场占比','Sales and the share from Japan')}>
   <thead><tr><th scope="col">{t('十亿韩元','KRW bn')}</th>{japanSales.map(r=><th scope="col" key={r.year}>{r.year}</th>)}<th scope="col">{t('同比','YoY')}</th></tr></thead>
   <tbody>{data.map(row=><tr key={row.name}><th scope="row">{row.name}</th>{row.values.map((v,n)=><td key={n}>{v}</td>)}<td>+{fmt(row.growth)}%</td></tr>)}
    <tr><th scope="row">{t('日本占比','Share')}</th>{japanSales.map(r=><td key={r.year}>{fmt(r.share)}%</td>)}<td>{fmt(change.points)} pp</td></tr>
   </tbody>
  </table>
  <small>{t('条形长度表示收入同比增速。pp 为百分点。按原始千韩元计算。','Bars show year-on-year growth. pp = percentage points. Computed before rounding.')} <a href={url} target="_blank" rel="noreferrer">KRX [9] ↗</a></small>
 </figure>;
}

function ArticleBody({s,en}:{s:Paper;en:boolean}){
 const i=Number(en);
 function cite(text:string){
  return text.split(/(\[\d+\])/g).map((part,k)=>{
   const ref=/^\[(\d+)\]$/.exec(part);
   const source=ref&&s.refs[Number(ref[1])-1];
   return source?<sup key={k}><a aria-label={part+' '+source[0]} title={source[0]} href={source[1]} target="_blank" rel="noreferrer">{part}</a></sup>:part;
  });
 }
 return <>
  {s.sections.map((a,n)=><section key={a[0]}>
   <h2>{a[i]}</h2>
   {s.id==='japan'&&n===5&&<JapanComparison en={en} url={s.refs[8][1]}/>}
   {a[2+i].split('\n\n').map((p,k)=><p key={k}>{cite(p)}</p>)}
   {s.id==='resilience'&&n===1&&<Geography en={en}/>}
  </section>)}
  <h2>{en?'References':'出处与复核'}</h2>
  {s.refs.map(([name,url],n)=><p className="study-ref" key={url}><a href={url} target="_blank" rel="noreferrer">[{n+1}] {name} ↗</a></p>)}
 </>;
}

export function Studies({en,params,firms,records,notice,history,ready,failed}:{en:boolean;params:string;firms:any[];records:Signal[];notice:ReactNode;history:Editions;ready:boolean;failed:boolean}){
 const t=(z:string,e:string)=>en?e:z;
 const query=new URLSearchParams(params),s=studies.find(a=>a.id===query.get('study'));
 const lang=en?'en':'zh',i=Number(en);
 const [copied,copy]=useState('');
 const edition=(a:Paper)=>editions.find(e=>e.id===a.id&&e.language===lang);
 const badge=t('自动跟踪 · AI 辅助','Automated · AI-assisted');
 const feature=t('专题特写 · 日本市场进入策略','Feature · Entering Japan');
 const unavailable=failed?<p role="alert">{t('暂时无法读取历史解读。','Past editions are temporarily unavailable.')}</p>:null;
 if(!s)return <>
 <div className="kb-row"><h2>{t('研究追踪','Research monitor')}</h2><a href={link('briefs',en)}>{t('单条新闻的 AI 影响简报','AI impact briefs')} →</a></div>
 <p className="kb-note">{t('按近 90 天可见事件和可比财报自动计算。材料发生变化才生成新解读，各期保留引用。','Computed from observed events in the past 90 days and comparable filings. New interpretations are generated only when the evidence changes.')}</p>
 {unavailable}
 <div className="kb-grid study-list">{[...studies].sort((a,b)=>Number(b.id==='japan')-Number(a.id==='japan')).map((a,n)=>{
 const current=studyWindow(a,records,firms),issue=history[a.id]?.[0];
 return <article key={a.id} className={a.id==='japan'?'kb-box jp-feature':'kb-box'}>
 <small>0{n+1} / {a.id==='japan'?feature:badge}{a.id!=='japan'&&issue?' · '+koreaDay(Date.parse(issue.at)):''}</small>
 <h2><a href={link('research',en,{study:a.id})}>{a.title[i]} ↗</a></h2>
 <p>{a.id!=='japan'&&ready&&(current.hits.length||a.id==='resilience')?current.result[i]:a.lead[i]}</p>
 <div className="kb-row"><small>{a.id==='japan'?a.refs.length+t(' 份原始资料 · 财务底稿',' primary sources · Financial data'):ready?current.hits.length+' '+t('个事件','events')+' · '+current.filings.length+' '+t('份财报','filings'):t('正在核对资料','Matching sources')}</small>
 <a href={link('research',en,{study:a.id})}>{t('阅读专题','Read study')} →</a></div>
 </article>;
 })}</div>{notice}</>;
 const published=edition(s),[issue,...older]=history[s.id]||[];
 const {start,end,result,hits,design,counts,filings,period}=studyWindow(s,records,firms);
 const sources=[...hits,...filings];
 const labels=design.axes.map((a,n)=>a[i]+': '+counts[n]).join(' · ');
 const line=(x:Source)=>[x.id,x.date,x.publisher,x.title[i],x.url].join(' ');
 const note=[badge,start+' — '+end+' KST',labels,result[i],design.limit[i],design.next[i],
  ...(issue?['AI · '+issue.model+' · '+issue.at,issue.reading[i],issue.alternative[i],issue.watch[i],...issue.sources.map(line)]:[]),
  ...sources.map(line)].join('\n\n');
 const file='KoreaBrief-'+s.id+'-'+end;
 return <><div className="kb-pills kb-screen"><a href={link('research',en)}>← {t('所有专题','All studies')}</a>
 <button onClick={()=>window.print()}>{t('打印 / 保存 PDF','Print / PDF')}</button>
 <button disabled={!ready} onClick={()=>download(file+'.md',draft(s,en)+'\n\n## '+t('自动跟踪','Automated findings')+'\n\n'+note,'text/markdown')}>Markdown ↓</button>
 <button disabled={!ready||!sources.length} onClick={()=>download(file+'.csv',toCSV([['Ref','KST / Filing date','Source','Title','Evidence',...design.axes.map(x=>x[1]),'URL'],...sources.map(x=>[x.id,x.date,x.publisher,x.title[i],x.quote,...design.axes.map((_,k)=>x.group.length?Number(x.group.includes(k)):'—'),x.url])]),'text/csv')}>{t('证据','Evidence')} CSV ↓</button>
 <button onClick={async()=>{try{await navigator.clipboard.writeText(location.href);copy(t('已复制','Copied'));}catch{copy(location.href);}}}>{copied||t('复制链接','Copy link')}</button>
 <a href={link('data',en,{sector:s.sector})}>{t('行业看板','Dashboard')}</a></div>
 <article className="kb-paper"><small>KOREA BRIEF / {s.id==='japan'?feature+' · 2026-12-15 · '+t('AI 辅助撰写','AI-assisted'):badge}</small>
 <h1>{s.title[i]}</h1>
 <p className="kb-lead">{s.lead[i]}</p>
 {s.id==='japan'&&<><ArticleBody s={s} en={en}/><div className="study-background"><small>{t('附录 · 自动跟踪','Appendix · Live monitor')}</small></div></>}
 {ready&&<section className="study-focus">
 <small>{start} — {end} KST · {t('事件观察窗口','Event window')}</small>
 <h2>{s.id==='japan'?t('近期市场动态','Recent market activity'):t('本期发现','Findings')}</h2><p>{result[i]}</p>
 <div className="study-metrics">{[...design.axes.map(a=>a[i]),t('合并财报','CFS filings')].map((name,k)=><div key={k}><small>{name}</small><strong>{counts[k]??filings.length}</strong></div>)}</div>
 <p><strong>{t('解释边界：','Limit: ')}</strong>{design.limit[i]}</p>
 <p><strong>{t('下一个验证点：','Next test: ')}</strong>{design.next[i]}</p>
 <details><summary>{t('匹配事件与财报','Evidence ledger')} · {hits.length} + {filings.length} {period&&' / '+period}</summary>
 <p className="kb-note">{t('在已收录事件中按企业、主题和市场关键词匹配，多组可以重叠。以最新可比合并报表作背景，若没有同期间对照则仅列单份。','Matches use firm, topic and market terms. Groups may overlap. Latest comparable consolidated filings provide context, or one filing if no pair exists.')}</p>
 <Sources sources={sources} en={en}/></details></section>}
 {notice}{unavailable}
 {issue&&<><h2>{t('最近一期 AI 解读','Latest AI interpretation')}</h2><Interpretation edition={issue} en={en}/>
 {older.length>0&&<details><summary>{t('往期解读','Previous editions')} · {older.length}</summary>{older.map(o=><Interpretation key={o.at} en={en} edition={o}/>)}</details>}</>}
 {published&&<section><h2>{t('署名研究','Reviewed research')}</h2><p>{published.by} · {published.date}</p><p style={{whiteSpace:'pre-wrap'}}>{published.body}</p></section>}
 {s.id!=='japan'&&<><div className="study-background"><small>{t('研究背景与方法 · 固定参考资料','Background and methods · fixed references')}</small></div>
 <ArticleBody s={s} en={en}/></>}
 </article>
 <details className="kb-box kb-screen"><summary>{t('个人笔记（可选）','Optional personal notebook')}</summary><Notebook key={s.id+lang} s={s} en={en} evidence={ready?note:''}/></details>
 </>;
}
