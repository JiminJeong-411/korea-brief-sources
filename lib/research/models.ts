export const models={
 deepseek:{name:'DeepSeek',id:'deepseek-flash',endpoint:'https://api.deepseek.com/chat/completions',input:2,output:8},
 gemini:{name:'Gemini',id:'gemini-3.1-flash-lite',endpoint:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',input:2,output:12}
} as const;
export type Provider=keyof typeof models;
export function keyFor(p:Provider){return (p==='deepseek'?process.env.DEEPSEEK_API_KEY:process.env.GEMINI_API_KEY)?.trim();}
export function routes(study=false):Provider[]{
 const mode=process.env.AI_PROVIDER?.trim().toLowerCase()||'auto';
 if(mode!=='auto'&&mode!=='gemini'&&mode!=='deepseek')throw Error('AI_PROVIDER 应为 auto / deepseek / gemini');
 const order:Provider[]=mode==='auto'?(study?['gemini','deepseek']:['deepseek','gemini']):[mode];
 return order.filter(p=>keyFor(p));
}
