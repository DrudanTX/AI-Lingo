'use client';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import {ArrowLeft, ArrowRight, BookOpen, BookOpenCheck, Check, Clock3, FlaskConical, Lock, Target} from 'lucide-react';
import {learningModules} from '../../../lib/modules';
import {courseLessons} from '../../../lib/course';
import {useStudent} from '../../../lib/student';
import {moduleIcons,moduleThemes,lessonIcons} from '../../../components/learning-icons';
import '../../module-guide.css';
export default function ModulePage(){
 const {slug}=useParams<{slug:string}>();
 const {student,isUnlocked}=useStudent();
 const module=learningModules.find(m=>m.slug===slug);
 if(!module)return <div className="module-guide"><div className="module-guide-empty"><h1>Unit Guide Not Found</h1><Link className="btn" href="/">Return To Learn</Link></div></div>;
 const lessons=courseLessons.filter(l=>module.units.includes(l.unit));
 const completed=lessons.filter(l=>student.completedLessons.includes(l.id)).length;
 const Icon=moduleIcons[module.slug];
 const theme=moduleThemes[module.slug]||'foundation';
 return <div className="learning-dashboard">
  <div className={'module-guide '+theme}>
   <Link className="module-guide-back" href="/"><ArrowLeft size={16}/> Back To Learn</Link>
   <header className="module-guide-hero">
    <span className="module-guide-mark"><Icon size={29} aria-hidden="true"/></span>
    <div className="module-guide-title"><span>Unit Guide</span><h1>{module.title}</h1><p>{module.description}</p></div>
    <div className="module-guide-counter"><strong>{completed}<span> / {lessons.length}</span></strong><small>Lessons Complete</small></div>
   </header>
   <section className="module-guide-objective"><span><Target size={19} aria-hidden="true"/></span><div><small>Learning Objective</small><p>{module.objective}</p></div></section>
   <div className="module-guide-columns">
    <section className="module-guide-lessons" aria-labelledby="module-lessons-title">
     <div className="module-guide-section-head"><div><span>Your Path</span><h2 id="module-lessons-title">Lessons In This Unit</h2></div><span className="module-guide-time"><Clock3 size={15}/> About {lessons.reduce((n,l)=>n+l.estimatedMinutes,0)} Min</span></div>
     <div className="module-guide-progress"><span style={{width:lessons.length?completed/lessons.length*100+'%':'0%'}}/></div>
     <div className="module-guide-list">
      {lessons.map((l,index)=>{const done=student.completedLessons.includes(l.id),open=isUnlocked(l.id),LessonIcon=lessonIcons[l.id]||BookOpen;return <article className={'module-guide-lesson'+(done?' done':'')+(open?' open':' locked')} key={l.id}>
       <span className="module-guide-step">{done?<Check size={17}/>:String(index+1).padStart(2,'0')}</span>
       <span className="module-guide-lesson-icon"><LessonIcon size={20}/></span>
       <div className="module-guide-lesson-copy"><strong>{l.title}</strong><p>{l.description}</p><small>{l.estimatedMinutes} Min</small></div>
       {open?<Link className="module-guide-lesson-link" href={`/?lesson=${l.id}`} aria-label={`${done?'Review':'Start'} ${l.title} on the learning roadmap`}>{done?'Review':'Start'} <ArrowRight size={16}/></Link>:<span className="module-guide-locked"><Lock size={14}/> Locked</span>}
      </article>})}
     </div>
    </section>
    <aside className="module-guide-side">
     <section className="module-guide-next"><span className="module-guide-side-icon"><BookOpenCheck size={20}/></span><small>Keep Going</small><h2>{completed===lessons.length?'Unit Complete':`${lessons.length-completed} Lessons To Go`}</h2><p>{completed===lessons.length?'You have completed every lesson in this unit. Revisit any lesson to refresh your understanding.':'Continue through the lessons in order. Your next available lesson is ready when you are.'}</p></section>
     <section className="module-guide-practice"><span className="module-guide-side-icon"><FlaskConical size={20}/></span><h2>Put It Into Practice</h2><p>Try a guided activity or revisit the sources behind what you learned.</p><Link href="/lab">Open Practice Lab <ArrowRight size={15}/></Link><Link href="/sources">Research &amp; Sources <ArrowRight size={15}/></Link></section>
    </aside>
   </div>
  </div>
 </div>
}
