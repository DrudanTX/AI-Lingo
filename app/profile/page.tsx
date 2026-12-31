"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DAILY_GOAL_OPTIONS } from "../../lib/daily-goal";
import { initialOnboarding } from "../../lib/onboarding";
import { Flame, Heart, Zap, BrainCircuit, MessageSquare, PenTool, SearchCheck, Scale, Award, Target } from "lucide-react";
import { vocabulary } from "../../lib/data";
import { courseLessons as lessons } from "../../lib/course";
import { formatLearningTime, useStudent } from "../../lib/student";
const badges = [
  ["beginner", BrainCircuit, "AI Beginner", "Complete AI Foundations"],
  ["lingo", MessageSquare, "Lingo Learner", "Learn 10 AI terms"],
  ["prompt", PenTool, "Prompt Pro", "Master prompting"],
  ["fact", SearchCheck, "Fact Checker", "Complete fact-checking lessons"],
  ["guardian", Scale, "AI Guardian", "Complete Responsible AI"],
  ["fluent", Award, "AI Fluent", "Complete the final challenge"],
] as const;
export default function Profile() {
  const { student, level, reset, saveOnboarding, setDailyGoal } = useStudent();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const pct = Math.round(
    (student.completedLessons.length / lessons.length) * 100,
  );
  const toward = level.next
    ? Math.round(((student.xp - level.min) / (level.next - level.min)) * 100)
    : 100;
  const badgeProgress:Record<string,[number,number]> = {
    beginner:[lessons.slice(0,4).filter(l=>student.completedLessons.includes(l.id)).length,4],
    lingo:[Math.min(student.learnedVocabulary.length,10),10],
    prompt:[Number(student.completedLessons.includes("prompt-engineering")),1],
    fact:[["fact-checking","hallucinations"].filter(id=>student.completedLessons.includes(id)).length,2],
    guardian:[lessons.filter(l=>l.unit==="Responsible AI"&&student.completedLessons.includes(l.id)).length,lessons.filter(l=>l.unit==="Responsible AI").length],
    fluent:[Number(student.finalChallengeCompleted),1]
  };
  return (
    <>
      <div className="profile-hero">
        <div>
          <div className="step-label" style={{ color: "#d9d6ff" }}>
            Level {level.level}
          </div>
          <h1>{level.title}</h1>
          <p>
            {student.xp} XP ·{" "}
            {level.next
              ? `${level.next - student.xp} XP to next level`
              : "Course mastery unlocked"}
          </p>
        </div>
        <div style={{ fontSize: 20, fontWeight: 600 }}><Zap size={18} aria-hidden="true"/> {student.xp} XP</div>
      </div>
      <div className="card" style={{ marginTop: 18 }}>
        <div className="step-label">Level Progress</div>
        <div className="progress" style={{ marginTop: 10 }}>
          <span style={{ width: toward + "%" }} />
        </div>
      </div>
      <div className="metrics">
        <div className="card metric">
          <Flame color="#ff7a45" fill="#ff7a45" /> {student.streak} Day Streak
          <span>Active Learning Days</span>
        </div>
        <div className="card metric">
          <Heart color="#f25c6b" fill="#f25c6b" /> {student.hearts}/
          {student.maxHearts} Hearts<span>Ready to Learn</span>
        </div>
        <div className="card metric">
          <Target size={18} aria-hidden="true"/> {formatLearningTime(student.dailyLearningSeconds)} / {formatLearningTime(student.dailyGoalMinutes * 60)}
          <span>Learning Time Today</span>
        </div>
      </div>
      <div className="card" style={{marginBottom: 20}}><h2>Learning Time</h2><p>Total: {formatLearningTime(student.totalLearningSeconds)}</p><p>Recent activity</p>{Object.entries(student.learningHistory).sort(([a],[b])=>b.localeCompare(a)).slice(0,7).map(([date,seconds])=><p key={date}>{date}: {formatLearningTime(seconds)}</p>)}</div>
      <div className="card">
        <div className="step-label">Course Progress</div>
        <h2 style={{ margin: "8px 0" }}>Your AI Journey</h2>
        <div className="progress">
          <span style={{ width: pct + "%" }} />
        </div>
        <p className="page-sub" style={{ margin: "12px 0 0" }}>
          Lessons completed: {student.completedLessons.length} /{" "}
          {lessons.length} · Vocabulary learned:{" "}
          {student.learnedVocabulary.length} / {vocabulary.length} · Challenges
          completed: {student.completedChallenges}
        </p>
      </div>
      <div className="unit-title">Badges</div>
      <div className="grid">
        {badges.map(([id, Icon, n, d]) => (
          <div
            className={
              "badge " + (!student.unlockedBadges.includes(id) ? "locked" : "")
            }
            key={id}
          >
            <div className="emoji"><Icon size={26} strokeWidth={1.6} aria-hidden="true"/></div>
            <h3>{n}</h3>
            <p>
              {student.unlockedBadges.includes(id)
                ? "Unlocked · "
                : "Locked · "}
              {d}
            </p>
            {badgeProgress[id] && <><div className="progress"><span style={{width:Math.min(100,badgeProgress[id][0]/badgeProgress[id][1]*100)+"%"}}/></div><small>{badgeProgress[id][0]} / {badgeProgress[id][1]} milestones</small></>}
          </div>
        ))}
      </div>
      <div className="unit-title">Settings</div>
      <div id="daily-goal" className="card" style={{maxWidth:620,marginBottom:16,scrollMarginTop:24}}>
        <h3 style={{marginTop:0}}>Daily Learning Goal</h3>
        <p className="page-sub">Choose your learning time per day.</p>
        <label>Minutes Per Day{" "}
          <select value={student.dailyGoalMinutes} onChange={e=>setDailyGoal(Number(e.target.value))}>
            {DAILY_GOAL_OPTIONS.map(minutes=><option key={minutes} value={minutes}>{minutes} Minutes</option>)}
          </select>
        </label>
      </div>
      <div className="card" style={{maxWidth:620,marginBottom:16}}>
        <h3 style={{marginTop:0}}>Getting Started</h3>
        <p className="page-sub">Revisit the introduction to AI Lingo.</p>
        <button className="btn secondary" onClick={()=>{saveOnboarding(initialOnboarding);router.push('/onboarding')}}>Replay Onboarding</button>
      </div>
      <div className="card" style={{ maxWidth: 620 }}>
        {confirming ? (
          <>
            <h3 style={{ marginTop: 0 }}>Reset All Progress?</h3>
            <p className="page-sub">
              This will permanently reset your AI Lingo progress on this
              browser.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                className="btn secondary"
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
              <button
                className="btn"
                style={{ background: "#d94f5d", boxShadow: "0 4px 0 #a53642" }}
                onClick={() => {
                  reset();
                  setConfirming(false);
                }}
              >
                Reset Progress
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 style={{ marginTop: 0 }}>Start Fresh</h3>
            <p className="page-sub">Reset your local learning progress.</p>
            <button
              className="btn secondary"
              onClick={() => setConfirming(true)}
            >
              Reset Progress
            </button>
          </>
        )}
      </div>
    </>
  );
}
