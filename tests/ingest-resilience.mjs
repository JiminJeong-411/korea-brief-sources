// Run with npx tsx tests/ingest-resilience.mjs (isolated process, no network).
import assert from 'node:assert/strict';
const {AiBudget,setBudget}=await import('../lib/research/ai-budget.ts');
const {requestJSON}=await import('../lib/research/ai.ts');
const {stage,finish}=await import('../scripts/news-inbox.ts');
process.env.DEEPSEEK_API_KEY='fixture';
let calls=0;
const b=new AiBudget(async()=>({rows:[{day:'2026-12-14'}]}));setBudget(b);
global.fetch=async()=>Response.json({is_available:false});
await b.check('fixture');assert(b.reason);
global.fetch=async()=>{calls++;return new Response(null,{status:402})};
await assert.rejects(requestJSON('test'));assert.equal(calls,0);
const c=new AiBudget(async()=>({rows:[{day:'2026-12-14'}]}));setBudget(c);
for(let i=0;i<300;i++)await assert.rejects(requestJSON('test'),/402/);
assert.equal(calls,1);
const d=new AiBudget(async()=>({rows:[]}));setBudget(d);
await assert.rejects(requestJSON('budget'));assert.equal(calls,1);
console.log('PASS zero balance, 402 circuit, limit');
const inbox=new Map();
const db=async(sql,[json]=[])=>{
 let rows=[];
 if(sql.startsWith('INSERT'))for(const row of JSON.parse(json)){if(!inbox.has(row.k)){inbox.set(row.k,row);rows.push(row);}}
 if(sql.startsWith('SELECT'))rows=[...inbox.values()];
 if(sql.startsWith('DELETE')&&json)inbox.delete(json);
 return {rows,rowCount:rows.length};
};
const entries=(a)=>a.map(k=>({k,item:{title:k},feed:{}}));
await stage(db,entries(['a','b','a']));
const q=await stage(db,entries(['b','c','d','e','f']));
assert.deepEqual(q.map(r=>r.k),['c','d','e','a','f','b']);
await finish(db,'a',false);await finish(db,'b',true);
assert(!inbox.has('a')&&inbox.has('b'));
console.log('PASS duplicate suppression, recovery and retention');
const {GET}=await import('../app/api/public/[...path]/route.ts');
const {SELECTION_VERSION}=await import('../lib/research/selection.ts');
process.env.NEXT_PUBLIC_SUPABASE_URL='https://example.org';process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY='test';
let age=44;
const title='Korea announces new supply chain strategy';
global.fetch=async()=>Response.json([{raw_title:title,raw_url:'https://example.org/news',source_site:'Source',id:1,created_at:new Date(Date.now()-age*86400000).toISOString(),cluster_urls:[{intelligence:{version:SELECTION_VERSION,importance:86,korea:80,importanceEvidence:title,importanceReason:'a major public policy announcement',category:'economy'}}]}]);
const feed=async(p)=>(await GET(new Request('https://example.org/api/public/feed?mode=stream&fresh=1&'+p))).json();
assert.equal((await feed('days=7')).total,0);
const past=await feed('days=7&archive=1');
assert.equal(past.total,1);assert(past.history.archive);
assert.equal((await feed('days=1&archive=1')).total,0);
assert.equal((await feed('days=7&archive=1&q=Korea')).total,0);
age=1;const current=await feed('days=7&archive=1');
assert.equal(current.total,1);assert(!current.history.archive);
console.log('PASS strict dates, history opt-in, search and fresh feed')
