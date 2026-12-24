'use client';
import { LearningPath } from '../components/learning-path';
import { useStudent } from '../lib/student';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
export default function Home(){
 const {student,hydrated}=useStudent();
 const router=useRouter();
 const show=hydrated&&student.onboarding.status==='in-progress';
 useEffect(()=>{if(show)router.replace('/onboarding')},[show,router]);
 if(!hydrated||show)return <p role="status">Loading your learning path…</p>;
 return <LearningPath/>;
}
