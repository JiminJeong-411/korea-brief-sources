// Production-shaped stored records, both languages, no calls to external systems.
import assert from 'node:assert/strict';
import {eventRegions,regionId,REGION_IDS} from '../lib/research/regions.mjs';
import {GET} from '../app/api/public/[...path]/route.ts';
import {SELECTION_VERSION} from '../lib/research/selection.ts';
import {CLUSTER_VERSION} from '../lib/research/clustering.ts';
import {dailyEvidence} from '../lib/research/daily.ts';
const cases=[
 ['Instituto Nacional de Inteligência Artificial começa a funcionar em Recife','巴西国家人工智能研究所将于1月在累西腓开始运作','Veja também: China e Japão', [4]],
 ['Eleições no Brasil seguem dentro da normalidade','','News from the United States and China',[4]],
 ['Brazil signs trade deal with South Korea','巴西与韩国签署贸易协议','France was mentioned in passing',[0,4]],
 ['South East Asia trade talks resume','','',[1]],
 ['Vietnam and Japan expand trade','','',[0,1]],
 ['Papua New Guinea and Australia open talks','','',[6]],
 ['South African exports rise','','',[5]],
 ['Great Britain votes on tax rules','','',[2]],
 ['Seoul stocks jump on tech rally','','Oil prices fell in the Middle East',[0]],
 ['Saudi Arabia signs cooperation agreement with Canada','','',[3,7]],
 ['New plant to open','','SEOUL, Dec. 1 (Yonhap) -- Brazil approved construction. South Korea is watching.',[4]],
 ['Markets rebound','','No location identified. See also: China and the US',[]],
 ['News in South America and Latin America','','',[4]],
 ['What this decision means for us','','',[]],
 ['Japan plan worth US$4 billion','','',[0]],
 ['New Delhi summit in India','','Also read: Japan',[]],
 ['Cambodia plans to expand trade','','',[1]],
 ['U.S. and China reach agreement','','',[0,3]],
 ['미국과 한국, 반도체 투자 합의','','',[0,3]],
 ['法国宣布提高通行费','','',[2]],
 ['韩国媒体报道：巴西经济增长加速','','',[4]],
 ['东南亚出口增长','','',[1]],
 ['南美国家启动联合磋商','','',[4]],
 ['인도네시아 산업 수출 증가','','',[1]],
 ['Global technology symposium','全球科技研讨会','Brazil and China both participated.',[]],
 ['[Brazil] Olympic preparations','','',[4]],
 ['巴西与多个发展中国家商谈合作','','',[4]],
 ['[속보] 李대통령, 일본 총리와 회담','','',[0]],
 ['Gina Rinehart announces new plan','','',[6]],
 ['European Commission President von der Leyen meets Xi Jinping','','',[0,2]],
 ['Brasil: “Eu acredito na democracia”','','',[4]],
 ['According to the Korea Herald, Brazil approves new health programme','','',[4]],
 ['据韩联社报道，巴西再度降息','','',[4]],
 ['Al Ain prevail in AFC Champions League','','',[7]],
 ['Indian Premier League draw','','',[]],
 ['South African Premier League final','','',[5]],
 ['UEFA Champions League returns','','',[2]],
 ['The Korea Times reports Brazil inflation data','','',[4]],
 ['K-pop group Stray Kids to play Sydney','','',[0,6]],
 ['LG Innotek releases quarterly figures','','',[0]],
 ['Job openings climb twice as fast in Brazil','','',[4]],
 ['Nigerian conflict toll second only to Ukraine','','',[5]],
 ['한미팩트시트 관련 후속 협의','','',[0,3]],
 ['Compared with Japan, Brazilian production is accelerating','','',[4]],
 ['与美国相比，巴西市场仍在增长','','',[4]],
 ['Champions League preliminary draw','','',[]],
 ['Brazil inflation figures – The Korea Herald','','',[4]]
];
for(const [raw,translated,body,ids] of cases)assert.deepEqual(eventRegions(raw,translated,body),ids.map(i=>REGION_IDS[i]),raw);
assert.equal(regionId('br'),'south-america');
assert.equal(regionId('东亚'),'east-asia');
assert.equal(regionId('southeast-asia'),'southeast-asia');
console.log('PASS eight regions, multilingual titles, cross-border events and unrelated mentions');
process.env.NEXT_PUBLIC_SUPABASE_URL='https://example.org';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY='fixture';
const now=Date.parse('2026-12-15T06:00:00Z');
const anchor='https://example.org/news/1';
function article(id,raw,translated,relation,category='economy'){
 const url='https://example.org/news/'+id;
 const event=relation?{id:'evt-'+'a'.repeat(24),version:CLUSTER_VERSION,checked:true,method:'ai',anchorUrl:anchor,relation,coverageKind:relation==='context'?'background':'report'}:undefined;
 return {id,raw_title:raw,translated_title:translated,raw_url:url,region:'东亚、北美',source_site:'Korean publication',created_at:new Date(now-3600000).toISOString(),ai_summary:'한국 韩国企业可能会受影响。',cluster_urls:JSON.stringify([{url,regions:['east-asia'],excerpt:'See also: Japan, China, France.',event,intelligence:{version:SELECTION_VERSION,importance:87,korea:10,category,importanceEvidence:raw,importanceReason:'Major development of a national industry'}}])};
}
const news=[article(1,cases[0][0],cases[0][1],'same_event','technology'),article(2,'How China invested in artificial intelligence','中国人工智能产业回顾','context','technology'),article(3,cases[2][0],cases[2][1]),article(4,'Seoul introduces financial reform','首尔提出金融改革'),article(5,'Global growth outlook revised','全球增长预期调整')];
global.fetch=async()=>Response.json(news);
const read=async p=>(await GET(new Request('https://example.org/api/public/'+p))).json();
const feed=r=>read('feed?mode=stream&browse=1&region='+r);
const east=await feed('east-asia'),latam=await feed('south-america');
assert.deepEqual(east.browse_items.map(r=>r.id).sort(),[3,4]);
assert.deepEqual(latam.browse_items.map(r=>r.id).sort(),[1,3]);
assert.equal(latam.browse_items.find(r=>r.id===1).article_count,2);
assert.deepEqual(latam.browse_items.find(r=>r.id===1).regions,['south-america']);
assert.equal((await feed('east-asia&category=technology')).total,0);
assert.equal((await feed('north-america')).total,0);
assert.equal((await feed('other')).total,1);
assert.equal((await feed('unknown')).total,0);
const data=await read('data'),daily=dailyEvidence(news,'2026-12-15',now);
for(const id of REGION_IDS){
 const expected=data.items.filter(r=>r.regions.includes(id)).length;
 const regional=await feed(id);
 assert.equal(regional.total,expected);
 assert.equal(regional.regions.find(r=>r.id===id).count,expected);
 assert.equal(daily.coverage.regions[id],expected);
}
console.log('PASS stored tags overridden, clustering, categories, feed, dashboard and daily counts');
