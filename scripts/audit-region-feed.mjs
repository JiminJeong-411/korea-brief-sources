// Optional read-only smoke test against the deployed public APIs. No credentials.
import assert from 'node:assert/strict';
import {REGION_IDS} from '../lib/research/regions.mjs';
const site='https://korea-brief-liuli.vercel.app';
async function read(path){
 const res=await fetch(site+'/api/public/'+path,{signal:AbortSignal.timeout(60000)});
 if(!res.ok)throw Error('public endpoint HTTP '+res.status);
 const data=await res.json();
 if(!data.success)throw Error('Public API unavailable');
 return data;
}
const rows=(await read('data')).items;
assert.ok(rows.length,'No published events to verify');
console.log('COUNTS',rows.length,'events;',rows.filter(x=>x.regions.length>1).length,'in multiple regions');
for(const x of rows){
 assert.ok(x.regions.every(id=>REGION_IDS.includes(id)));
 assert.equal(new Set(x.regions).size,x.regions.length);
}
const ids=list=>list.map(r=>String(r.id)).sort();
for(const region of [...REGION_IDS,'other']){
 const expected=rows.filter(x=>region==='other'?!x.regions.length:x.regions.includes(region));
 const feed=await read('feed?mode=stream&browse=1&region='+region);
 const actual=feed.browse_items;
 console.log('REGION',region,actual.length,'expected',expected.length);
 assert.equal(feed.total,expected.length);
 assert.deepEqual(ids(actual),ids(expected),'Different event lists for '+region);
 if(region!=='other')assert.equal(feed.regions.find(r=>r.id===region)?.count,expected.length);
}
console.log('PASS regional feed IDs, counts and dashboard agree');
// Optional keyword for manual spot checks, e.g. node scripts/audit-region-feed.mjs 巴西
const keyword=process.argv[2]?.toLowerCase();
if(keyword)for(const r of rows){
 if((r.title+' '+r.original).toLowerCase().includes(keyword))
  console.log('SAMPLE',r.id,r.regions.join(','),r.title.slice(0,85));
}
