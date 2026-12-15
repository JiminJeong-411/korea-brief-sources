// Read-only check; use the same parser and candidate timestamps as the collector.
import Parser from 'rss-parser';
import {readFileSync,appendFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync('lib/research/kr-candidates.json','utf8'));
const parser=new Parser();
function report(...args){
 console.log('KR_FEED',...args);
 if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,'- '+args.join(' ')+'\n');
}
async function check([id,url]){
 try{
 const res=await fetch(url,{headers:{'User-Agent':'KoreaBrief/1.0 (public news and community research)',Accept:'application/atom+xml,application/rss+xml,text/html;q=0.8,*/*;q=0.5'},signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error('HTTP '+res.status);
 const xml=await res.text();if(!/<(?:rss|feed|rdf:RDF)\b/i.test(xml))throw Error('not RSS');
 const feed=await parser.parseString(xml),valid=feed.items.filter(i=>i.title&&/^https?:\/\//i.test(i.link));
 const dates=valid.map(i=>Date.parse(i.isoDate||i.pubDate)).filter(Number.isFinite);
 const latest=dates.length?new Date(Math.max(...dates)).toISOString():'undated';
 report(id,'items',feed.items.length,'linked',valid.length,'recent',dates.filter(d=>d>Date.now()-30*86400000&&d<Date.now()+3600000).length,'latest',latest);
 }catch(e){report(id,'failed',e.message.split('\n')[0].slice(0,70));}
}
const entries=Object.entries(catalog);
for(let i=0;i<entries.length;i+=4)await Promise.allSettled(entries.slice(i,i+4).map(check));
