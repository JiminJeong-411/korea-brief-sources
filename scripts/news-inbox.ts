type Query=(sql:string,args?:any[])=>Promise<{rows:any[];rowCount:number|null}>;
export async function prepare(query:Query){
 await query(`CREATE SCHEMA IF NOT EXISTS kb_private;
 REVOKE ALL ON SCHEMA kb_private FROM PUBLIC;
 CREATE TABLE IF NOT EXISTS kb_private.ai_usage(day date PRIMARY KEY,calls integer NOT NULL,micro bigint NOT NULL);
 CREATE TABLE IF NOT EXISTS kb_private.inbox(
   k text PRIMARY KEY,item jsonb NOT NULL,feed jsonb NOT NULL,
   received timestamptz DEFAULT now(),position integer,attempts integer DEFAULT 0,
   retry_at timestamptz DEFAULT now());
 REVOKE ALL ON kb_private.inbox,kb_private.ai_usage FROM PUBLIC;`);
}
type Entry={k:string;item:any;feed:any;position:number};
export function weave(fresh:Entry[],old:Entry[]){
 const out:Entry[]=[];
 let j=0;
 for(const entry of fresh){
   if(out.length%4===3&&j<old.length)out.push(old[j++]);
   out.push(entry);
 }
 return out.concat(old.slice(j));
}
export async function stage(query:Query,entries:Entry[]){
 const expired=await query("DELETE FROM kb_private.inbox WHERE received<now()-interval '30 days'");
 if(expired.rowCount)console.warn('::warning::超过30天的暂存候选已清理：'+expired.rowCount);
 const added=await query(`INSERT INTO kb_private.inbox(k,item,feed,position)
 SELECT k,item,feed,position FROM jsonb_to_recordset($1::jsonb)
 AS x(k text,item jsonb,feed jsonb,position integer)
 ON CONFLICT(k) DO NOTHING RETURNING k`,[JSON.stringify(entries)]);
 const ready=await query(`SELECT k,item,feed,position,received FROM kb_private.inbox
 WHERE retry_at<=now() ORDER BY attempts,received,position LIMIT 1000`);
 const keys=new Set(added.rows.map(r=>r.k));
 const seen=new Set<string>();
 const fresh=entries.filter(r=>keys.has(r.k)&&!seen.has(r.k)&&seen.add(r.k));
 console.log('候选暂存新增 '+fresh.length+' 条');
 return weave(fresh,ready.rows.filter(r=>!keys.has(r.k)));
}
export async function finish(query:Query,k:string,failed:boolean){
 if(failed)await query(`UPDATE kb_private.inbox SET attempts=attempts+1,
 retry_at=now()+least(24,attempts+1)*interval '1 hour' WHERE k=$1`,[k]);
 else await query('DELETE FROM kb_private.inbox WHERE k=$1',[k]);
}
