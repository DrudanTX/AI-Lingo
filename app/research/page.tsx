'use client';
import {titleCase} from '../../lib/title-case';
import {useState} from 'react';
import Link from 'next/link';
import {research} from '../../lib/data';
import {useStudent} from '../../lib/student';
import '../../components/research-read-control.css';
export default function Research(){
 const {student}=useStudent();
 const [category,setCategory]=useState('All');
 const readCount=research.filter(brief=>student.readResearchBriefs.includes(brief.id)).length;
 const categories=['All',...new Set(research.map(a=>a.category))];
 return <><h1 className="sr-only">Research Center</h1>
 <p className="brief-read-summary">{readCount} / {research.length} Briefs Read</p>
 <div className="source-filters" style={{marginTop:20}}>{categories.map(c=><button key={c} className={c===category?'selected':''} aria-pressed={c===category} onClick={()=>setCategory(c)}>{titleCase(c)}</button>)}</div>
 <div className="grid">{research.filter(a=>category==='All'||a.category===category).map(a=><article className="card article" key={a.id}><div className="step-label">{a.category}{student.readResearchBriefs.includes(a.id)?' · Read':''}</div><h3>{titleCase(a.title)}</h3><p>{a.summary}</p><Link className="btn secondary" href={'/research/'+a.id}>Read Brief →</Link></article>)}</div></>
}
