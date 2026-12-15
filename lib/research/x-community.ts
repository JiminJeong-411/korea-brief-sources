import type {CommunitySample} from './community';
export const KOREA_WOEID=23424868;
export async function collectXTrends(source:any):Promise<CommunitySample[]>{
 const token=process.env.X_BEARER_TOKEN;
 if(!token)throw Object.assign(Error('未配置 X_BEARER_TOKEN；已跳过X韩国趋势'),{code:'NOT_CONFIGURED'});
 const u=new URL('https://api.x.com/2/trends/by/woeid/'+KOREA_WOEID);
 u.search=new URLSearchParams({max_trends:String(Math.min(50,source.max_items||20)),'trend.fields':'trend_name,tweet_count'}).toString();
 // One bounded metered request per collection; no automatic post searches or paid retry loop.
 const r=await fetch(u,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(20000),cache:'no-store'});
 if(!r.ok)throw Object.assign(Error('X趋势 HTTP '+r.status+'；核对接口权限及额度'),{status:r.status});
 const data=await r.json();if(!Array.isArray(data.data)||data.errors?.length)throw Error('X趋势返回错误或无有效数据');
 return normalizeXTrends(data.data,new Date().toISOString()).slice(0,source.max_items||20);
}
export function normalizeXTrends(rows:any[],now:string):CommunitySample[]{
 const seen=new Set<string>();return rows.flatMap((t:any,i:number)=>{
  const title=typeof t.trend_name==='string'?t.trend_name.trim():'';if(!title||seen.has(title))return [];seen.add(title);
  const count=t.tweet_count!==null&&t.tweet_count!==undefined&&Number.isFinite(Number(t.tweet_count))&&Number(t.tweet_count)>=0?Number(t.tweet_count):null;
  return [{id:i+1,title,url:'https://x.com/search?'+new URLSearchParams({q:title,src:'trend_click'}),excerpt:'',publishedAt:null,observedAt:now,views:null,comments:null,posts:count,trendRank:i+1,linkKind:'topic_search',sampleKind:'trend_name',heatBasis:'X官方韩国地区趋势快照；post count的统计时窗未指定，不代表24小时新增；未读取帖文或回复'}];
 });
}
