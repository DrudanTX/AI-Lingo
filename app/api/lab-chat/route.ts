import {GoogleGenAI} from '@google/genai';

export const runtime='nodejs';
const recent=new Map<string,{count:number;until:number}>();
export async function POST(request:Request){
 const origin=request.headers.get('origin');
 if(origin&&origin!==new URL(request.url).origin)return Response.json({error:'Invalid origin.'},{status:403});
 let body:any;
 try{const raw=await request.text();if(raw.length>12000)return Response.json({error:'Conversation is too long.'},{status:413});body=JSON.parse(raw)}catch{return Response.json({error:'Invalid request.'},{status:400})}
 const modes=['study-coach','research-planner','writing-coach'];
 if(!modes.includes(body?.mode)||!Array.isArray(body?.messages)||body.messages.length>12||body.messages.some((m:any)=>!['user','model'].includes(m?.role)||typeof m?.text!=='string'||m.text.length>1800))return Response.json({error:'Use a supported practice mode and messages under 1,800 characters.'},{status:400});
 const key=process.env.GEMINI_API_KEY;if(!key)return Response.json({error:'Gemini feedback is currently unavailable.'},{status:503});
 const client=request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim()||request.headers.get('x-forwarded-for')?.split(',')[0].trim()||'local';
 const now=Date.now();for(const [id,entry] of recent)if(entry.until<=now)recent.delete(id);const entry=recent.get(client)??{count:0,until:now+60000};if(entry.count>=12)return Response.json({error:'Practice chat is busy. Wait a minute and try again.'},{status:429});entry.count++;recent.set(client,entry);
 const instructions:Record<string,string>={
  'study-coach':'You are a supportive high-school study coach. Help the student understand a topic with hints, examples, and questions that prompt their own thinking. Do not complete homework or produce assignment-ready answers. Never request personal information. Clearly label uncertain factual claims and suggest checking class materials.',
  'research-planner':'You are a high-school research planning partner. Help narrow a question, identify what kinds of primary and credible sources to seek, and plan comparisons. Do not invent citations, URLs, or evidence. State that suggestions and claims require independent verification. Never request personal information.',
  'writing-coach':'You are a high-school writing coach. Give feedback on clarity, organization, and questions the student can consider. Do not write or rewrite a full assignment for submission. Encourage the student to keep their own voice and follow teacher rules. Never request personal information.'
 };
 try{
  const ai=new GoogleGenAI({apiKey:key});
  const contents=body.messages.map((message:any)=>({role:message.role==='model'?'model':'user',parts:[{text:message.text}]}));
  const result=await ai.models.generateContent({model:process.env.GEMINI_MODEL||'gemini-3.1-flash-lite',contents,config:{systemInstruction:instructions[body.mode],maxOutputTokens:500,temperature:.4}});
  return Response.json({text:result.text||'I could not form a response. Try rephrasing your request.'});
 }catch{return Response.json({error:'Gemini is unavailable right now. Try again shortly.'},{status:502})}
}
