'use client';
import {titleCase} from '../../lib/title-case';
import {useState} from 'react';
import {FlaskConical, PenLine, SearchCheck, ShieldCheck, Wrench, ExternalLink} from 'lucide-react';
import Link from 'next/link';
const tools=[
 {name:'ChatGPT',use:'Brainstorm questions or request a practice quiz.',example:'Ask for five practice questions on cell division, then answer them yourself.',url:'https://chatgpt.com/',privacy:'Use fictional examples. Check school rules and data settings before sharing.'},
 {name:'Google Gemini',use:'Explore explanations and compare approaches.',example:'Request two explanations of a math concept and verify the steps independently.',url:'https://gemini.google.com/',privacy:'Avoid sharing student records. Ask your school which accounts and settings are approved.'},
 {name:'Perplexity',use:'Discover possible sources for a research question.',example:'Find starting points for a report on urban heat, then open and evaluate the original sources.',url:'https://www.perplexity.ai/',privacy:'Do not include private information in searches. Check linked evidence yourself.'}
];
export default function Lab(){
 const [task,setTask]=useState(''),[context,setContext]=useState(''),[format,setFormat]=useState('');
 const [claim,setClaim]=useState(''),[evidence,setEvidence]=useState(''),[ethics,setEthics]=useState('');
 const [checked,setChecked]=useState(false);
 const ready=Boolean(task.trim()&&context.trim()&&format.trim());
 return <div className="lab-page">
  <header className="lab-header"><FlaskConical size={30}/><div><span className="step-label">Practical AI · Student Workshop</span><h1 className="page-title">AI Practice Lab</h1><p className="page-sub">Practice planning, checking evidence and making responsible choices for school assignments.</p></div></header>
  <nav className="lab-nav" aria-label="Practice activities"><a href="#prompt-builder">Prompt Builder</a><a href="#verify">Verify a Claim</a><a href="#ethics">Ethics Scenario</a><a href="#tools">Tool Directory</a></nav>
  <section id="prompt-builder" className="card lab-section"><div className="lab-title"><PenLine/><div><span className="step-label">Activity 01</span><h2>Build a Useful Prompt</h2></div></div>
   <p>Imagine you are preparing for a biology quiz. Write a request that specifies the task, audience and output format. This preview stays on this page.</p>
   <div className="lab-fields">
    <label>Task<input value={task} onChange={e=>setTask(e.target.value)} placeholder="Explain photosynthesis" maxLength={250}/></label>
    <label>Context<input value={context} onChange={e=>setContext(e.target.value)} placeholder="Grade 9 biology review" maxLength={250}/></label>
    <label>Format<input value={format} onChange={e=>setFormat(e.target.value)} placeholder="Five bullets and one example" maxLength={250}/></label>
   </div>
   <div className="key-idea" aria-live="polite"><b>Prompt preview</b><p>{[task,context,format].filter(x=>x.trim()).join(' · ')||'Your prompt will appear here.'}</p><small>{[task,context,format].filter(x=>x.trim()).length} of 3 parts filled in{ready?' · Ready to Review':''}</small></div>
   <p>Before using the prompt, remove private information and check whether your teacher permits this use. Review any response for accuracy.</p>
   <Link className="source" href="/lesson/prompt-engineering">Related Lesson · Prompt Engineering →</Link>
  </section>
  <section id="verify" className="card lab-section"><div className="lab-title"><SearchCheck/><div><span className="step-label">Activity 02</span><h2>Verify an AI Claim</h2></div></div>
   <p>A fictional chatbot says, “All machine learning systems need labeled data.” Identify the issue and choose how to verify it.</p>
   <fieldset><legend>What Is the Problem?</legend>{['The claim is too broad','The claim includes a date','The claim is already verified'].map(v=><label className="lab-option" key={v}><input type="radio" name="claim" checked={claim===v} onChange={()=>{setClaim(v);setChecked(false)}}/>{titleCase(v)}</label>)}</fieldset>
   <fieldset><legend>Which Evidence Would Help?</legend>{['A machine learning course explaining unsupervised learning','Another chatbot repeating the claim','The confidence of the wording'].map(v=><label className="lab-option" key={v}><input type="radio" name="evidence" checked={evidence===v} onChange={()=>{setEvidence(v);setChecked(false)}}/>{titleCase(v)}</label>)}</fieldset>
   <button className="btn" disabled={!claim||!evidence} onClick={()=>setChecked(true)}>Check Reasoning</button>
   {checked&&<p role="status" className="key-idea">{claim==='The claim is too broad'&&evidence==='A machine learning course explaining unsupervised learning'?'Good reasoning. Unsupervised learning can find patterns without labels. Open the course and check its explanation.':'Look for a counterexample in a credible source. Some learning methods use unlabeled examples.'}</p>}
   <a className="source" href="https://developers.google.com/machine-learning/crash-course" target="_blank" rel="noreferrer">Consult Google’s ML Course <ExternalLink size={13}/></a>
  </section>
  <section id="ethics" className="card lab-section"><div className="lab-title"><ShieldCheck/><div><span className="step-label">Activity 03</span><h2>Protect a Classmate’s Privacy</h2></div></div>
   <p>A classmate asks you to upload their essay to a public AI tool for feedback. What should you do?</p>
   <fieldset><legend>Choose an Action</legend>{['Check school policy and use a fictional excerpt for practice','Upload the whole essay immediately','Remove the name and assume all private details are gone'].map(v=><label className="lab-option" key={v}><input type="radio" name="ethics" checked={ethics===v} onChange={()=>setEthics(v)}/>{titleCase(v)}</label>)}</fieldset>
   {ethics&&<p className="key-idea" role="status">{ethics==='Check school policy and use a fictional excerpt for practice'?'This protects the classmate’s work and lets you practice within school rules.':'An essay may contain identifying details or someone else’s work. Check policy and use a fictional example.'}</p>}
  </section>
  <section id="tools" className="lab-section"><div className="lab-title"><Wrench/><div><span className="step-label">Resource Guide</span><h2>Explore AI Tools</h2></div></div>
   <p>These external services have their own age, account and privacy requirements. Check with your teacher before using them.</p>
   <div className="tool-grid">{tools.map(t=><article className="card" key={t.name}><h3>{t.name}</h3><p>{t.use}</p><p><b>Classroom example</b><br/>{t.example}</p><p><b>Privacy check</b><br/>{t.privacy}</p><a className="source" href={t.url} target="_blank" rel="noreferrer">Visit Official Tool <ExternalLink size={13}/></a></article>)}</div>
   <p>Further guidance · <a className="source" href="https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research">UNESCO Guidance</a> · <a className="source" href="/sources">All References</a></p>
  </section>
 </div>
}
