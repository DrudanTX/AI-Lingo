'use client';
import {titleCase} from '../../lib/title-case';
import {useStudent} from '../../lib/student';
import {labTools} from '../../lib/lab-tools';
import {useState} from 'react';
import {PenLine, SearchCheck, ShieldCheck, Wrench, ExternalLink, Lock} from 'lucide-react';
import Link from 'next/link';

export default function Lab(){
 const {recordAchievement,isUnlocked}=useStudent();
 const [completedPrompt,setCompletedPrompt]=useState(false);
 const [task,setTask]=useState(''),[context,setContext]=useState(''),[format,setFormat]=useState('');
 const [claim,setClaim]=useState(''),[evidence,setEvidence]=useState(''),[ethics,setEthics]=useState('');
 const [checked,setChecked]=useState(false);
 const ready=Boolean(task.trim()&&context.trim()&&format.trim());
 return <div className="lab-page">
  <h1 className="sr-only">AI Practice Lab</h1>
  <nav className="lab-nav" aria-label="Practice activities"><a href="#prompt-builder">Prompt Builder</a><a href="#verify">Verify a Claim</a><a href="#ethics">Ethics Scenario</a><a href="#tools">Tool Directory</a></nav>
  <section id="prompt-builder" className="card lab-section"><div className="lab-title"><PenLine/><div><h2>Build a Useful Prompt</h2></div></div>
   <p>Imagine you are preparing for a biology quiz. Write a request that specifies the task, audience and output format. This preview stays on this page.</p>
   <div className="lab-fields">
    <label>Task<input value={task} onChange={e=>{setTask(e.target.value);setCompletedPrompt(false)}} placeholder="Explain photosynthesis" maxLength={250}/></label>
    <label>Context<input value={context} onChange={e=>{setContext(e.target.value);setCompletedPrompt(false)}} placeholder="Grade 9 biology review" maxLength={250}/></label>
    <label>Format<input value={format} onChange={e=>{setFormat(e.target.value);setCompletedPrompt(false)}} placeholder="Five bullets and one example" maxLength={250}/></label>
   </div>
   <div className="key-idea" aria-live="polite"><b>Prompt preview</b><p>{[task,context,format].filter(x=>x.trim()).join(' · ')||'Your prompt will appear here.'}</p><small>{[task,context,format].filter(x=>x.trim()).length} of 3 parts filled in{ready?' · Ready to Review':''}</small></div>
   <button type="button" className="btn" disabled={!ready||completedPrompt}
    onClick={()=>{recordAchievement('lab-prompt');setCompletedPrompt(true)}}>Complete Prompt</button>
   {completedPrompt&&<p role="status">Prompt completed. Review it before using it with an approved tool.</p>}
   <p>Before using the prompt, remove private information and check whether your teacher permits this use. Review any response for accuracy.</p>
   {isUnlocked('prompt-engineering')?<Link className="source" href="/?lesson=prompt-engineering">Related Lesson · Prompt Engineering <ExternalLink size={13}/></Link>:<span className="lab-locked-lesson">Related Lesson · Prompt Engineering <span><Lock size={13}/> Locked</span></span>}
  </section>
  <section id="verify" className="card lab-section"><div className="lab-title"><SearchCheck/><div><h2>Verify an AI Claim</h2></div></div>
   <p>A fictional chatbot says, “All machine learning systems need labeled data.” Identify the issue and choose how to verify it.</p>
   <fieldset><legend>What Is the Problem?</legend>{['The claim is too broad','The claim includes a date','The claim is already verified'].map(v=><label className="lab-option" key={v}><input type="radio" name="claim" checked={claim===v} onChange={()=>{setClaim(v);setChecked(false)}}/>{titleCase(v)}</label>)}</fieldset>
   <fieldset><legend>Which Evidence Would Help?</legend>{['A machine learning course explaining unsupervised learning','Another chatbot repeating the claim','The confidence of the wording'].map(v=><label className="lab-option" key={v}><input type="radio" name="evidence" checked={evidence===v} onChange={()=>{setEvidence(v);setChecked(false)}}/>{titleCase(v)}</label>)}</fieldset>
   <button className="btn" disabled={!claim||!evidence} onClick={()=>setChecked(true)}>Check Reasoning</button>
   {checked&&<p role="status" className="key-idea">{claim==='The claim is too broad'&&evidence==='A machine learning course explaining unsupervised learning'?'Good reasoning. Unsupervised learning can find patterns without labels. Open the course and check its explanation.':'Look for a counterexample in a credible source. Some learning methods use unlabeled examples.'}</p>}
   <a className="source" href="https://developers.google.com/machine-learning/crash-course" target="_blank" rel="noreferrer">Consult Google’s ML Course <ExternalLink size={13}/></a>
  </section>
  <section id="ethics" className="card lab-section"><div className="lab-title"><ShieldCheck/><div><h2>Protect a Classmate’s Privacy</h2></div></div>
   <p>A classmate asks you to upload their essay to a public AI tool for feedback. What should you do?</p>
   <fieldset><legend>Choose an Action</legend>{['Check school policy and use a fictional excerpt for practice','Upload the whole essay immediately','Remove the name and assume all private details are gone'].map(v=><label className="lab-option" key={v}><input type="radio" name="ethics" checked={ethics===v} onChange={()=>setEthics(v)}/>{titleCase(v)}</label>)}</fieldset>
   {ethics&&<p className="key-idea" role="status">{ethics==='Check school policy and use a fictional excerpt for practice'?'This protects the classmate’s work and lets you practice within school rules.':'An essay may contain identifying details or someone else’s work. Check policy and use a fictional example.'}</p>}
  </section>
  <section id="tools" className="lab-section"><div className="lab-title"><Wrench/><div><h2>Explore AI Tools</h2></div></div>
   <p>These external services have their own age, account and privacy requirements. Check with your teacher before using them.</p>
   <div className="tool-grid">{labTools.map(t=><article className="card" key={t.name}><h3>{t.name}</h3><p>{t.use}</p><p><b>Classroom example</b><br/>{t.example}</p><p><b>Privacy check</b><br/>{t.privacy}</p><a className="source" href={t.url} target="_blank" rel="noreferrer" onClick={()=>recordAchievement((`lab-tool:${t.id}`) as `lab-tool:${string}`)}>Visit Official Tool <ExternalLink size={13}/></a></article>)}</div>
   <p>Further guidance · <a className="source" href="https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research">UNESCO Guidance</a> · <a className="source" href="/sources">All References</a></p>
  </section>
 </div>
}
