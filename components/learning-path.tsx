'use client';
import {useEffect, useRef, useState, type CSSProperties} from 'react';
import Link from 'next/link';
import {ArrowRight, Award, BookOpen, BookOpenCheck, CircleHelp, Check, Clock3, Flame, Lock, LockOpen, Target, Trophy, Zap} from 'lucide-react';
import {lessonIcons as icons, moduleIcons, moduleThemes} from './learning-icons';
import {courseLessons, type CourseLesson} from '../lib/course';
import {learningModules} from '../lib/modules';
import {formatLearningTime, useStudent} from '../lib/student';
import {DetailArtwork, TrackOrnament, UnitArtwork} from './roadmap-art';

const xAt=(i:number)=>[90,128,90,52][i%4];
const yAt=(i:number)=>60+i*120;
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
 const [dialogOpen,setDialogOpen]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 const sidebar=useRef<HTMLElement>(null);
 const count=courseLessons.filter(l=>student.completedLessons.includes(l.id)).length;
 const chosen=courseLessons.find(l=>l.id===selected)||next;
 const percent=Math.round(count/courseLessons.length*100);
 const goalSeconds=student.dailyGoalMinutes*60;
 const dailyPercent=Math.min(100,Math.floor(student.dailyLearningSeconds/goalSeconds*100));
 useEffect(()=>{
  if(!hydrated)return;
  const params=new URLSearchParams(window.location.search);
  const requested=params.get('lesson');
  const requestedExists=requested&&courseLessons.some(lesson=>lesson.id===requested);
  const targetId=requestedExists?requested:next?.id;
  if(!targetId)return;
  const target=document.getElementById('roadmap-lesson-'+targetId);
  if(!target)return;
  const returningFromLesson=sessionStorage.getItem('ai-lingo-return-from-lesson')==='true';
  if(returningFromLesson)sessionStorage.removeItem('ai-lingo-return-from-lesson');
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastTargetTop=target.getBoundingClientRect().top;
  let stableFrames=0;
  const scrollStartedAt=performance.now();
  let frame=0;
  let fallback=0;
  let cancelled=false;
  const clearScrollWait=()=>{
   cancelled=true;
   if(frame)cancelAnimationFrame(frame);
   window.clearTimeout(fallback);
  };
  target.scrollIntoView({block:'center',behavior:reducedMotion?'instant':'smooth'});
  if(requestedExists){
   let opened=false;
   const openDetails=()=>{
    if(opened)return;
    opened=true;
    clearScrollWait();
    setSelected(requested);
    setDialogOpen(true);
    window.history.replaceState(window.history.state,'',window.location.pathname);
   };
   const waitForScroll=()=>{
    if(cancelled)return;
    const currentTop=target.getBoundingClientRect().top;
    stableFrames=Math.abs(currentTop-lastTargetTop)<1?stableFrames+1:0;
    lastTargetTop=currentTop;
    if(stableFrames>=8&&performance.now()-scrollStartedAt>=280){
     openDetails();
     return;
    }
    frame=requestAnimationFrame(waitForScroll);
   };
   frame=requestAnimationFrame(waitForScroll);
   fallback=window.setTimeout(openDetails,8000);
   return ()=>{
    clearScrollWait();
   };
  }
 },[hydrated,next?.id]);
 useEffect(()=>{
  const element=dialog.current;
  if(!element)return;
  if(dialogOpen&&!element.open)element.showModal();
  else if(!dialogOpen&&element.open)element.close();
 },[dialogOpen,selected]);
 useEffect(()=>{
  const rail=sidebar.current;
  if(!rail)return;
  let frame=0;
  const updateHeight=()=>{
   frame=0;
   rail.style.setProperty('--roadmap-sidebar-height',rail.getBoundingClientRect().height+'px');
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(updateHeight)};
  const observer=new ResizeObserver(schedule);
  observer.observe(rail);
  window.addEventListener('resize',schedule);
  updateHeight();
  return ()=>{
   observer.disconnect();
   window.removeEventListener('resize',schedule);
   if(frame)cancelAnimationFrame(frame);
  };
 },[]);
 function selectLesson(id:string){
  setSelected(id);
  setDialogOpen(true);
 }
 function starting(){sessionStorage.setItem('ai-lingo-return-from-lesson','true');setDialogOpen(false);}
 function detail(lesson:CourseLesson,showStatus=true){
  const done=student.completedLessons.includes(lesson.id),open=isUnlocked(lesson.id);
  const previous=courseLessons[courseLessons.findIndex(l=>l.id===lesson.id)-1];
  const Icon=icons[lesson.id]||CircleHelp;
  return <div className="roadmap-detail-content">
   <div className={'roadmap-detail-visual '+(['foundation','practical','responsible'][learningModules.findIndex(m=>m.units.includes(lesson.unit))]||'foundation')}>
    <div className="roadmap-detail-icon"><Icon size={25}/></div><DetailArtwork/>
   </div>
   {showStatus&&<span className="roadmap-eyebrow">{done?'Completed Lesson':open?'Available Lesson':'Locked Lesson'}</span>}
   <h3>{lesson.title}</h3><p>{lesson.description}</p>
   <div className="roadmap-detail-meta"><span><BookOpen size={15}/> {lesson.unit}</span><span>{lesson.estimatedMinutes} min</span></div>
   {open?<Link className="btn roadmap-action" href={'/lesson/'+lesson.id} onClick={starting}>{done?'Review Lesson':'Start Lesson'} <ArrowRight size={16}/></Link>
    :<p className="roadmap-lock-note"><Lock size={16}/> Complete {previous?.title||'the previous lesson'} to unlock.</p>}
  </div>
 }
 return <div className="roadmap-page">
  <h1 className="sr-only">Learning Path</h1>
  <div className="roadmap-layout">
   <div className="roadmap-units" aria-label="Learning Path">
    {learningModules.map((module,index)=>{
     const lessons=courseLessons.filter(l=>module.units.includes(l.unit));
     const done=lessons.filter(l=>student.completedLessons.includes(l.id)).length;
     const Icon=moduleIcons[module.slug];
     return <section key={module.slug} className={'roadmap-unit '+moduleThemes[module.slug]}>
      <header className="roadmap-unit-header">
       <div className="roadmap-unit-icon"><Icon size={26}/></div>
       <div className="roadmap-unit-title"><span>Unit {index+1}</span><h2>{module.title}</h2><p>{module.description}</p></div>
       <UnitArtwork unit={index}/>
       <Link className="roadmap-guide" href={'/modules/'+module.slug}><BookOpen size={16}/> <span>Unit Guide</span></Link>
      </header>
      <div className="roadmap-track">
       <TrackOrnament side="left"/><TrackOrnament side="right"/>
       <svg className="roadmap-line" viewBox={'0 0 180 '+(lessons.length*120)} preserveAspectRatio="none" aria-hidden="true">
        <path d={pathFor(lessons.length)} className="roadmap-line-edge"/>
        <path d={pathFor(lessons.length)} className="roadmap-line-base"/>
        {lessons.slice(0,-1).map((l,i)=>student.completedLessons.includes(l.id)&&<path key={l.id} d={'M '+xAt(i)+' '+yAt(i)+' C '+xAt(i)+' '+(yAt(i)+56)+', '+xAt(i+1)+' '+(yAt(i)+56)+', '+xAt(i+1)+' '+yAt(i+1)} className="roadmap-line-done"/>)}
        <path d={pathFor(lessons.length)} className="roadmap-line-center"/>
       </svg>
       {lessons.map((lesson,i)=>{
        const done=student.completedLessons.includes(lesson.id),open=isUnlocked(lesson.id),current=next?.id===lesson.id;
        const StatusIcon=icons[lesson.id]||CircleHelp;
        const state=done?'done':current?'current':open?'available':'locked';
        return <div key={lesson.id} id={'roadmap-lesson-'+lesson.id} data-roadmap-current={current?'true':undefined} className={'roadmap-row '+state}>
         <span className="roadmap-node-slot" style={{'--node-x':xAt(i)/180*100+'%'} as CSSProperties}>
          <button type="button" className="roadmap-node-hit" aria-current={current?'step':undefined} onClick={()=>selectLesson(lesson.id)} aria-label={lesson.title+', '+(done?'Completed':current?'Current Lesson':open?'Available':'Locked')}/>
          <span className="roadmap-node" aria-hidden="true">
           {done?<Check size={28}/>:<StatusIcon size={28}/>}
           {!open&&<span className="roadmap-lock"><Lock size={12}/></span>}
          </span>
          {current&&<span className="roadmap-start-tag" aria-hidden="true">{count?'Continue':'Start'}</span>}
          <span className="roadmap-row-label" aria-hidden="true"><strong>{lesson.title}</strong></span>
         </span>
        </div>
       })}
      </div>
      <div className="roadmap-unit-footer"><span>{done} of {lessons.length} Lessons Complete</span><div className="progress"><span style={{width:done/lessons.length*100+'%'}}/></div></div>
     </section>
    })}
    <section className={'roadmap-finish'+(student.finalChallengeCompleted?' complete':count===courseLessons.length?'':' locked')}><span><Trophy size={25}/></span><div><h2>{student.finalChallengeCompleted?'Final Challenge Complete':'Final Challenge'}</h2><p>{student.finalChallengeCompleted?'All lessons complete. You finished the final challenge.':count===courseLessons.length?'All lessons complete. Your final challenge is ready.':'Complete all lessons to unlock the challenge.'}</p></div>{student.finalChallengeCompleted?<Link href="/challenge" className="roadmap-challenge-button completed"><Check size={15}/> Retake Challenge</Link>:count===courseLessons.length?<Link href="/challenge" className="roadmap-challenge-button"><LockOpen size={15}/> Start Challenge</Link>:<span className="roadmap-challenge-button disabled" aria-disabled="true"><Lock size={15}/> Start Challenge</span>}</section>
   </div>
   <aside ref={sidebar} className="roadmap-sidebar" aria-label="Learning Overview">
    <section className="roadmap-panel"><div className="roadmap-panel-title"><Zap size={18}/> Course Progress</div>
     <div className="roadmap-progress-summary">
      <div className="roadmap-progress-ring" role="img" aria-label={percent+' percent complete'}>
       <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="32" className="ring-track"/><circle cx="40" cy="40" r="32" className="ring-value" strokeDasharray="201.062" strokeDashoffset={201.062*(1-percent/100)}/></svg>
       <strong>{percent}%</strong>
      </div>
      <div><b>Lessons Complete</b><p>{count} of {courseLessons.length} lessons</p></div>
     </div>
     <div className="roadmap-stat-row"><span><Award size={16}/> {student.totalXp} Total XP</span><span><Flame size={16}/> {student.streak} Day Streak</span></div>
    </section>
    <section className="roadmap-panel roadmap-next-panel"><div className="roadmap-panel-title"><BookOpenCheck size={18}/> {next?'Next Lesson':'Course Status'}</div>
     {next?detail(next,false):<div className="roadmap-detail-content"><h3>{student.finalChallengeCompleted?'Final Challenge Complete':'All Lessons Complete'}</h3><p>{student.finalChallengeCompleted?'Every lesson and the final challenge are complete. You can revisit any part of the learning path.':'You completed every lesson. The final challenge is ready when you are.'}</p><Link className="btn" href="/challenge">{student.finalChallengeCompleted?'Retake Final Challenge':'Open Final Challenge'}</Link></div>}
    </section>
    <section className="roadmap-panel daily-progress-card">
     <div className="roadmap-panel-title"><Target size={18}/> Daily Progress</div>
     <div className="daily-progress-time"><span><Clock3 size={17}/> <b>{formatLearningTime(student.dailyLearningSeconds)}</b></span><small>of {student.dailyGoalMinutes} min</small></div>
     <div className="daily-progress-track" role="progressbar" aria-label="Daily learning goal" aria-valuemin={0} aria-valuemax={goalSeconds} aria-valuenow={Math.max(0,Math.min(goalSeconds,Math.floor(student.dailyLearningSeconds)))}>
      <span style={{width:dailyPercent+'%'}}/>
     </div>
     <p>{dailyPercent>=100?'Daily goal reached. Nice work!':'Learning Time Today'}</p>
     <Link className="daily-goal-link" href="/profile#daily-goal">Edit Daily Goal <ArrowRight size={14}/></Link>
    </section>
   </aside>
  </div>
  <dialog ref={dialog} className="roadmap-dialog" aria-label="Lesson Details" onClose={()=>setDialogOpen(false)} onClick={e=>{if(e.target===e.currentTarget)setDialogOpen(false)}}>
   <div className="roadmap-dialog-inner"><button className="roadmap-close" type="button" onClick={()=>setDialogOpen(false)} aria-label="Close Lesson Details">×</button>{chosen&&detail(chosen)}</div>
  </dialog>
 </div>
}
