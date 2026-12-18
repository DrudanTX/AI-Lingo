'use client';
import {useRef,useState} from 'react';
import {MAX_RESPONSE, type Evaluation} from '../lib/evaluation';

export function AnswerEvaluation({lessonId,response,onChange,onContinue}:{lessonId:string;response:string;onChange:(s:string)=>void;onContinue:()=>void}) {
 const [result,setResult]=useState<Evaluation|null>(null);
 const [error,setError]=useState('');
 const [loading,setLoading]=useState(false);
 const busy=useRef(false);
 const continued=useRef(false);
 const ready=!!response.trim()&&response.length<=MAX_RESPONSE;
 async function evaluate(){
  if(busy.current||!ready)return;
  busy.current=true;setLoading(true);setError('');setResult(null);
  try {
   const res=await fetch('/api/evaluate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lessonId,response}),signal:AbortSignal.timeout(18000)});
   const data=await res.json();
   if(!res.ok){setError(data.error||'Feedback is unavailable.');return;}
   setResult(data as Evaluation);
  } catch {setError('Feedback is unavailable. Please retry or continue without feedback.');}
  finally {busy.current=false;setLoading(false)}
 }
 return <div>
  <label htmlFor="application-response">Your response</label>
  <textarea id="application-response" className="apply" value={response} disabled={loading||!!result} maxLength={MAX_RESPONSE} onChange={e=>{onChange(e.target.value);setError('')}} placeholder="Write your answer in your own words…"/>
  <p className="page-sub" style={{fontSize:13}}>Your answer is sent to Google Gemini for optional advisory feedback. Use fictional examples and avoid personal information.</p>
  {loading&&<p role="status">Reviewing your answer…</p>}
  {error&&<div className="feedback wrong-feedback" role="alert">{error}</div>}
  {result&&<section className="evaluation-panel" aria-label="Advisory evaluation" aria-live="polite">
   <div className="evaluation-heading"><div><span className="step-label">Advisory feedback</span><h2>{result.score}/100</h2></div><strong>{result.status}</strong></div>
   {result.criteria.map(c=><div key={c.name} className="evaluation-criterion"><span>{c.name}</span><b>{c.score}/100</b><div className="progress"><span style={{width:c.score+'%'}}/></div></div>)}
   <h3>What you did well</h3><p>{result.strengths}</p><h3>What to improve</h3><p>{result.missing}</p><p>{result.suggestions}</p>
   <details><summary>Example of an improved answer</summary><p>{result.example}</p></details>
  </section>}
  <div className="evaluation-actions">
   {result?<button className="btn secondary" onClick={()=>setResult(null)}>Try again</button>:<button className="btn" disabled={!ready||loading} onClick={evaluate}>{loading?'Evaluating…':error?'Try again':'Evaluate answer'}</button>}
   {(result||error)&&<button className="btn" disabled={!ready||loading} onClick={()=>{if(continued.current)return;continued.current=true;onContinue()}}>{result?'Continue':'Continue without feedback'}</button>}
  </div>
 </div>
}
