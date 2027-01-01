"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {
 Award, BookOpen, Check, ChevronDown, Clock3, Flame, GraduationCap,
 Heart, MessageSquareText, RotateCcw, Target, Trash2, Trophy, Zap
} from "lucide-react";
import {badgePlans, badgeProgress, earnedBadgeIds, badgeProgressUnit} from "../../lib/badges";
import {badgeIcons} from "../../components/badge-icons";
import {DAILY_GOAL_OPTIONS} from "../../lib/daily-goal";
import {initialOnboarding} from "../../lib/onboarding";
import {vocabulary} from "../../lib/data";
import {courseLessons} from "../../lib/course";
import {learningModules} from "../../lib/modules";
import {moduleIcons, moduleThemes} from "../../components/learning-icons";
import {formatLearningTime, levelMilestones, useStudent} from "../../lib/student";
import "./profile.css";

function ProgressBar({label,value,max}:{label:string;value:number;max:number}){
 const bounded=Math.max(0,Math.min(value,max));
 return <div className="profile-progress" role="progressbar" aria-label={label}
  aria-valuemin={0} aria-valuemax={max} aria-valuenow={bounded}>
  <span style={{width:(max?bounded/max*100:0)+"%"}}/>
 </div>;
}
export default function Profile(){
 const {student,level,reset,saveOnboarding,setDailyGoal}=useStudent();
 const router=useRouter();
 const [confirming,setConfirming]=useState(false);
 const completed=courseLessons.filter(l=>student.completedLessons.includes(l.id)).length;
 const levelMax=level.next?level.next-level.min:1;
 const levelValue=level.next?student.totalXp-level.min:1;
 const earnedIds=earnedBadgeIds(student);
 const earned=earnedIds.length;
 return <div className="profile-page">
  <h1 className="sr-only">Profile</h1>

  <section className="profile-level-card" aria-labelledby="profile-level-title">
   <div className="profile-level-heading">
    <span className="profile-level-icon"><GraduationCap size={27} aria-hidden="true"/></span>
    <div><span className="profile-eyebrow">Level {level.level}</span><h2 id="profile-level-title">{level.title}</h2></div>
    <span className="profile-xp"><Zap size={16} aria-hidden="true"/> {student.xp} Current XP</span>
    <span className="profile-xp"><Zap size={16} aria-hidden="true"/> {student.totalXp} Total XP</span>
   </div>
   <div className="profile-level-progress">
    <div><b>Level Progress</b><span>{level.next?`${level.next-student.totalXp} XP to Level ${level.level+1}`:"Highest Level Reached"}</span></div>
    <ProgressBar label="Level progress" value={levelValue} max={levelMax}/>
   </div>
  <div className="level-journey-inline" aria-labelledby="level-journey-title">
   <div className="level-journey-heading"><h3 id="level-journey-title">Level Journey</h3><span>{level.level} of {levelMilestones.length}</span></div>
   <div className="level-journey-track">
    <svg className="level-journey-line" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
     {[0,1,2,3].map(index=>{
      const x=[10,30,50,70,90][index],nextX=[10,30,50,70,90][index+1];
      const mid=(x+nextX)/2;
      const dip=index%2===0?29:7;
      return <g key={index}>
       <path className="journey-line-base" d={`M ${x} 18 C ${x+3} 18, ${mid-3} ${dip}, ${mid} ${dip} C ${mid+3} ${dip}, ${nextX-3} 18, ${nextX} 18`}/>
       {index<level.level-1&&<path className="journey-line-reached" d={`M ${x} 18 C ${x+3} 18, ${mid-3} ${dip}, ${mid} ${dip} C ${mid+3} ${dip}, ${nextX-3} 18, ${nextX} 18`}/>}
      </g>;
     })}
    </svg>
    <ol className="level-journey-list" aria-label="AI Lingo levels">
     {levelMilestones.map(milestone=>{
      const reached=milestone.level<level.level;
      const current=milestone.level===level.level;
      return <li key={milestone.level} className={reached?"reached":current?"current":"upcoming"} aria-current={current?"step":undefined}>
       <span className="level-journey-token">{reached?<Check size={15} aria-hidden="true"/>:<b>{milestone.level}</b>}</span>
       <strong>{milestone.title}</strong><small>{milestone.min.toLocaleString()} XP</small>
      </li>;
     })}
    </ol>
   </div>
  </div>
  </section>



  <section className="profile-section" aria-labelledby="learning-progress-title">
   <div className="profile-section-heading"><div><h2 id="learning-progress-title">Learning Progress</h2></div></div>
   <div className="profile-progress-card">
    <div className="profile-stat-grid">
     <div><BookOpen size={19}/><strong>{completed} / {courseLessons.length}</strong><span>Lessons Complete</span></div>
     <div><MessageSquareText size={19}/><strong>{vocabulary.filter(term=>student.learnedVocabulary.includes(term.id)).length} / {vocabulary.length}</strong><span>Terms Learned</span></div>
     <div><Trophy size={19}/><strong>{student.completedChallenges}</strong><span>Challenges Complete</span></div>
    </div>
    <h3>Module Progress</h3>
    <div className="profile-module-list">{learningModules.map(module=>{
     const lessons=courseLessons.filter(l=>module.units.includes(l.unit));
     const done=lessons.filter(l=>student.completedLessons.includes(l.id)).length;
     const Icon=moduleIcons[module.slug];
     return <div key={module.slug} className={"profile-module "+moduleThemes[module.slug]}>
      <span className="profile-module-icon"><Icon size={19} aria-hidden="true"/></span>
      <div><div className="profile-module-label"><b>{module.title}</b><span>{done} / {lessons.length} Lessons</span></div>
       <ProgressBar label={module.title+" progress"} value={done} max={lessons.length}/>
      </div>
     </div>;
    })}</div>
    <div className="profile-activity">
     <span><Flame size={17}/> <b>{student.streak} Day Streak</b></span>
     <span><Heart size={17}/> <b>{student.hearts} / {student.maxHearts} Hearts</b></span>
     <span><Clock3 size={17}/> <b>{formatLearningTime(student.dailyLearningSeconds)} / {formatLearningTime(student.dailyGoalMinutes*60)} Today</b></span>
    </div>
   </div>
  </section>

  <section className="profile-section" aria-labelledby="achievements-title">
   <div className="profile-section-heading"><div><h2 id="achievements-title">Achievements</h2></div>
    <span className="profile-count">{earned} / {badgePlans.length} Earned</span>
   </div>
   <div className="profile-badge-grid">{badgePlans.map(plan=>{
    const Icon=badgeIcons[plan.id]||Award;
    const {current,total}=badgeProgress(plan,student);
    const unlocked=earnedIds.includes(plan.id);
    const status=unlocked?"earned":current>0?"in-progress":"locked";
    return <article key={plan.id} className={"profile-badge "+status}>
     <span className="profile-badge-icon"><Icon size={21} aria-hidden="true"/></span>
     <div className="profile-badge-copy">
      <div className="profile-badge-heading"><h3>{plan.title}</h3>
       <span className="profile-badge-status">{unlocked?"Earned":current>0?"In Progress":"Locked"}</span></div>
      <p>{plan.description}</p>
      <div className="profile-badge-progress"><ProgressBar label={plan.title+" badge progress"} value={unlocked?total:current} max={total}/>
       <small>{current} / {total} {badgeProgressUnit(plan.rule)}</small></div>
     </div>
    </article>;
   })}</div>
  </section>

  <section className="profile-section" aria-labelledby="settings-title">
   <div className="profile-section-heading"><div><h2 id="settings-title">Settings</h2></div></div>
   <div className="profile-settings-grid">
    <article id="daily-goal" className="profile-setting">
     <div className="profile-setting-main"><span className="profile-setting-icon"><Target size={20}/></span>
      <div><h3>Daily Learning Goal</h3><p>Choose how much time to spend learning each day.</p></div></div>
     <div className="profile-setting-action"><label className="profile-select-label" htmlFor="daily-goal-select">Minutes Per Day</label>
      <div className="profile-select-wrap"><select id="daily-goal-select" value={student.dailyGoalMinutes} onChange={e=>setDailyGoal(Number(e.target.value))}>
       {DAILY_GOAL_OPTIONS.map(minutes=><option key={minutes} value={minutes}>{minutes} Minutes</option>)}
      </select><ChevronDown size={17} aria-hidden="true"/></div></div>
    </article>
    <article className="profile-setting">
     <div className="profile-setting-main"><span className="profile-setting-icon"><RotateCcw size={20}/></span>
      <div><h3>Getting Started</h3><p>Revisit the introduction to AI Lingo.</p></div></div>
     <div className="profile-setting-action"><button className="btn secondary" onClick={()=>{saveOnboarding(initialOnboarding);router.push("/onboarding")}}>Replay Onboarding</button></div>
    </article>
    <article className="profile-setting">
     <div className="profile-setting-main"><span className="profile-setting-icon danger"><Trash2 size={20}/></span>
      <div><h3>Reset Progress</h3><p>{confirming?"This permanently resets your progress on this browser.":"Start fresh by clearing your local learning progress."}</p></div></div>
     <div className="profile-setting-action">{confirming?
      <div className="profile-confirm-actions"><button className="btn secondary" onClick={()=>setConfirming(false)}>Cancel</button><button className="btn profile-danger" onClick={()=>{reset();setConfirming(false)}}>Confirm Reset</button></div>:
      <button className="btn secondary" onClick={()=>setConfirming(true)}>Reset Progress</button>}</div>
    </article>
   </div>
  </section>
 </div>;
}
