'use client';
import {titleCase} from '../../lib/title-case';
import {useState} from 'react';
import Link from 'next/link';
import {research} from '../../lib/data';
export default function Research(){
 const [category,setCategory]=useState('All');
 const categories=['All',...new Set(research.map(a=>a.category))];
 return <><h1 className="page-title">Research Center</h1><p className="page-sub">Explore evidence and apply it to schoolwork.</p>
 <div className="source-filters" style={{marginTop:20}}>{categories.map(c=><button key={c} className={c===category?'selected':''} aria-pressed={c===category} onClick={()=>setCategory(c)}>{titleCase(c)}</button>)}</div>
 <div className="grid">{research.filter(a=>category==='All'||a.category===category).map(a=><article className="card article" key={a.id}><div className="step-label">{a.category}</div><h3>{titleCase(a.title)}</h3><p>{a.summary}</p><Link className="btn secondary" href={'/research/'+a.id}>Read Brief →</Link></article>)}</div></>
}
