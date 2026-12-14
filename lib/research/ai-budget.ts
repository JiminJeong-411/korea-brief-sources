// Shared across every request (including network retries) in one pipeline process.
type Query = (sql:string, args?:any[])=>Promise<{rows:any[]}>;
const limit=(value:string|undefined,fallback:number)=>{
 const n=Number(value||fallback);
 if(!Number.isSafeInteger(n)||n<0||n>1000000)throw Error('AI 日限额须为 0–1000000 的整数');
 return n;
};
export const maxOutput=4096;
export class AiBudget {
 reason='';
 calls=0;
 private query:Query;
 constructor(query:Query){this.query=query;}
 stop(reason:string){
   if(!this.reason){
     this.reason=reason;
     console.warn('::warning title=Korea Brief AI::'+reason+'；待评新闻保留至后续采集');
   }
 }
 async check(key?:string){
   if(!key)return this.stop('缺少 DEEPSEEK_API_KEY');
   try{
     const res=await fetch('https://api.deepseek.com/user/balance',{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(10000)});
     if(!res.ok)return this.stop('余额检查 HTTP '+res.status);
     const value=await res.json();
     if(value.is_available!==true)this.stop(value.is_available===false?'DeepSeek 余额不足':'无法确认可用余额');
   }catch{this.stop('DeepSeek 余额查询失败');}
 }
 async reserve(prompt:string){
   if(this.reason)throw Error(this.reason);
   const calls=limit(process.env.AI_DAILY_CALLS,900);
   const cap=limit(process.env.AI_DAILY_FEN,1000)*10000;
   // Flash peak CNY per million tokens; reserve UTF-8 bytes + system/framing + capped output.
   const reserved=(Buffer.byteLength(prompt)+512)*2+maxOutput*8;
   const result=await this.query(`INSERT INTO kb_private.ai_usage AS u(day,calls,micro)
     SELECT (now() AT TIME ZONE 'Asia/Seoul')::date,1,$1::bigint WHERE $2::int>0 AND $1::bigint<=$3::bigint
     ON CONFLICT(day) DO UPDATE SET calls=u.calls+1,micro=u.micro+excluded.micro
     WHERE u.calls<$2 AND u.micro+excluded.micro<=$3 RETURNING day::text`,[reserved,calls,cap]).catch(e=>{this.stop('写入 AI 额度失败');throw e;});
   if(!result.rows.length){this.stop('达到每日 AI 次数或预计费用上限');throw Error(this.reason);}
   this.calls++;
   return {day:result.rows[0].day,reserved};
 }
 async settle(ticket:{day:string;reserved:number},usage:any){
   if(!Number.isSafeInteger(usage?.prompt_tokens)||!Number.isSafeInteger(usage?.completion_tokens)||usage.prompt_tokens<0||usage.completion_tokens<0)return;
   const actual=usage.prompt_tokens*2+usage.completion_tokens*8;
   await this.query('UPDATE kb_private.ai_usage SET micro=micro+$1 WHERE day=$2::date',[actual-ticket.reserved,ticket.day]);
 }
}
let active:AiBudget|undefined;
export function setBudget(b:AiBudget){active=b;}
export function getBudget(){return active;}
