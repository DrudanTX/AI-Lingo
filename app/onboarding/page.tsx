'use client';
import {titleCase} from '../../lib/title-case';
import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {ArrowLeft,ArrowRight,BrainCircuit,BookOpen,Check,Flame,Heart,Lock,MessageSquare,Target,Zap} from 'lucide-react';
import {courseLessons} from '../../lib/course';
import {learningModules} from '../../lib/modules';
import {useStudent} from '../../lib/student';
import {type OnboardingProgress} from '../../lib/onboarding';
import './onboarding.css';

const experienceOptions=['I’ve never used AI','I’ve tried tools like ChatGPT','I use AI occasionally','I use AI regularly and want to improve'];
const goals=['Schoolwork','Studying','Research','Responsible use'];
const examples:Record<string,{vague:string;clear:string;why:string}> = {
 Studying:{vague:'Help me study.',clear:'Quiz me on five biology terms for a grade 9 test, one question at a time.',why:'The subject, level and practice format are clear.'},
 Research:{vague:'Find sources.',clear:'Suggest search terms for a grade 10 report on urban heat. I will verify the sources myself.',why:'The topic, task and verification step are clear.'},
 'Responsible use':{vague:'Check my work.',clear:'Give feedback on this fictional paragraph using the class rubric. Explain each suggestion.',why:'The task and boundaries are clear.'},
 Schoolwork:{vague:'Help me study.',clear:'Quiz me on five biology terms for a grade 9 test, one question at a time.',why:'The task, subject, level and format are clear.'},
 Productivity:{vague:'Help me write an email.',clear:'Write a short, professional email asking my manager for Friday off.',why:'The audience, purpose and tone are clear.'},
 'Everyday tasks':{vague:'Help me cook.',clear:'Suggest three easy vegetarian dinners using rice and beans, each under 30 minutes.',why:'The ingredients, time limit and desired output are clear.'},
 'Professional development':{vague:'Help me prepare.',clear:'Ask me five practice interview questions for a customer service role, one at a time.',why:'The role, task and format are clear.'},
};
const headings=['Learn how to actually use AI','Make it relevant to you','Try a better prompt','Here’s how learning works','Your first step is ready'];
const descriptions=['Short, practical lessons help you ask better questions, understand AI answers and make good decisions about when to use AI.','Choose what fits you. We’ll use your goal to personalize the practice example.','A prompt is simply an instruction you give an AI tool. Which instruction gives the AI a clearer task?','Work through the course at your own pace. Select the highlighted areas in the preview to see what each does.','Start with the basics and build confidence one lesson at a time.'];
const tips=[
 {title:'Learning path',body:'Start the available lesson. Finish it to open the next one; review past lessons anytime.'},
 {title:'Answer feedback',body:'Check Your Answers and learn from mistakes. Written activities offer optional AI feedback and a chance to revise.'},
 {title:'Progress',body:'Correct answers and completed activities earn XP. Complete lessons to build a streak, and track your progress in Profile.'},
];
export default function Onboarding(){
 const {student,hydrated,saveOnboarding}=useStudent();
 const router=useRouter();
 const progress=student.onboarding;
 const step=Math.max(0,Math.min(4,progress.step));
 const [tip,setTip]=useState(0);
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(hydrated)heading.current?.focus()},[step,hydrated]);
 const change=(patch:Partial<OnboardingProgress>)=>saveOnboarding({...progress,...patch});
 const finish=(status:'completed'|'skipped',start:boolean)=>{
  change({status});
  const next=courseLessons.find(l=>!student.completedLessons.includes(l.id));
  router.replace(start?(next?'/lesson/'+next.id:'/challenge'):'/');
 };
 if(!hydrated)return <div className="onboarding-loading" role="status">Loading…</div>;
 const example=examples[progress.goal]||examples.Productivity;
 const canContinue=step!==1||!!(progress.experience&&progress.goal);
 return <main className="onboarding">
  <header className="onboarding-top"><div className="brand"><span className="brandmark"><BrainCircuit size={19}/></span>AI Lingo</div><div className="onboarding-progress" aria-label={`Step ${step+1} of 5`}><span>Step {step+1} of 5</span><div className="onboarding-segments">{headings.map((_,i)=><span key={i} className={i<=step?'filled':''}/>)}</div></div><button className="onboarding-skip" onClick={()=>finish('skipped',false)}>Skip Introduction</button></header>
  <div className="onboarding-body">
   <section className="onboarding-content">
    <span className="eyebrow">Getting Started · {step+1}/5</span>
    <h1 ref={heading} tabIndex={-1}>{titleCase(headings[step])}</h1>
    <p className="onboarding-description">{step===2&&progress.experience===experienceOptions[3]?'Even familiar AI tools respond better to specific instructions. Compare these two prompts.':descriptions[step]}</p>
    {step===0&&<ul className="onboarding-benefits"><li><MessageSquare/> Give AI instructions that get useful answers</li><li><BookOpen/> Practice everyday tasks and study skills</li><li><Check/> Check information and use AI responsibly</li></ul>}
    {step===1&&<div className="onboarding-questions"><fieldset><legend>How Much Have You Used AI?</legend>{experienceOptions.map(option=><label className="onboarding-option" key={option}><input type="radio" name="experience" checked={progress.experience===option} onChange={()=>change({experience:option})}/>{titleCase(option)}</label>)}</fieldset><fieldset><legend>What Would You Like to Do with AI?</legend><div className="onboarding-goals">{goals.map(goal=><label className="onboarding-option" key={titleCase(goal)}><input type="radio" name="goal" checked={progress.goal===goal} onChange={()=>change({goal,choice:null})}/>{titleCase(goal)}</label>)}</div></fieldset></div>}
    {step===2&&<div className="onboarding-demo-feedback" role="status">{progress.choice===null?'Choose one of the two instructions to try it.':progress.choice===1?'That’s it. '+example.why:'This instruction leaves too much to guess. Try the other one.'}</div>}
    {step===4&&<div className="onboarding-next"><BookOpen size={24}/><div><strong>{courseLessons.find(l=>!student.completedLessons.includes(l.id))?.title||'Final challenge'}</strong><p>Read, practice, and get feedback</p></div></div>}
   </section>
   <section className="onboarding-visual" aria-label="Interactive learning preview">
    {step===0&&<div className="onboarding-route-preview"><div className="onboarding-preview-heading"><span>Course Preview</span><strong>Three Learning Modules</strong></div>{learningModules.map((m,i)=><div className="onboarding-route-row" key={m.slug}><span className="route-preview-node active">{i===0?<BrainCircuit/>:i===1?<MessageSquare/>:<Check/>}</span><div><strong>{m.title}</strong><small>{m.description}</small></div></div>)}</div>}
    {step===1&&<div className="onboarding-route-preview"><div className="onboarding-preview-heading"><span>Course Preview</span><strong>AI Foundations</strong></div>{courseLessons.slice(0,4).map((lesson,i)=><div className="onboarding-route-row" key={lesson.id}><span className={i===0?'route-preview-node active':'route-preview-node'}>{i===0?<BrainCircuit/>:<Lock size={18}/>}</span><div><strong>{lesson.title}</strong><small>{i===0?'Your starting point':lesson.description}</small></div></div>)}</div>}
    {step===2&&<div className="onboarding-demo"><span className="step-label">Practice · No AI Request Needed</span><h2>Which Prompt Works Better?</h2>{[example.vague,example.clear].map((value,i)=><button key={value} className={`onboarding-prompt ${progress.choice===i?(i===1?'correct':'wrong'):''}`} onClick={()=>change({choice:i})} aria-pressed={progress.choice===i}><span>Option {i+1}</span><strong>{value}</strong>{progress.choice===i&&<small>{i===1?'More useful instructions':'Needs more detail'}</small>}</button>)}</div>}
    {step===3&&<div className="onboarding-tour"><span className="step-label">Explore the Interface</span><button aria-pressed={tip===0} className="tour-target" onClick={()=>setTip(0)}><span className="route-preview-node active"><BrainCircuit size={20}/></span><span>What Is AI?<small>Start Lesson</small></span></button>{tip===0&&<div className="tour-tooltip">{tips[0].body}</div>}<button aria-pressed={tip===1} className="tour-target" onClick={()=>setTip(1)}><MessageSquare size={22}/><span>Check Your Answer<small>Feedback and Practice</small></span></button>{tip===1&&<div className="tour-tooltip">{tips[1].body}</div>}<button aria-pressed={tip===2} className="tour-target" onClick={()=>setTip(2)}><div className="tour-stats"><Zap/><Flame/><Heart/></div><span>XP · Streak · Hearts<small>Course Progress</small></span></button>{tip===2&&<div className="tour-tooltip">{tips[2].body}</div>}</div>}
    {step===4&&<div className="onboarding-start-preview"><span className="route-preview-node active"><BrainCircuit size={42}/></span><h2>Ready to Begin</h2><p>18 lessons across three learning modules</p><div className="progress"><span style={{width:student.completedLessons.length/courseLessons.length*100+'%'}}/></div><small>{student.completedLessons.length} of {courseLessons.length} lessons completed</small></div>}
   </section>
  </div>
  <footer className="onboarding-footer"><button className="btn secondary" disabled={step===0} onClick={()=>change({step:step-1})}><ArrowLeft size={16}/> Back</button><span>{step===2&&progress.choice!==1?'Try the clearer instruction to continue':''}</span><button className="btn" disabled={!canContinue||(step===2&&progress.choice!==1)} onClick={()=>step===4?finish('completed',true):change({step:step+1})}>{step===4?'Start Learning':'Continue'} <ArrowRight size={16}/></button></footer>
 </main>;
}
