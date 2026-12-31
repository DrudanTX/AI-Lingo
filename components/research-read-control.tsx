'use client';
import {CheckCircle2, BookOpenCheck} from 'lucide-react';
import {useStudent} from '../lib/student';
import './research-read-control.css';

export function ResearchReadControl({id}:{id:string}){
 const {student,hydrated,markBriefRead}=useStudent();
 const read=student.readResearchBriefs.includes(id);
 return <div className="brief-read-control">
  <button type="button" className="btn" disabled={!hydrated||read} onClick={()=>markBriefRead(id)}>
   {read?<CheckCircle2 size={17} aria-hidden="true"/>:<BookOpenCheck size={17} aria-hidden="true"/>}
   {read?'Marked as Read':'Mark as Read'}
  </button>
  <p role="status">{read?'This brief counts toward Research Explorer.':'After reading, mark this brief as read to track your progress.'}</p>
 </div>;
}
