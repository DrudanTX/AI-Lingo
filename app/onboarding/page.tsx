'use client';
import {useEffect,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {ArrowLeft,ArrowRight,BrainCircuit,BookOpen,Check,Clock3,Flame,GraduationCap,Heart,SearchCheck,ShieldCheck,Target,Zap} from 'lucide-react';
import {lessonIcons,moduleIcons,moduleThemes} from '../../components/learning-icons';
import {courseLessons} from '../../lib/course';
import {learningModules} from '../../lib/modules';
import {useStudent} from '../../lib/student';
import {onboardingGoals,type OnboardingProgress} from '../../lib/onboarding';
import {DEFAULT_DAILY_GOAL,DAILY_GOAL_OPTIONS} from '../../lib/daily-goal';
import {titleCase} from '../../lib/title-case';
import './onboarding.css';

const steps=[
 {label:'Introduction',title:'Learn the Language of AI',description:'Build a foundation in AI, explore practical tools for schoolwork, and learn to use them responsibly.'},
 {label:'Your Focus',title:'Make It Relevant to You',description:'Tell us where you’re starting and what you’d like to focus on. You can explore every module at your own pace.'},
 {label:'Learning Path',title:'How Your Learning Path Works',description:'Follow the connected path through each unit. Lessons build on one another, and your progress is saved on this browser.'},
 {label:'Daily Goal',title:'Set Your Daily Learning Goal',description:'Choose how many minutes you’d like to spend learning each day. You can change your goal in your profile anytime.'},
 {label:'Ready to Begin',title:'Your First Step Is Ready',description:'Start your next lesson when you’re ready. Each lesson includes explanations, knowledge checks, and a chance to apply what you learn.'}
];
const experiences=[
 {value:'I’ve never used AI',label:'New to AI'},
 {value:'I’ve tried tools like ChatGPT',label:'Tried AI Tools'},
 {value:'I use AI occasionally',label:'Use It Occasionally'},
 {value:'I use AI regularly and want to improve',label:'Use It Regularly'}
];
const focusIcons=[BookOpen,GraduationCap,SearchCheck,ShieldCheck];
const focusDescriptions=[
 'Use AI to support assignments while following your teacher’s rules.',
 'Create practice questions and explain concepts in your own words.',
 'Find useful search terms and verify claims against credible sources.',
 'Recognize bias, protect privacy, and disclose permitted AI assistance.'
];
const pathSteps=[
 {title:'Start a Lesson',body:'Choose the highlighted circle on the path.',icon:BookOpen},
 {title:'Build Understanding',body:'Read explanations and complete checks inside each lesson.',icon:Check},
 {title:'Track Your Progress',body:'Earn XP and unlock the next lesson as you finish.',icon:Zap}
];
export default function Onboarding(){
 const {student,hydrated,saveOnboarding}=useStudent();
 const router=useRouter();
 const progress=student.onboarding;
 const step=Math.max(0,Math.min(4,progress.step));
 const heading=useRef<HTMLHeadingElement>(null);
 const next=courseLessons.find(l=>!student.completedLessons.includes(l.id));
 const goalIndex=onboardingGoals.indexOf(progress.goal);
 const validExperience=experiences.some(e=>e.value===progress.experience);
 useEffect(()=>{if(hydrated)heading.current?.focus()},[step,hydrated]);
 const change=(patch:Partial<OnboardingProgress>)=>saveOnboarding({...progress,...patch,version:3});
 const finish=(status:'completed'|'skipped',start:boolean)=>{
  saveOnboarding({...progress,status,version:3},status==='skipped'?DEFAULT_DAILY_GOAL:student.dailyGoalMinutes);
  if(start){sessionStorage.setItem('ai-lingo-tour','active');sessionStorage.setItem('ai-lingo-tour-step','welcome');}
  router.replace(start?'/tour':'/');
 };
 if(!hydrated)return <div className="onboarding-loading" role="status">Loading…</div>;
 const current=steps[step];
 return <main className="onboarding">
  <header className="onboarding-top">
   <div className="brand"><span className="brandmark"><BrainCircuit size={19}/></span>AI Lingo</div>
   <div className="onboarding-progress" aria-label={`Step ${step+1} of ${steps.length}: ${current.label}`}>
    <div><span>{current.label}</span><b>{step+1} / {steps.length}</b></div>
    <div className="onboarding-segments">{steps.map((s,i)=><span key={s.label} className={i<=step?'filled':''}/>)}</div>
   </div>
   <button className="onboarding-skip" onClick={()=>finish('skipped',false)}>Skip Onboarding</button>
  </header>
  <div className="onboarding-body">
   <section className="onboarding-content">
    <span className="onboarding-eyebrow"><i/> Getting Started · {step+1} of {steps.length}</span>
    <h1 ref={heading} tabIndex={-1}>{current.title}</h1>
    <p className="onboarding-description">{current.description}</p>
    {step===0&&<div className="onboarding-facts">
     <span><GraduationCap size={17}/> Grades 9–12</span>
     <span><BookOpen size={17}/> {courseLessons.length} Lessons</span>
     <span><Clock3 size={17}/> Self-Paced</span>
    </div>}
    {step===1&&<div className="onboarding-questions">
     <fieldset><legend>Your Experience</legend><div className="onboarding-experiences">
      {experiences.map(e=><label className="onboarding-option" key={e.value}>
       <input type="radio" name="experience" checked={progress.experience===e.value} onChange={()=>change({experience:e.value})}/>
       <span>{e.label}</span>
      </label>)}
     </div></fieldset>
     <fieldset><legend>Your Learning Focus</legend><div className="onboarding-goals">
      {onboardingGoals.map((goal,i)=>{const Icon=focusIcons[i];return <label className="onboarding-option" key={goal}>
       <input type="radio" name="goal" checked={progress.goal===goal} onChange={()=>change({goal})}/>
       <Icon size={19}/><span>{titleCase(goal)}</span>
      </label>})}
     </div></fieldset>
    </div>}
    {step===2&&<div className="onboarding-path-note"><Target size={20}/><span>Use the Unit Guide for a quick overview of any module.</span></div>}
    {step===3&&<fieldset className="onboarding-goal-picker">
     <legend>Minutes Per Day</legend>
     <div className="onboarding-goal-options">{DAILY_GOAL_OPTIONS.map(minutes=><label className="onboarding-option" key={minutes}>
      <input type="radio" name="daily-goal" checked={student.dailyGoalMinutes===minutes}
       onChange={()=>saveOnboarding({...progress,version:3},minutes)}/>
      <span>{minutes} Minutes</span>
     </label>)}</div>
    </fieldset>}
    {step===4&&<div className="onboarding-path-note"><Check size={20}/><span>Your progress and preferences are saved on this browser.</span></div>}
   </section>
   <section className="onboarding-visual" aria-label="Learning Preview">
    {step===0&&<>
     <div className="onboarding-preview-heading"><span>Course Preview</span><h2>Three Learning Modules</h2></div>
     <div className="onboarding-module-list">{learningModules.map((m,i)=>{
      const Icon=moduleIcons[m.slug];
      return <article className={'onboarding-module '+moduleThemes[m.slug]} key={m.slug}>
       <div className="onboarding-module-icon"><Icon size={25}/></div>
       <div><span>Unit {String(i+1).padStart(2,'0')}</span><h3>{m.title}</h3><p>{m.description}</p></div>
      </article>
     })}</div>
    </>}
    {step===1&&<>
     <div className="onboarding-preview-heading"><span>Personal Preview</span><h2>{goalIndex>=0?titleCase(onboardingGoals[goalIndex]):'Choose a Focus'}</h2></div>
     <div className="onboarding-focus-preview"><span><Target size={26}/></span>
      <p>{goalIndex>=0?focusDescriptions[goalIndex]:'Select a learning focus to see how it connects to your lessons.'}</p>
     </div>
     <p className="onboarding-preview-note">Your focus helps you reflect on your goals. All three modules remain available in the learning path.</p>
    </>}
    {step===2&&<>
     <div className="onboarding-preview-heading"><span>Path Guide</span><h2>From Lesson to Progress</h2></div>
     <div className="onboarding-path-steps">{pathSteps.map(({title,body,icon:Icon},i)=><div className="onboarding-path-step" key={title}>
      <span><Icon size={21}/></span><div><small>Step {i+1}</small><h3>{title}</h3><p>{body}</p></div>
     </div>)}</div>
     <div className="onboarding-stats"><span><Flame size={15}/> Streaks</span><span><Zap size={15}/> XP</span><span><Heart size={15}/> Hearts</span></div>
    </>}
    {step===3&&<>
     <div className="onboarding-preview-heading"><span>Daily Plan</span><h2>Your Learning Goal</h2></div>
     <div className="onboarding-goal-preview" role="status">
      <span className="onboarding-goal-clock"><Clock3 size={28}/></span>
      <strong>{student.dailyGoalMinutes} <small>Min / Day</small></strong>
      <div className="onboarding-goal-bars" aria-hidden="true">{Array.from({length:4},(_,i)=><i key={i} className={i<student.dailyGoalMinutes/5?'filled':''}/>)}</div>
     </div>
     <p className="onboarding-preview-note">Start with a pace that fits your schedule. Your learning time counts while you work in lessons and activities.</p>
    </>}
    {step===4&&<>
     <div className="onboarding-preview-heading"><span>Up Next</span><h2>{next?'Your Next Lesson':'Final Challenge'}</h2></div>
     {next?(()=>{const Icon=lessonIcons[next.id]||BookOpen;return <div className="onboarding-next-lesson">
      <span className="onboarding-next-icon"><Icon size={34}/></span>
      <h3>{next.title}</h3><p>{next.description}</p>
      <div><span><BookOpen size={15}/> {next.unit}</span><span><Clock3 size={15}/> {next.estimatedMinutes} Min</span></div>
     </div>})():<div className="onboarding-focus-preview"><Check size={25}/><p>All lessons are complete. You’re ready for the final challenge.</p></div>}
     <p className="onboarding-preview-note">{goalIndex>=0&&<>Your Focus · <b>{titleCase(onboardingGoals[goalIndex])}</b><br/></>}Daily Goal · <b>{student.dailyGoalMinutes} Minutes</b></p>
    </>}
   </section>
  </div>
  <footer className="onboarding-footer">
   <button className="btn secondary" disabled={step===0} onClick={()=>change({step:step-1})}><ArrowLeft size={16}/> Back</button>
   <span>{step===1&&(!validExperience||goalIndex<0)?'Choose one option in each group to continue.':''}</span>
   <button className="btn" disabled={step===1&&(!validExperience||goalIndex<0)} onClick={()=>step===steps.length-1?finish('completed',true):change({step:step+1})}>
    {step===steps.length-1?'Start Site Tour':'Continue'} <ArrowRight size={16}/>
   </button>
  </footer>
 </main>;
}
