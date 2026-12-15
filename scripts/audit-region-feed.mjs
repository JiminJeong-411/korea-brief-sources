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
// Print public headlines for spot checks of cross-border and local stories.
for(const r of rows.filter(r=>/巴西|圣保罗|里约热内卢|bra[sz]il|são paulo|rio de janeiro|브라질/i.test(r.title+' '+r.original))){
 console.log('BRAZIL',r.id,r.regions.join(','),r.title.slice(0,85));
}

const eastern=rows.filter(r=>r.regions.includes('east-asia'));
for(const r of eastern)console.log('EAST',r.id,r.regions.join(','),r.title.slice(0,85));
for(const r of rows.filter(r=>r.regions.length>1&&!r.regions.includes('east-asia')))console.log('MULTI',r.id,r.regions.join(','),r.title.slice(0,85));
for(const region of ['east-asia','south-america','north-america']){
 const recent=await read('feed?mode=stream&browse=1&days=7&archive=1&region='+region);
 console.log('RECENT',region,recent.total,recent.history?.archive?'archive':'last week');
 assert.ok(recent.browse_items.every(x=>x.regions.includes(region)));
 for(const r of recent.browse_items.filter(r=>/巴西|bra[sz]il|브라질/i.test(r.title)))console.log('SAMPLE',region,r.id,r.title.slice(0,80));
}
const br=rows.find(r=>/巴西国家人工智能研究所/.test(r.title));
if(br)assert.deepEqual(br.regions,['south-america']);
console.log('PASS publication checks');
