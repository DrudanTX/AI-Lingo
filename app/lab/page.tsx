'use client';
import {useMemo, useState} from 'react';
import Link from 'next/link';
import {ArrowRight, BookOpenCheck, Check, Clock3, ExternalLink, Lock, PenLine, RotateCcw, SearchCheck, ShieldCheck, Sparkles, Wrench} from 'lucide-react';
import {useStudent} from '../../lib/student';
import {labTools} from '../../lib/lab-tools';
import {MAX_RESPONSE, type Evaluation} from '../../lib/evaluation';
import {LabAIPractice} from '../../components/lab-ai-practice';
import {LabIllustration} from '../../components/lab-illustrations';
import './lab.css';

type PracticeMode='study-coach'|'research-planner'|'writing-coach';
type ChatMessage={role:'user'|'model';text:string};
type AuditResult={claims:string[];concerns:string[];verificationPlan:string[]};

export default function Lab(){
 const {recordAchievement,isUnlocked}=useStudent();
 const [task,setTask]=useState(''),[context,setContext]=useState(''),[format,setFormat]=useState('');
 const [fullPrompt,setFullPrompt]=useState('');
 const [grade,setGrade]=useState<Evaluation|null>(null),[gradeError,setGradeError]=useState(''),[grading,setGrading]=useState(false);
 const [mode,setMode]=useState<PracticeMode>('study-coach'),[chatInput,setChatInput]=useState(''),[chat,setChat]=useState<ChatMessage[]>([]),[chatBusy,setChatBusy]=useState(false),[chatError,setChatError]=useState('');
 const [auditText,setAuditText]=useState(''),[audit,setAudit]=useState<AuditResult|null>(null),[auditBusy,setAuditBusy]=useState(false),[auditError,setAuditError]=useState('');
 const [topic,setTopic]=useState(''),[minutes,setMinutes]=useState('25'),[studyGoal,setStudyGoal]=useState('Understand A Topic'),[plan,setPlan]=useState(false);
 const [startingKnowledge,setStartingKnowledge]=useState(''),[studyPrompt,setStudyPrompt]=useState(''),[aiTakeaway,setAiTakeaway]=useState(''),[teachBack,setTeachBack]=useState(''),[verifiedDetail,setVerifiedDetail]=useState(''),[studyDone,setStudyDone]=useState<string[]>([]);
 const [claim,setClaim]=useState(''),[sourceA,setSourceA]=useState(''),[sourceAUrl,setSourceAUrl]=useState(''),[sourceAFindings,setSourceAFindings]=useState(''),[sourceB,setSourceB]=useState(''),[sourceBUrl,setSourceBUrl]=useState(''),[sourceBFindings,setSourceBFindings]=useState(''),[confidence,setConfidence]=useState(''),[conclusion,setConclusion]=useState('');
 const studyProgress=studyDone.length;
 const builtPrompt=useMemo(()=>[
  task.trim()&&`Task: ${task.trim()}`,
  context.trim()&&`Context: ${context.trim()}`,
  format.trim()&&`Output: ${format.trim()}`,
 ].filter(Boolean).join('\n'),[task,context,format]);
 const gradePrompt=async()=>{
  if(!fullPrompt.trim()||grading)return;
  setGrading(true);setGrade(null);setGradeError('');
  try{
   const response=await fetch('/api/evaluate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'prompt-builder',response:fullPrompt.trim()}),signal:AbortSignal.timeout(18000)});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Feedback is unavailable.');
   setGrade(data as Evaluation);recordAchievement('lab-prompt');
  }catch(error){setGradeError(error instanceof Error?error.message:'Feedback is unavailable. Try again.');}
  finally{setGrading(false);}
 };
 const promptReady=Boolean(task.trim()&&context.trim()&&format.trim());
 const sendChat=async()=>{
  const message=chatInput.trim();if(!message||chatBusy)return;
  const next=[...chat,{role:'user' as const,text:message}];setChat(next);setChatInput('');setChatBusy(true);setChatError('');
  try{const response=await fetch('/api/lab-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,messages:next}),signal:AbortSignal.timeout(20000)});const data=await response.json();if(!response.ok)throw new Error(data.error||'Gemini is unavailable.');setChat(items=>[...items,{role:'model',text:data.text}]);}
  catch(error){setChatError(error instanceof Error?error.message:'Gemini is unavailable. Try again.');}
  finally{setChatBusy(false);}
 };
 const auditOutput=async()=>{if(!auditText.trim()||auditBusy)return;setAuditBusy(true);setAudit(null);setAuditError('');try{const response=await fetch('/api/lab-audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:auditText.trim()}),signal:AbortSignal.timeout(18000)});const data=await response.json();if(!response.ok)throw new Error(data.error||'Audit unavailable.');setAudit(data as AuditResult);}catch(error){setAuditError(error instanceof Error?error.message:'Gemini audit unavailable.');}finally{setAuditBusy(false);}};
 const locked=!isUnlocked('prompt-engineering');
 return <div className="lab-page">
  <h1 className="sr-only">AI Practice Lab</h1>
  <section id="prompt-builder" className="lab-tool-card lab-prompt-tool">
   <div className="lab-tool-heading"><span className="lab-tool-icon"><PenLine size={22}/></span><div><span>Unit 1 · Prompt Design</span><h2>Build And Review A Prompt</h2><p>Turn a school task into a clear prompt, then get advisory feedback from Gemini.</p></div><LabIllustration kind="prompt"/></div>
   <div className="lab-prompt-layout">
    <div className="lab-prompt-fields">
     <label>1. What should the AI do?<small>Describe one clear task.</small><input value={task} maxLength={250} onChange={e=>{setTask(e.target.value);setGrade(null)}} placeholder="Explain how photosynthesis works"/></label>
     <label>2. What context does it need?<small>Add audience, topic details, or limits.</small><input value={context} maxLength={250} onChange={e=>{setContext(e.target.value);setGrade(null)}} placeholder="For a grade 9 biology review; use simple language"/></label>
     <label>3. What should the output look like?<small>Choose a useful format or length.</small><input value={format} maxLength={250} onChange={e=>{setFormat(e.target.value);setGrade(null)}} placeholder="Five bullets and one real-world example"/></label>
    </div>
    <div className="lab-prompt-preview"><div className="lab-preview-heading"><span><Sparkles size={16}/> Prompt Draft</span><small>{promptReady?'3 of 3 details added':'Fill in all three details'}</small></div><pre>{builtPrompt||'Your structured prompt will appear here as you add the task, context, and output format.'}</pre></div>
   </div>
   <label className="lab-full-prompt">Your Full Prompt<textarea value={fullPrompt} maxLength={MAX_RESPONSE} onChange={e=>{setFullPrompt(e.target.value);setGrade(null)}} placeholder="Write the complete prompt you would actually give an AI tool. You can use the draft above or revise it in your own words."/><small>{fullPrompt.length} / {MAX_RESPONSE} characters</small></label>
   <div className="lab-submit-row"><p><ShieldCheck size={16}/> Use fictional context. Don’t include personal information or private schoolwork.</p><button className="btn" disabled={!promptReady||!fullPrompt.trim()||grading} onClick={gradePrompt}>{grading?'Gemini Is Reviewing…':'Get Gemini Feedback'} <ArrowRight size={16}/></button></div>
   {gradeError&&<p className="lab-error" role="alert">{gradeError}</p>}
   {grade&&<section className="lab-evaluation" aria-live="polite"><div className="lab-evaluation-score"><span>Gemini’s Advisory Review</span><strong>{grade.score}<small>/100</small></strong></div><div className="lab-rubric">{grade.criteria.map(item=><div key={item.name}><span>{item.name}</span><b>{item.score}/100</b><i><span style={{width:`${item.score}%`}}/></i></div>)}</div><div className="lab-feedback-grid"><p><b>Working Well</b>{grade.strengths}</p><p><b>Try Improving</b>{grade.suggestions}</p></div><p className="lab-advisory">Advisory feedback only. Review the prompt yourself and follow your teacher’s directions.</p><button className="lab-retry" onClick={()=>setGrade(null)}><RotateCcw size={14}/> Edit Prompt And Try Again</button></section>}
   {locked?<span className="lab-locked-lesson">Related Lesson · Prompt Engineering <span><Lock size={13}/> Locked</span></span>:<Link className="lab-related" href="/?lesson=prompt-engineering">Review Prompt Engineering <ArrowRight size={15}/></Link>}
  </section>

  <LabAIPractice />
  <div className="lab-tools-grid lab-retired-tools" aria-hidden="true">
   <section id="study-planner" className="lab-tool-card lab-small-tool"><div className="lab-tool-heading"><span className="lab-tool-icon green"><Clock3 size={21}/></span><div><span>Tool 2 · Active Learning</span><h2>Plan A Study Session</h2><p>Build a real AI-supported study workflow and record what you learn at each stage.</p></div></div>
    <label>Topic<input value={topic} onChange={e=>{setTopic(e.target.value);setPlan(false)}} placeholder="For example, cellular respiration"/></label>
    <label>What do you want to do?<select value={studyGoal} onChange={e=>setStudyGoal(e.target.value)}><option>Understand A Topic</option><option>Prepare For An Exam</option><option>Review A Difficult Concept</option></select></label>
    <label>Time available<select value={minutes} onChange={e=>setMinutes(e.target.value)}><option value="15">15 Minutes</option><option value="25">25 Minutes</option><option value="40">40 Minutes</option></select></label>
    <button className="btn secondary" disabled={!topic.trim()} onClick={()=>{setPlan(true);setStudyDone([])}}>Build My Session <ArrowRight size={15}/></button>
    {plan&&<div className="lab-workspace"><div className="lab-workspace-head"><div><span>Your {minutes}-Minute Workflow</span><h3>{studyGoal}: {topic}</h3></div><span>{studyProgress} / 4 Done</span></div><div className="lab-workflow-progress"><i style={{width:`${studyProgress*25}%`}}/></div>
     <article className="lab-work-step"><div><b>1. Recall Before AI</b><p>Write a few things you already know. This gives you a baseline to compare with the AI’s response.</p></div><textarea value={startingKnowledge} onChange={e=>setStartingKnowledge(e.target.value)} placeholder="What do I already know or find confusing?"/><button className="lab-step-done" disabled={!startingKnowledge.trim()} onClick={()=>setStudyDone(s=>s.includes('recall')?s:[...s,'recall'])}>{studyDone.includes('recall')?<><Check size={14}/> Done</>:'Mark Step Done'}</button></article>
     <article className="lab-work-step"><div><b>2. Ask AI For Help</b><p>Use a prompt that asks for support without asking it to do the assignment.</p></div><div className="lab-generated-prompt">“I’m studying {topic}. Give me a clear explanation for my level, then ask one question that checks my understanding. Don’t give me an assignment answer.”</div><button className="lab-step-done" onClick={()=>{const prompt=`I'm studying ${topic}. Give me a clear explanation for my level, then ask one question that checks my understanding. Don't give me an assignment answer.`;setStudyPrompt(prompt);void navigator.clipboard?.writeText(prompt)}}>{studyPrompt?'Copy Prompt Again':'Copy Study Prompt'}</button><label>What did the AI explain?<textarea value={aiTakeaway} onChange={e=>setAiTakeaway(e.target.value)} placeholder="Record the key idea in a few words."/></label><button className="lab-step-done" disabled={!aiTakeaway.trim()} onClick={()=>setStudyDone(s=>s.includes('ask')?s:[...s,'ask'])}>{studyDone.includes('ask')?<><Check size={14}/> Done</>:'Save Takeaway'}</button></article>
     <article className="lab-work-step"><div><b>3. Teach It Back</b><p>Close the AI tool. Explain the concept from memory in your own words.</p></div><textarea value={teachBack} onChange={e=>setTeachBack(e.target.value)} placeholder="My explanation, from memory…"/><button className="lab-step-done" disabled={!teachBack.trim()} onClick={()=>setStudyDone(s=>s.includes('teach')?s:[...s,'teach'])}>{studyDone.includes('teach')?<><Check size={14}/> Done</>:'Save My Explanation'}</button></article>
     <article className="lab-work-step"><div><b>4. Verify One Detail</b><p>Compare a specific detail with notes, a textbook, or another trusted class source.</p></div><textarea value={verifiedDetail} onChange={e=>setVerifiedDetail(e.target.value)} placeholder="What detail did I check, and what did my class source say?"/><button className="lab-step-done" disabled={!verifiedDetail.trim()} onClick={()=>setStudyDone(s=>s.includes('verify')?s:[...s,'verify'])}>{studyDone.includes('verify')?<><Check size={14}/> Done</>:'Save Verification'}</button></article>
     {studyProgress===4&&<p className="lab-work-complete"><Check size={16}/> Session complete. You recalled, used AI carefully, explained the idea yourself, and verified a detail.</p>}
    </div>}
   </section>
   <section id="evidence-check" className="lab-tool-card lab-small-tool"><div className="lab-tool-heading"><span className="lab-tool-icon gold"><SearchCheck size={21}/></span><div><span>Tool 3 · Research Workflow</span><h2>Make An Evidence Check</h2><p>Investigate a claim using two sources and record how the evidence changes your confidence.</p></div></div>
    <label>Claim to investigate<textarea className="lab-compact-area" value={claim} onChange={e=>setClaim(e.target.value)} placeholder="Paste or summarize one specific claim. Avoid personal information."/></label>
    <div className="lab-source-entry"><b>Source One</b><label>Source name<input value={sourceA} onChange={e=>setSourceA(e.target.value)} placeholder="Article, textbook, or organization"/></label><label>Link (optional)<input type="url" value={sourceAUrl} onChange={e=>setSourceAUrl(e.target.value)} placeholder="https://…"/></label><label>What evidence did you find?<textarea className="lab-compact-area" value={sourceAFindings} onChange={e=>setSourceAFindings(e.target.value)} placeholder="Note the evidence, author, and date."/></label>{sourceAUrl&&<a className="lab-open-source" href={sourceAUrl} target="_blank" rel="noreferrer">Open Source One <ExternalLink size={13}/></a>}</div>
    <div className="lab-source-entry"><b>Source Two</b><label>Source name<input value={sourceB} onChange={e=>setSourceB(e.target.value)} placeholder="An independent second source"/></label><label>Link (optional)<input type="url" value={sourceBUrl} onChange={e=>setSourceBUrl(e.target.value)} placeholder="https://…"/></label><label>Does it agree? What did you find?<textarea className="lab-compact-area" value={sourceBFindings} onChange={e=>setSourceBFindings(e.target.value)} placeholder="Compare this evidence with source one."/></label>{sourceBUrl&&<a className="lab-open-source" href={sourceBUrl} target="_blank" rel="noreferrer">Open Source Two <ExternalLink size={13}/></a>}</div>
    <label>How confident are you now?<select value={confidence} onChange={e=>setConfidence(e.target.value)}><option value="">Choose a confidence level</option><option>High · Both sources support it</option><option>Medium · Some evidence supports it</option><option>Low · Evidence is weak or conflicting</option></select></label>
    <label>Your conclusion<textarea className="lab-compact-area" value={conclusion} onChange={e=>setConclusion(e.target.value)} placeholder="Keep, revise, or reject the claim. Explain what evidence supports your decision."/></label>
    <div className="lab-evidence-summary"><b>Check Progress</b><span>{[claim.trim(),sourceA.trim()&&sourceAFindings.trim(),sourceB.trim()&&sourceBFindings.trim(),confidence,conclusion.trim()].filter(Boolean).length} / 5 parts recorded</span><div><i style={{width:`${[claim.trim(),sourceA.trim()&&sourceAFindings.trim(),sourceB.trim()&&sourceBFindings.trim(),confidence,conclusion.trim()].filter(Boolean).length*20}%`}}/></div></div>
    {claim.trim()&&conclusion.trim()&&confidence&&<p className="lab-work-complete"><Check size={16}/> Your conclusion is recorded at <b>{confidence}</b>. Before using it, make sure both sources are credible and independent.</p>}
   </section>
  </div>

  <section id="tools" className="lab-directory"><div className="lab-directory-heading"><span className="lab-tool-icon"><Wrench size={21}/></span><div><span>Explore Further</span><h2>External AI Tools</h2><p>Use these as starting points, follow school rules, and verify what they produce.</p></div></div><div className="lab-directory-grid">{labTools.map(tool=><article className="lab-directory-card" key={tool.id}><h3>{tool.name}</h3><p>{tool.use}</p><div><b>Classroom Example</b><p>{tool.example}</p></div><div><b>Privacy Check</b><p>{tool.privacy}</p></div><a href={tool.url} target="_blank" rel="noreferrer" onClick={()=>recordAchievement((`lab-tool:${tool.id}`) as `lab-tool:${string}`)}>Visit Official Tool <ExternalLink size={14}/></a></article>)}</div><p className="lab-directory-foot">Further guidance · <a href="https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research" target="_blank" rel="noreferrer">UNESCO Guidance <ExternalLink size={13}/></a> · <Link href="/sources">Research &amp; Sources <ArrowRight size={13}/></Link></p></section>
 </div>
}
