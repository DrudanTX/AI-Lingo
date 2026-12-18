export const MAX_RESPONSE = 2000;
export type Evaluation = {score:number; status:'correct'|'partially correct'|'incorrect'; criteria:{name:string;score:number}[]; strengths:string; missing:string; suggestions:string; example:string};
export const rubrics:Record<string,string[]> = {
 'what-is-ai':['Identifies an AI tool','Explains its function'],
 'machine-learning':['Relevant training examples','Variety and relevance'],
 'how-ai-learns':['Explains testing on unseen data','Explains reliability'],
 'generative-ai':['Clear task','Topic and audience','Specific output format'],
 algorithms:['Ordered actionable steps','Completeness'],
 models:['Relevant listening data','Connection to recommendations'],
 data:['Specific survey bias','Effect on representation'],
 prompts:['Clear task','Relevant context','Specific constraints and format'],
 tokens:['Explains context limits','Connects length to model processing'],
 'prompt-engineering':['Clear research task','Context and specificity','Source labeling and output format'],
 'ai-for-studying':['Concrete self-check','Independent understanding'],
 'ai-for-research':['Practical verification steps','Credible evidence and source checks'],
 'fact-checking':['Source verification','Evidence and context'],
 bias:['Specific biased dataset','Plausible harm'],
 hallucinations:['Verifies citation independently','Avoids relying on unverified claims'],
 privacy:['Two distinct safeguards','Practical relevance'],
 copyright:['Credits sources','Discloses AI assistance appropriately'],
 'academic-integrity':['Transparent AI use','Follows assignment rules and preserves own work'],
};
export function localMatch(value:string, accepted:string[]):boolean {
 const normalize=(s:string)=>s.normalize('NFKC').toLowerCase().trim().replace(/[.!?]+$/u,'').replace(/\s+/gu,' ');
 return accepted.some(answer=>normalize(answer)===normalize(value));
}
export function parseEvaluation(raw:string,names:string[]):Evaluation {
 const v=JSON.parse(raw); const score=(n:unknown)=>typeof n==='number' && Number.isInteger(n) && n>=0 && n<=100;
 if(!v || !Array.isArray(v.scores) || v.scores.length!==names.length || !v.scores.every(score)) throw Error('Invalid rubric scores');
 for(const key of ['strengths','missing','suggestions','example']) if(typeof v[key]!=='string'||!v[key].trim()||v[key].length>800) throw Error('Invalid feedback');
 const overall=Math.round(v.scores.reduce((a:number,b:number)=>a+b,0)/names.length);
 return {score:overall,status:overall>=80?'correct':overall>=40?'partially correct':'incorrect',criteria:names.map((name,i)=>({name,score:v.scores[i]})),strengths:v.strengths,missing:v.missing,suggestions:v.suggestions,example:v.example};
}
