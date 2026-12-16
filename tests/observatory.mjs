// Run: node --import tsx tests/observatory.mjs · fixtures only, no external writes
import assert from 'node:assert/strict';
import {tag,selectSignals,comparison,toCSV} from '../lib/research/observatory.ts';
import {benchmarks,studies} from '../lib/research/studies.ts';
import {normalizeXTrends} from '../lib/research/x-community.ts';
import {validateDaily} from '../lib/research/daily.ts';
import {GET} from '../app/api/public/[...path]/route.ts';
import {SELECTION_VERSION} from '../lib/research/selection.ts';
const input={sources:[{ref:'1',excerpt:'Official release on production'}]};
const section={title:'消息',fact:'事实',implication:'影响',watch:'跟踪',english:{title:'Release',fact:'Update',implication:'Conditional',watch:'Next'},evidence:[{ref:'1',quote:'Official release'}]};
assert.equal(validateDaily({sections:[section]},input)[0].english.title,'Release');
assert.equal(validateDaily({sections:[{...section,evidence:[{ref:'1',quote:'Invented words'}]}]},input).length,0);
assert.equal(validateDaily({sections:[{...section,english:{}}]},input)[0].english,null);
const r=tag({title:'HYBE faces copyright lawsuit',terms:'',mentions:['hybe'],regions:['east-asia'],date:'2025-12-31T15:00:00Z',korea:72});
assert.equal(r.day,'2026-01-01');
assert.equal(selectSignals([r],{start:'2026-01-01',sector:'culture',risk:'ip',region:'east-asia',score:'70'}).length,1);
assert.equal(selectSignals([r],{end:'2025-12-31'}).length,0);
assert.equal(selectSignals([r],{company:'yg'}).length,0);
const f={profile:{financials:[{period:'2025-12',scope:'OFS',metrics:[{id:'revenue',current:'0',currency:'KRW'},{id:'operating_profit',current:'700',currency:'USD'}]}]}};
assert.equal(comparison(f,'2025-12','CFS').revenue,null);
assert.equal(comparison(f,'2025-09','OFS').revenue,null);
assert.equal(comparison(f,'2025-12','OFS').profit,null);
assert.equal(comparison(f,'2025-12','OFS').revenue,'0');
assert.match(toCSV([['=bad','a,b',null]]),/"'=bad","a,b",""/);
assert.ok(studies.every(s=>s.refs.length>=2&&s.refs.every(r=>new URL(r[1]).protocol==='https:')));
assert.equal(benchmarks.length,12);
assert.equal(benchmarks.filter(b=>b.year===2025).length,4);
assert.ok(benchmarks.every(b=>b.domestic<=b.sales&&b.domestic>0&&Number.isFinite(b.margin)));
assert.equal(benchmarks.find(b=>b.company==='YG'&&b.year===2024).margin.toFixed(1),'-5.6');
assert.equal(benchmarks.find(b=>b.company==='HYBE'&&b.year===2024).share.toFixed(1),'66.3');
const x=normalizeXTrends([{trend_name:'#서울',tweet_count:0},{trend_name:'#서울'}],r.day);
assert.equal(x.length,1);assert.equal(x[0].posts,0);assert.equal(new URL(x[0].url).searchParams.get('q'),'#서울');
console.log('PASS KST, filters, financial basis, research, CSV, X trend search');
process.env.NEXT_PUBLIC_SUPABASE_URL='https://test.invalid';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY='fixture';
const title='HYBE announces Korean music partnership';
let query;
global.fetch=async u=>{
 query=new URL(u).searchParams;
 return Response.json([1,2].map(id=>({raw_title:title,raw_url:'https://test'+id+'.invalid/music',id,source_site:'Source '+id,created_at:'2025-12-31T15:00:00Z',cluster_urls:[{english:{title:'New partnership for HYBE'},intelligence:{version:SELECTION_VERSION,importance:85,korea:74,category:'entertainment',importanceEvidence:title,importanceReason:'Major partnership'}}]})));
};
const read=(q)=>GET(new Request('https://test.invalid/api/public/data?'+q));
assert.equal((await read('before=2025-02-30')).status,400);
const data=await (await read('before=2026-01-01')).json();
assert.equal(query.get('created_at'),'lt.2026-01-01T15:00:00.000Z');
assert.equal(data.items.length,1);
assert.equal(data.items[0].articles,2);
assert.deepEqual(data.items[0].mentions,['hybe']);
assert.equal(data.items[0].titleEn,'New partnership for HYBE');
console.log('PASS real public projection: bounded cutoff, de-duplication, attribution, bilingual fields');

const {japanStudy}=await import('../lib/research/japan.ts');
const {smRows,groups,figures,sheets,totalMix,tour,lags,japanMarkdown}=await import('../lib/research/japan-data.ts');
for(const row of groups.filter(r=>r.year>=2023)){
 const b=benchmarks.find(b=>b.company===row.firm&&b.year===row.year);
 assert.equal(row.sales/(row.firm==='HYBE'?1000:1e6),b.sales);
 assert.equal(row.foreign,b.share);
 assert.equal(row.margin,b.margin);
}
assert.equal(groups.find(g=>g.firm==='HYBE'&&g.year===2021).foreign,null);
assert.ok(groups.every(g=>g.firm==='SM'||g.japan===null));
assert.equal(totalMix,398753);
assert.deepEqual(lags,[124,155,93,136,94,48]);
const retained=tour.filter(r=>!r.cancelled);
assert.deepEqual([new Set(retained.map(r=>r.place)).size,retained.length,retained.reduce((sum,r)=>sum+r.slots,0)],[9,17,24]);
const [a,b]=smRows.slice(-2);
assert.ok(b.japan>a.japan&&b.share<a.share&&b.foreignShare<a.foreignShare);
assert.equal((100*(b.japan-a.japan)/(b.sales-a.sales)).toFixed(1),'8.1');
for(const sheet of sheets)assert.ok(sheet.rows.every(row=>row.length===sheet.fields.length));
for(const lang of [0,1]){
 const body=japanStudy.sections.map(x=>x[2+lang]).join('\n');
 const refs=[...body.matchAll(/\[(\d+)\]/g)].map(m=>Number(m[1]));
 assert.deepEqual([...new Set(refs)].sort((a,b)=>a-b),japanStudy.refs.map((_,n)=>n+1));
 const md=japanMarkdown(!!lang);
 for(const c of figures(!!lang)){
  assert.ok(md.includes(c.title)&&md.includes(c.note));
  assert.ok(c.bars.every(row=>row.length===Math.max(1,c.legend.length)+1&&row.slice(1).every(n=>n===null||Number.isFinite(n))));
 }
}
console.log('PASS paper citations, figure exports, calendar, units and geographic coverage');
