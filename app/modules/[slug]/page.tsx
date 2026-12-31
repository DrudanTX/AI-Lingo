'use client';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import {ArrowLeft, ArrowRight, BookOpen, Check, Lock} from 'lucide-react';
import {learningModules} from '../../../lib/modules';
import {courseLessons} from '../../../lib/course';
import {useStudent} from '../../../lib/student';
export default function ModulePage(){
 const {slug}=useParams<{slug:string}>();
 const {student,isUnlocked}=useStudent();
 const module=learningModules.find(m=>m.slug===slug);
 if(!module)return <div className="card"><h1>Module Not Found</h1><Link className="btn" href="/">Return to Dashboard</Link></div>;
 const lessons=courseLessons.filter(l=>module.units.includes(l.unit));
 const completed=lessons.filter(l=>student.completedLessons.includes(l.id)).length;
 return <div className="learning-dashboard">
  <Link className="source" href="/"><ArrowLeft size={15}/> Learning Dashboard</Link>
  <header className="dashboard-hero" style={{marginTop:18,gridTemplateColumns:'1fr'}}><div><span className="dashboard-kicker">Learning Module</span><h1>{module.title}</h1><p>{module.description}</p></div></header>
  <section className="card" style={{marginTop:18}}><h2>Learning Objective</h2><p>{module.objective}</p><div className="progress"><span style={{width:completed/lessons.length*100+'%'}}/></div><p>{completed} of {lessons.length} lessons complete · About {lessons.reduce((n,l)=>n+l.estimatedMinutes,0)} minutes</p></section>
  <section className="lesson-group foundation" style={{marginTop:18}}><h2>Lessons</h2>
   {lessons.map(l=>{const done=student.completedLessons.includes(l.id),open=isUnlocked(l.id);return <div className="lesson-list-row" key={l.id}><span className="lesson-state">{done?<Check size={18}/>:open?<BookOpen size={18}/>:<Lock size={18}/>}</span><div><strong>{l.title}</strong><p>{l.description} · {l.estimatedMinutes} min</p></div>{open?<Link href={'/lesson/'+l.id}>{done?'Review':'Start'} <ArrowRight size={15}/></Link>:<small>Locked</small>}</div>})}
  </section>
  <section className="card" style={{marginTop:18}}><h2>Practice and Evidence</h2><p>Try an academic exercise or consult the sources behind these lessons.</p><Link className="source" href="/lab">Open Practice Lab →</Link> · <Link className="source" href="/sources">References →</Link></section>
 </div>
}
