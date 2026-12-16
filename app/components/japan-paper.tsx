'use client';

import {download,toCSV} from '@/lib/research/observatory';
import {japanStudy} from '@/lib/research/japan';
import {figures,revision,sheets} from '@/lib/research/japan-data';

const file='KoreaBrief-Japan-'+revision;
export function PaperData({en}:{en:boolean}){
 const t=(z:string,e:string)=>en?e:z;
 const csv=(idx:number)=>{
  const s=sheets[idx];
  download(file+'-'+s.name+'.csv',toCSV([s.fields,...s.rows]),'text/csv');
 };
 const names=en?['Milestones','RIAJ series','RIAJ 2025','Tour dates','JYP shows','Group financials','HYBE 2021','SM Japan','Album exports','References']:['项目时间线','日本历史序列','日本 2025','巡演日历','JYP 演出','集团财务','HYBE 2021','SM 日本','专辑出口','参考文献'];
 return <div className="kb-screen jp-tools" id="jp-top">
  <div className="jp-meta"><strong>{t('研究底稿','Research data')}</strong>
   <button onClick={()=>download(file+'.json',JSON.stringify({revision,sheets},null,2),'application/json')}>{t('完整数据','All data')} JSON ↓</button>
  </div>
  <p className="kb-note">{t('2000–2025 年案例 · 2026 年补充观察。主文与图表使用固定资料，页末的 90 天跟踪单独更新。','Cases from 2000–2025 with a 2026 supplement. The rolling 90-day appendix updates separately.')}</p>
  <details><summary>{t('分表下载','Individual tables')} · CSV × {sheets.length}</summary>
   <div className="jp-files">{sheets.map((s,n)=><button key={s.name} onClick={()=>csv(n)}>{names[n]} ↓</button>)}</div>
   <p className="kb-note">{t('ref 对应文末编号，空值表示缺失或不可比。m 为百万，金额单位逐表列示。','ref links to numbered references. Blanks are missing or not comparable. m = million. Units are in each table.')}</p>
  </details>
  <nav aria-label={t('专题目录','Contents')}>
   {japanStudy.sections.map((s,n)=><a key={n} href={'#jp-'+n}>{s[Number(en)]}</a>)}
   <a href="#jp-refs">{t('参考资料','References')} · {japanStudy.refs.length}</a>
   <a href="#jp-monitor">{t('附录 · 自动跟踪','Appendix · Live monitor')}</a>
  </nav>
 </div>;
}

export function PaperFigures({en,section}:{en:boolean;section:number}){
 return <>{figures(en).map((c,n)=>{
  if(c.section!==section)return null;
  const scale=c.limit??Math.max(1,...c.bars.flatMap(([, ...ns])=>ns.map(v=>v??0)));
  const header=[c.unit,...(c.legend.length?c.legend:[en?'Value':'数值'])];
  return <figure className="jp-chart" key={c.title}>
   <figcaption><small>{en?'FIG. ':'图 '}0{n+1}　/　{c.unit}</small><strong>{c.title}</strong></figcaption>
   {c.legend.length>0&&<div className="jp-key">{c.legend.map((s,k)=><span key={s}><i className={'jp-ink-'+k}/>{s}</span>)}</div>}
   <div className="jp-plot">{c.bars.map(([label,...values])=><div key={label}>
    <span>{label}</span><div>{values.map((v,k)=><div key={k}>
     <span className="jp-track"><i className={'jp-ink-'+k} style={{width:100*(v??0)/scale+'%'}}/></span>
     <b><span className="sr-only">{c.legend[k]} </span>{v==null?'—':Number(v.toFixed(2))}</b>
    </div>)}</div>
   </div>)}</div>
   <div className="jp-foot"><small>{c.note} {c.refs.map(r=><a key={r} href={japanStudy.refs[r-1][1]} target="_blank" rel="noreferrer">[{r}]</a>)}</small>
    <button className="kb-screen" onClick={()=>download(file+'-fig'+(n+1)+'.csv',toCSV([header,...c.bars]),'text/csv')}>CSV ↓</button></div>
  </figure>;
 })}</>;
}
