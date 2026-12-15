import {benchmarks,studies} from './studies';
import {comparison,fiscalLabel,type Signal} from './observatory';
import {koreaDay} from './records';

type Pair=[string,string];
type Design={axes:[Pair,Pair];context:RegExp;patterns:[RegExp,RegExp];limit:Pair;next:Pair};
const designs:Record<string,Design>={
 resilience:{
  axes:[['海外业务','Overseas activity'],['成本与盈利','Costs and earnings']],
  context:/.*/,patterns:[/海外|全球|世界巡演|해외|글로벌|월드투어|global|overseas|world tour/i,/利润|成本|收益|盈利|业绩|실적|영업익|영업이익|비용|margin|profit|costs?|earnings/i],
  limit:['演出时点、艺人阵容和一次性费用都可能改变利润率。新闻中的海外活动不能替代分地区收入。','Tour schedules, artist mix and exceptional costs may move margins. Overseas activity in headlines cannot substitute for sales by geography.'],
  next:['下一份年报同时核对海外营收、演出成本与营业利润，分开看规模增长和利润率变化。','Check overseas revenue, touring costs and operating income together in the next annual report. Separate scale from profitability.']
 },
 japan:{
  axes:[['演出与发行','Shows and releases'],['本地组织与合作','Local operations']],
  context:/日本|东京|大阪|東京|일본|도쿄|오사카|japan|tokyo|osaka/i,
  patterns:[/tour|concert|release|album|巡演|演唱|公演|发行|专辑|演出|투어|공연|콘서트|앨범/i,/subsidiary|venture|locali[sz]|joint production|audition|partnership|当地|本地|合资|子公司|签约|选秀|合作|현지|법인|합작|오디션/i],
  limit:['场馆与发行消息更容易被报道。合作公告本身不能证明韩国公司掌握了日本团队或版权。','Performances and releases attract publicity. Even a partnership announcement does not establish control of a Japanese team or its rights.'],
  next:['对照当地子公司的持股、雇员和制作署名，检验巡演之后是否留下长期制作能力。','Compare ownership, staffing and production credits at local subsidiaries after a tour ends.']
 },
 markets:{
  axes:[['中国市场','China'],['其他海外市场','Other named markets']],
  context:/.*/,patterns:[/中国|北京|上海|중국|베이징|china|chinese|beijing|shanghai/i,/日本|美国|欧洲|东南亚|泰国|일본|미국|유럽|동남아|japan|\bu\.?s\.?\b|america|europe|thailand|southeast asia/i],
  limit:['不同市场的报道数不等于收入份额。一场跨国巡演也可能同时落入两组。','Story counts are not revenue shares. A tour may appear in both groups.'],
  next:['分别查验已落地的演出场次、发行合同和分地区收入，再判断市场集中度是否下降。','Compare completed shows, distribution contracts and geographic sales before inferring lower market concentration.']
 },
 platforms:{
  axes:[['Weverse','Weverse'],['bubble','bubble']],
  context:/.*/,patterns:[/weverse|위버스/i,/\bbubble\b|디어유|버블|DearU|泡泡/i],
  limit:['活跃用户与付费订阅不是同一口径，多位艺人的订阅也不一定代表多个用户。','Active users and subscriptions differ. One person may pay for multiple artists.'],
  next:['对照同一季度的付费转化率、续订率与艺人分成，再比较两种平台的商业价值。','Compare conversion, renewals and artist payments for the same quarter before drawing a business conclusion.']
 },
 autos:{
  axes:[['贸易与关税','Trade and tariffs'],['美国生产','US production']],
  context:/美国|美方|在美|佐治亚|미국|조지아|미주|america|\bu\.?s\.?\b|united states|georgia/i,
  patterns:[/tariff|trade|duty|关税|贸易|관세|무역/i,/plant|manufactur|production|factory|工厂|生产|产能|本土化|공장|생산/i],
  limit:['扩产也可能源于车型周期或既定投资，公告日期不能充当实际投产日期。','Model cycles and earlier investment plans may also explain capacity changes. Announcement dates are not production dates.'],
  next:['把工厂实际投产日期与关税生效日对齐，核对同车型的美国本地生产占比。','Align plant start dates with tariff effective dates and compare US production shares within models.']
 },
 rules:{
  axes:[['政策约束','Policy constraints'],['投资与布局','Investment decisions']],
  context:/.*/,patterns:[/tariff|restriction|regulat|subsid|export control|政策|关税|补贴|监管|出口管制|규제|정책|관세|보조금/i,/invest|plant|capacity|factory|relocat|投资|扩产|建厂|迁移|투자|공장|증설/i],
  limit:['不同产业可能受完全不同的法规影响。两类标题同时出现不能证明企业决策由特定政策造成。','Companies face different rules across industries. Co-coverage cannot show that a specific policy triggered a decision.'],
  next:['以政策正式生效日期为界，逐家核对项目承诺、资本开支和投产时间。','Compare commitments, capital spending and commissioning dates firm by firm around each effective date.']
 }
};
export type Study=typeof studies[number];
export type Source={id:string;url:string;date:string;publisher:string;title:Pair;quote:string;group:number[]};
export type Update={signature:string;at:string;model:string;reading:Pair;alternative:Pair;watch:Pair;refs:string[];sources:Source[]};
export type Editions=Record<string,Update[]>;
const validLink=(s:string)=>/^https?:\/\/[^/]+/i.test(s);
const text=(r:Signal)=>[r.terms,r.title,r.titleEn].join(' ');
const fixed=(v:number)=>v.toFixed(1);
function panel(){
 let rise=0,lower=0;
 for(const current of benchmarks){
  const prior=benchmarks.find(b=>b.company===current.company&&b.year===current.year-1);
  if(prior&&current.share>prior.share){rise++;if(current.margin<prior.margin)lower++;}
 }
 return [rise,lower];
}

export function studyWindow(study:Study,events:Signal[],companies:any[],now=Date.now()){
 const design=designs[study.id];
 const end=koreaDay(now),start=koreaDay(now-89*86400000),seen=new Set<string>();
 const hits:Source[]=[];
 const sorted=events.filter(r=>validLink(r.url)&&Number.isFinite(Date.parse(r.date))).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 for(const r of sorted){
  const date=koreaDay(Date.parse(r.date)),value=text(r);
  if(date<start||date>end||seen.has(r.url)||!design.context.test(value))continue;
  if(!r.mentions.some(id=>study.firms.includes(id))&&!(study.id==='platforms'&&/weverse|위버스|디어유|DearU|버블|bubble.{0,15}(fan|artist)/i.test(value)))continue;
  const group=design.patterns.flatMap((re,k)=>re.test(value)?[k]:[]);
  if(!group.length)continue;
  seen.add(r.url);
  hits.push({id:'N'+(hits.length+1),date,url:r.url,publisher:r.source,title:[r.title,r.titleEn||r.title],quote:(r.original||r.terms||r.title).slice(0,250),group});
 }
 const counts=design.axes.map((_,k)=>hits.filter(h=>h.group.includes(k)).length);
 const firms=companies.filter(c=>study.firms.includes(c.id));
 const periods=[...new Set<string>(firms.flatMap(c=>(c.profile?.financials||[]).filter((f:any)=>f.scope==='CFS').map((f:any)=>f.period)))].sort().reverse();
 const sets=periods.map(p=>firms.map(c=>comparison(c,p,'CFS')).filter(r=>validLink(r.url)&&Number.isFinite(r.margin)&&Number(r.revenue)>0));
 const comparable=sets.find(group=>group.length>=2)||sets.find(group=>group.length)||[];
 const period=comparable.length?fiscalLabel(comparable[0].period):'';
 const filings:Source[]=comparable.map((r,k)=>{
  const margin=fixed(r.margin)+'%',amount=(Number(r.revenue)/1e9).toFixed(1);
  const info=r.company+' · '+period+' CFS · ';
  const original=info+'Revenue KRW '+amount+' bn · Operating margin '+margin;
  return {id:'F'+(k+1),url:r.url,date:r.date?.slice(0,10)||'',publisher:'DART',title:[info+'营收 '+amount+' 十亿韩元 · 营业利润率 '+margin,original],quote:original,group:[]};
 });
 const [left,right]=counts,[x,y]=design.axes;
 let result:Pair=hits.length?[
  '过去 90 天可见样本中，'+hits.length+' 个事件符合本专题条件。涉及“'+x[0]+'”的有 '+left+' 个，涉及“'+y[0]+'”的有 '+right+' 个，两组重叠 '+(left+right-hits.length)+' 个。',
  'Of '+hits.length+' matching events in the observed 90-day window, '+left+' concern '+x[1].toLowerCase()+', '+right+' concern '+y[1].toLowerCase()+' and '+(left+right-hits.length)+' appear in both groups.'
 ]:['本期未匹配到能直接回答问题的报道。以下判断以已列出的原始文件为限。','No matching reports in this window. The analysis below rests on the listed documents.'];
 if(study.id==='resilience'){
  const [rise,lower]=panel();
  result=['四家公司 2023–2025 年相邻财年对照中，海外占比上升的 '+rise+' 次里，有 '+lower+' 次营业利润率反而下降。海外扩张本身并不能保证利润率改善。','Across four companies in FY2023–25, margins fell in '+lower+' of '+rise+' year-to-year comparisons with a rising overseas share. Expansion alone did not guarantee better margins.'];
 }
 if(study.id==='japan'&&!hits.length){
  result=['本期未匹配到新的相关报道。集团合并报表仅供参考，不能替代日本市场数据。','No matching reports in this window. Group filings provide context, not a measure of activity in Japan.'];
 }
 if(study.id!=='japan'&&comparable.length>=2){
  const values=comparable.map(c=>Number(c.margin));
  const range=fixed(Math.max(...values)-Math.min(...values));
  result[0]+=' '+period+' 可比的 '+values.length+' 家企业合并营业利润率相差 '+range+' 个百分点，属于公司整体口径。';
  result[1]+=' In '+period+', consolidated operating margins span '+range+' percentage points across '+values.length+' companies. This is a group-wide measure.';
 }
 return {design,start,end,counts,hits,filings,period,result};
}
