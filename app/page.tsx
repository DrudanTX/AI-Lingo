'use client';
import { LearningPath } from '../components/learning-path';
import { useStudent } from '../lib/student';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { Flame, Heart, ShoppingBag } from 'lucide-react';
export default function Home(){
 const {student,hydrated}=useStudent();
 const router=useRouter();
 const show=hydrated&&student.onboarding.status==='in-progress';
 useEffect(()=>{if(show)router.replace('/onboarding')},[show,router]);
 if(!hydrated||show)return <p role="status">Loading your learning path…</p>;
 return <><div className="learn-game-status"><div className="learn-game-stat"><Heart size={19}/><b>{student.hearts}/{student.maxHearts}</b><span>Hearts</span></div><div className="learn-game-stat"><Flame size={19} className={student.streak>1?'streak-lit':''}/><b>{student.streak}</b><span>Day Streak</span></div><Link href="/shop"><ShoppingBag size={17}/> XP Shop</Link></div><LearningPath/></>;
}
