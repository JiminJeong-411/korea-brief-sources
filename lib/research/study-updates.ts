import {createHash} from 'node:crypto';
import {getBudget} from './ai-budget';
import {requestModel} from './ai';
import {studies} from './studies';
import {studyWindow,type Source,type Update,type Editions} from './study-engine';
import type {Signal} from './observatory';

function identity(source:Source){
 return source.publisher==='DART'?'DART:'+source.quote.split(' · ')[0]:new URL(source.url).hostname.replace(/^(www|m)\./,'');
}
export function validateUpdate(value:any,sources:Source[]){
 if(!Array.isArray(value?.evidence))return null;
 const valid=new Map<string,Source>();
 for(const e of value.evidence){
  const match=sources.find(s=>s.id===e?.id);
  if(!match||typeof e.quote!=='string'||e.quote.trim().length<5||!match.quote.includes(e.quote.trim()))return null;
  valid.set(match.id,match);
 }
 const cited=[...valid.values()];
 if(new Set(cited.map(identity)).size<2)return null;
 const numbers=new Set(cited.flatMap(s=>s.quote.match(/\d+(?:\.\d+)?%?/g)||[]));
 for(const key of ['reading','alternative','watch']){
  const pair=value[key];
  if(!Array.isArray(pair)||pair.length!==2||!/[\u4e00-\u9fff]/.test(pair[0])||!/[a-z]{3}/i.test(pair[1]))return null;
  for(const text of pair){
   if(typeof text!=='string'||text.trim().length<8||text.length>520||/https?:\/\/|\[\d+\]/i.test(text))return null;
   if((text.match(/\d+(?:\.\d+)?%?/g)||[]).some(n=>!numbers.has(n)))return null;
  }
 }
 return {reading:value.reading,alternative:value.alternative,watch:value.watch,refs:[...valid.keys()],sources:cited};
}
export async function updateStudies(events:Signal[],firms:any[],previous:Editions={},now=Date.now()){
 const editions={...previous};
 let updated=0,invalid=0;
 for(const study of studies){
  if(getBudget()?.reason)break;
  const {hits,filings,design}=studyWindow(study,events,firms,now);
  if(study.id==='japan'&&!hits.length)continue;
  const sources=[...hits.slice(0,8),...filings];
  if(new Set(sources.map(identity)).size<2)continue;
  const history=previous[study.id]||[];
  const signature=createHash('sha256').update(JSON.stringify(['study-1',study.title,sources.map(s=>[s.url,s.quote,s.date])])).digest('hex');
  if(history[0]?.signature===signature)continue;
  const rows=sources.map(({id,quote,date,publisher})=>({id,quote,date,publisher}));
  try{
   const {json,model}=await requestModel([
    '为 Korea Brief 专题写一则可核查的短评。问题：'+study.title[0],
    '只根据所给标题及结构化披露；标题不是全文，财报为集团口径。无相关标题时只比较企业经营表现，说明无法验证专题中的具体机制。不得编造原因、预测、主张已证明因果或引用未给出的事实。不要引入数字或参考编号。',
    '先给出具体比较与可能影响，再给一个竞争性解释和一项能区分两种解释的可查指标。限制：'+design.limit[0],
    '返回 JSON：{"reading":["中文解读","English interpretation"],"alternative":["其他解释","Alternative"],"watch":["核验指标","Next test"],"evidence":[{"id":"F1","quote":"逐字摘录"}]}。每段中文40至100字，英文意思对应。至少引用两家不同机构或不同公司披露，每条摘录必须出自对应 quote。',
    JSON.stringify(rows)
   ].join('\n'),true);
   const verified=validateUpdate(json,sources);
   if(!verified)throw Error('来源、文本或数值校验未通过');
   const edition:Update={...verified,signature,at:new Date(now).toISOString(),model};
   editions[study.id]=[edition,...history].slice(0,4);
   updated++;
  }catch(e:any){invalid++;console.warn('专题 '+study.id+' 保留上期：'+String(e.message).slice(0,130));}
 }
 return {editions,updated,invalid};
}
