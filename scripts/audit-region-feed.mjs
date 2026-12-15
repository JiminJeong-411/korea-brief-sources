// Read-only smoke check of published events. Never uses collector credentials.
const site='https://korea-brief-liuli.vercel.app';
async function read(path){
 const res=await fetch(site+'/api/public/'+path,{signal:AbortSignal.timeout(60000)});
 if(!res.ok)throw Error('public endpoint HTTP '+res.status);
 const data=await res.json();
 if(!data.success)throw Error('Public API unavailable');
 return data;
}
const [all,filtered]=await Promise.all([read('data'),read('feed?mode=stream&region=east-asia&browse=1')]);
const rows=all.items;
const east=rows.filter(x=>x.regions.includes('east-asia'));
const brazil=r=>/巴西|圣保罗|里约热内卢|bra[sz]il|são paulo|rio de janeiro|브라질/i.test(r.title+' '+r.terms);
const short=r=>[r.id,r.regions.join(','),r.title.slice(0,88)].join(' ');
const regional=filtered.browse_items||[];
const multi=rows.filter(x=>x.regions.length>1);
console.log('COUNTS',rows.length,east.length,regional.length,multi.length);
for(const r of rows.filter(brazil).slice(0,24))console.log('BRAZIL',short(r));
for(const r of east.filter(r=>r.regions.length>1).slice(0,32))console.log('MULTI',short(r));
for(const r of east.filter(r=>r.regions.length===1&&!/韩|朝鲜|日本|中国|华|港|香港|东京|日元|台湾|蒙古|首尔|北京|中日|日韩|中美|台北|中方|上海|三星/i.test(r.title)).slice(0,30))console.log('CHECK',short(r));
if(regional.some(r=>!r.regions.includes('east-asia')))throw Error('East Asia response leaked an unrelated region');

const {eventRegions,REGION_IDS}=await import('../lib/research/regions.mjs');
const fresh=rows.map(r=>({...r,regions:eventRegions(r.original,r.title)}));
const totals=list=>REGION_IDS.map(id=>id+':'+list.filter(x=>x.regions.includes(id)).length).join(' ');
console.log('PROJECT',totals(fresh));
for(const r of fresh.filter(x=>x.regions.length>1))console.log('OVERLAP',short(r));
for(const r of fresh.filter(x=>!x.regions.length))console.log('NO_HEADLINE',short(r));
for(const r of fresh.filter(brazil))console.log('BRAZIL_AFTER',short(r));
for(const r of fresh.filter(x=>x.regions.includes('east-asia')))console.log('EAST_AFTER',short(r));
