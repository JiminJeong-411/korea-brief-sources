import {koreaDay} from './records';

export const sectors=[
 {id:'culture',zh:'文化与 K-pop',en:'Culture & K-pop',ids:['hybe','sm','jyp','yg','cj-enm'],terms:/K[- ]?pop|韩流|巡演|演唱会|经纪公司|音乐版权|케이팝|월드투어|콘서트|한류|Weverse|Billboard|music label/i},
 {id:'chips',zh:'半导体',en:'Semiconductors',ids:['samsung','sk-hynix'],terms:/HBM\d*|DRAM|NAND|\bchips?\b|semiconductor|芯片|半导体|반도체|파운드리/i},
 {id:'cars',zh:'汽车',en:'Automotive',ids:['hyundai-motor','kia'],terms:/\bEVs?\b|automaker|auto tariffs?|electric vehicles?|车企|汽车|电动车|자동차|전기차/i},
 {id:'batteries',zh:'动力电池',en:'Batteries',ids:['lg-energy','samsung-sdi'],terms:/batter(?:y|ies)|电池|储能|배터리|이차전지/i},
 {id:'platforms',zh:'平台与 AI',en:'Platforms & AI',ids:['naver','kakao'],terms:/artificial intelligence|\bAI\b|ChatGPT|generative AI|人工智能|大模型|인공지능|生成式|平台监管/i}
];
export const risks=[
 {id:'trade',zh:'贸易与准入',en:'Trade & access',terms:/tariff|quota|trade barrier|export control|关税|出口管制|관세|수출규제/i},
 {id:'regulation',zh:'监管与诉讼',en:'Regulation & lawsuits',terms:/regulat|lawsuit|antitrust|监管|反垄断|诉讼|법원|소송|규제/i},
 {id:'supply',zh:'供应与产能',en:'Supply & capacity',terms:/supply chain|shortage|capacity|供应链|短缺|产能|공급망|부족/i},
 {id:'ip',zh:'版权与合约',en:'Rights & contracts',terms:/copyright|license|licensing|contract|royalt|版权|授权|合约|계약|저작권/i}
];
export type Signal={id:string|number;date:string;basis:string;title:string;titleEn:string;terms:string;original?:string;korea:number;importance:number;source:string;url:string;category:string;regions:string[];mentions:string[];articles:number};
export function tag(r:Signal){
 const text=[r.title,r.terms].join(' ');
 return {...r,day:r.date&&Number.isFinite(Date.parse(r.date))?koreaDay(Date.parse(r.date)):'',
  sectors:sectors.filter(s=>s.terms.test(text)||s.ids.some(id=>r.mentions.includes(id))).map(s=>s.id),
  risks:risks.filter(s=>s.terms.test(text)).map(s=>s.id)};
}
export function selectSignals(rows:ReturnType<typeof tag>[],filter:Record<string,string>){
 const {start,end,sector,company,region,risk,keyword,score}=filter;
 return rows.filter(r=>r.day&&(!start||r.day>=start)&&(!end||r.day<=end)&&(!sector||r.sectors.includes(sector))
  &&(!company||r.mentions.includes(company))&&(!region||r.regions.includes(region))&&(!risk||r.risks.includes(risk))
  &&(!score||r.korea>=Number(score))&&(!keyword||[r.title,r.titleEn,r.terms].join(' ').toLowerCase().includes(keyword.trim().toLowerCase())));
}

export function comparison(c:any,period:string,scope:string){
 const f=c.profile?.financials?.find((x:any)=>x.period===period&&x.scope===scope);
 const metric=(id:string)=>f?.metrics.find((x:any)=>x.id===id&&x.currency==='KRW'&&x.current!=null);
 const revenue=metric('revenue'),profit=metric('operating_profit'),assets=metric('assets'),liabilities=metric('liabilities');
 return {company:c.name_en,id:c.id,period,scope,revenue:revenue?.current??null,profit:profit?.current??null,
  margin:revenue&&profit?f.operating_margin:null,growth:revenue?.yoy??null,
  debt:assets&&liabilities&&Number(assets.current)>0?Math.round(Number(liabilities.current)/Number(assets.current)*1000)/10:null,
  date:f?.disclosed_at||'',url:f?.url||''};
}
export function fiscalLabel(period:string){
 const [y,m]=period.split('-');
 return !m?'—':m==='12'?'FY '+y:y+' Q'+Number(m)/3;
}
export function toCSV(rows:unknown[][]){
 return '\uFEFF'+rows.map(r=>r.map(x=>{
  const s=String(x??'');
  const safe=typeof x==='string'&&/^\s*[=+@-]/.test(s)&&!/^-\d+(\.\d+)?$/.test(s)?"'"+s:s;
  return '"'+safe.replace(/"/g,'""')+'"';
 }).join(',')).join('\r\n');
}
export function download(name:string,content:string,type:string){
 const url=URL.createObjectURL(new Blob([content],{type}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
export function link(view:string,en:boolean,params:Record<string,string>={}){
 return '/?'+new URLSearchParams({view,...params,lang:en?'en':'zh'});
}
export function fmtAmount(v:string|null){return v==null?'—':(Number(v)/1e9).toLocaleString('en',{maximumFractionDigits:2});}
export function pct(v:number|null){return v==null?'—':v+'%';}
