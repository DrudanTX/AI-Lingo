'use client';
import {useEffect} from 'react';
import {Award,Sparkles,X} from 'lucide-react';
import {badgePlans} from '../lib/badges';
import {badgeIcons} from './badge-icons';
import './achievement-toast.css';

export function AchievementToast({id,onDismiss}:{id:string;onDismiss:()=>void}){
 const badge=badgePlans.find(b=>b.id===id);
 useEffect(()=>{
  const timer=window.setTimeout(onDismiss,6500);
  return ()=>window.clearTimeout(timer);
 },[id,onDismiss]);
 if(!badge)return null;
 const Icon=badgeIcons[id]||Award;
 return <div className="achievement-toast" role="status" aria-live="polite" aria-atomic="true">
  <div className="achievement-medallion"><span className="achievement-sparkle one" aria-hidden="true">✦</span>
   <Icon size={28} aria-hidden="true"/><span className="achievement-sparkle two" aria-hidden="true">✧</span></div>
  <div className="achievement-copy"><span><Sparkles size={13} aria-hidden="true"/> Achievement Unlocked</span>
   <strong>{badge.title}</strong><p>{badge.description}</p>
  </div>
  <button type="button" onClick={onDismiss} aria-label="Dismiss achievement"><X size={17}/></button>
 </div>;
}
