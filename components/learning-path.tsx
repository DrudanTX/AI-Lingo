'use client';
import {useEffect, useRef, useState, type CSSProperties} from 'react';
import Link from 'next/link';
import {
 ArrowRight, Award, BookOpen, BookOpenCheck, BrainCircuit, Check, CircleHelp,
 Database, FileCheck2, FlaskConical, GraduationCap, Layers3, Lock,
 MessageSquareText, Network, Scale, SearchCheck, ShieldCheck, Sparkles,
 TextCursorInput, Trophy, Workflow, Zap, type LucideIcon
} from 'lucide-react';
import {courseLessons, type CourseLesson} from '../lib/course';
import {learningModules} from '../lib/modules';
import {useStudent} from '../lib/student';
import {DetailArtwork, TrackOrnament, UnitArtwork} from './roadmap-art';

const icons:Record<string,LucideIcon>={
 'what-is-ai':BrainCircuit,'machine-learning':Network,'how-ai-learns':Workflow,
 'generative-ai':Sparkles,algorithms:Layers3,models:Network,data:Database,
 prompts:MessageSquareText,tokens:TextCursorInput,'prompt-engineering':FlaskConical,
 'ai-for-studying':GraduationCap,'ai-for-research':BookOpen,'fact-checking':SearchCheck,
 bias:Scale,hallucinations:CircleHelp,privacy:ShieldCheck,copyright:FileCheck2,
 'academic-integrity':BookOpenCheck
};
const moduleIcons=[BrainCircuit,FlaskConical,ShieldCheck];
const xAt=(i:number)=>[90,128,90,52][i%4];
const yAt=(i:number)=>56+i*112;
function pathFor(count:number){
 let d='M '+xAt(0)+' '+yAt(0);
 for(let i=1;i<count;i++){
  const middle=(yAt(i-1)+yAt(i))/2;
  d+=' C '+xAt(i-1)+' '+middle+', '+xAt(i)+' '+middle+', '+xAt(i)+' '+yAt(i);
 }
 return d;
}
export function LearningPath(){
 const {student,isUnlocked,hydrated}=useStudent();
 const next=courseLessons.find(l=>!student.completedLessons.includes(l.id));
 const [selected,setSelected]=useState<string|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const count=courseLessons.filter(l=>student.completedLessons.includes(l.id)).length;
 const chosen=courseLessons.find(l=>l.id===selected)||next;
 const percent=Math.round(count/courseLessons.length*100);
 useEffect(()=>{
  if(!hydrated||sessionStorage.getItem('ai-lingo-return-from-lesson')!=='true')return;
  sessionStorage.removeItem('ai-lingo-return-from-lesson');
  const frame=requestAnimationFrame(()=>document.getElementById('roadmap-current')?.scrollIntoView({block:'center',behavior:'instant'}));
  return ()=>cancelAnimationFrame(frame);
 },[hydrated]);
 function selectLesson(id:string){
  setSelected(id);
  dialog.current?.showModal();
 }
 function starting(){sessionStorage.setItem('ai-lingo-return-from-lesson','true');dialog.current?.close();}
 function detail(lesson:CourseLesson){
  const done=student.completedLessons.includes(lesson.id),open=isUnlocked(lesson.id);
  const previous=courseLessons[courseLessons.findIndex(l=>l.id===lesson.id)-1];
  const Icon=icons[lesson.id]||BrainCircuit;
  return <div className="roadmap-detail-content">
   <div className={'roadmap-detail-visual '+(['foundation','practical','responsible'][learningModules.findIndex(m=>m.units.includes(lesson.unit))]||'foundation')}>
    <div className="roadmap-detail-icon"><Icon size={25}/></div><DetailArtwork/>
   </div>
   <span className="roadmap-eyebrow">{done?'Completed Lesson':open?'Available Lesson':'Locked Lesson'}</span>
   <h3>{lesson.title}</h3><p>{lesson.description}</p>
   <div className="roadmap-detail-meta"><span><BookOpen size={15}/> {lesson.unit}</span><span>{lesson.estimatedMinutes} min</span></div>
   {open?<Link className="btn roadmap-action" href={'/lesson/'+lesson.id} onClick={starting}>{done?'Review Lesson':'Start Lesson'} <ArrowRight size={16}/></Link>
    :<p className="roadmap-lock-note"><Lock size={16}/> Complete {previous?.title||'the previous lesson'} to unlock.</p>}
  </div>
 }
 return <div className="roadmap-page">
  <header className="roadmap-header">
   <div><span className="roadmap-eyebrow">AI Lingo · Learning Path</span><h1>Learn the Language of AI</h1><p>Follow the path from AI fundamentals to confident, responsible classroom use.</p></div>
   <Link className="btn roadmap-continue" href={next?'/lesson/'+next.id:'/challenge'} onClick={starting}>{next?'Continue Learning':'Final Challenge'} <ArrowRight size={17}/></Link>
  </header>
  <div className="roadmap-layout">
   <div className="roadmap-units" aria-label="Learning Path">
    {learningModules.map((module,index)=>{
     const lessons=courseLessons.filter(l=>module.units.includes(l.unit));
     const done=lessons.filter(l=>student.completedLessons.includes(l.id)).length;
     const Icon=moduleIcons[index];
     return <section key={module.slug} className={'roadmap-unit '+['foundation','practical','responsible'][index]}>
      <header className="roadmap-unit-header">
       <div className="roadmap-unit-icon"><Icon size={26}/></div>
       <div className="roadmap-unit-title"><span>Unit {String(index+1).padStart(2,'0')}</span><h2>{module.title}</h2></div>
       <UnitArtwork unit={index}/>
       <Link className="roadmap-guide" href={'/modules/'+module.slug}><BookOpen size={16}/> <span>Unit Guide</span></Link>
      </header>
      <div className="roadmap-track">
       <TrackOrnament side="left"/><TrackOrnament side="right"/>
       <svg className="roadmap-line" viewBox={'0 0 180 '+(lessons.length*112)} preserveAspectRatio="none" aria-hidden="true">
        <path d={pathFor(lessons.length)} className="roadmap-line-edge"/>
        <path d={pathFor(lessons.length)} className="roadmap-line-base"/>
        {lessons.slice(0,-1).map((l,i)=>student.completedLessons.includes(l.id)&&<path key={l.id} d={'M '+xAt(i)+' '+yAt(i)+' C '+xAt(i)+' '+(yAt(i)+56)+', '+xAt(i+1)+' '+(yAt(i)+56)+', '+xAt(i+1)+' '+yAt(i+1)} className="roadmap-line-done"/>)}
        <path d={pathFor(lessons.length)} className="roadmap-line-center"/>
       </svg>
       {lessons.map((lesson,i)=>{
        const done=student.completedLessons.includes(lesson.id),open=isUnlocked(lesson.id),current=next?.id===lesson.id;
        const StatusIcon=icons[lesson.id]||BrainCircuit;
        const state=done?'done':current?'current':open?'available':'locked';
        return <button key={lesson.id} id={current?'roadmap-current':undefined} type="button" className={'roadmap-row '+state} onClick={()=>selectLesson(lesson.id)} aria-label={lesson.title+', '+(done?'Completed':current?'Current Lesson':open?'Available':'Locked')}>
         <span className="roadmap-node-slot" style={{'--node-x':xAt(i)/180*100+'%'} as CSSProperties}>
          <span className="roadmap-node">
           {done?<Check size={28}/>:<StatusIcon size={28}/>}
           {!open&&<span className="roadmap-lock"><Lock size={12}/></span>}
          </span>
          {current&&<span className="roadmap-start-tag" aria-hidden="true">{count?'Continue':'Start'}</span>}
          <span className="roadmap-row-label" aria-hidden="true"><strong>{lesson.title}</strong></span>
         </span>
        </button>
       })}
      </div>
      <div className="roadmap-unit-footer"><span>{done} of {lessons.length} Lessons Complete</span><div className="progress"><span style={{width:done/lessons.length*100+'%'}}/></div></div>
     </section>
    })}
    <section className="roadmap-finish"><span><Trophy size={25}/></span><div><h2>Final Challenge</h2><p>{count===courseLessons.length?'Your challenge is ready.':'Complete all lessons to unlock the challenge.'}</p></div><Link href="/challenge" className="source">View <ArrowRight size={16}/></Link></section>
   </div>
   <aside className="roadmap-sidebar">
    <section className="roadmap-panel"><div className="roadmap-panel-title"><Zap size={18}/> Course Progress</div>
     <div className="roadmap-progress-summary">
      <div className="roadmap-progress-ring" role="img" aria-label={percent+' percent complete'}>
       <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="32" className="ring-track"/><circle cx="40" cy="40" r="32" className="ring-value" strokeDasharray="201.062" strokeDashoffset={201.062*(1-percent/100)}/></svg>
       <strong>{percent}%</strong>
      </div>
      <div><b>Lessons Complete</b><p>{count} of {courseLessons.length} lessons</p></div>
     </div>
     <div className="roadmap-stat-row"><span><Award size={16}/> {student.xp} XP</span><span>{student.streak} Day Streak</span></div>
    </section>
    <section className="roadmap-panel"><div className="roadmap-panel-title"><BookOpenCheck size={18}/> {selected?'Selected Lesson':'Up Next'}</div>
     {chosen?detail(chosen):<div className="roadmap-detail-content"><h3>All Lessons Complete</h3><Link className="btn" href="/challenge">Open Final Challenge</Link></div>}
    </section>
    <section className="roadmap-panel roadmap-lab"><div className="roadmap-panel-title"><FlaskConical size={18}/> Practice Lab</div><p>Build a prompt, check a claim and explore tools for schoolwork.</p><Link className="source" href="/lab">Open Practice Lab <ArrowRight size={15}/></Link></section>
   </aside>
  </div>
  <dialog ref={dialog} className="roadmap-dialog" aria-label="Lesson Details" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
   <div className="roadmap-dialog-inner"><button className="roadmap-close" type="button" onClick={()=>dialog.current?.close()} aria-label="Close Lesson Details">×</button>{chosen&&detail(chosen)}</div>
  </dialog>
 </div>
}
