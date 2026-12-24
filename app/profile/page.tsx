"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const { student, level, reset, saveOnboarding } = useStudent();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const pct = Math.round(
    (student.completedLessons.length / lessons.length) * 100,
  );
  const toward = level.next
    ? Math.round(((student.xp - level.min) / (level.next - level.min)) * 100)
    : 100;
  return (
    <>
      <div className="profile-hero">
        <div>
          <div className="step-label" style={{ color: "#d9d6ff" }}>
            LEVEL {level.level}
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
        <div className="step-label">LEVEL PROGRESS</div>
        <div className="progress" style={{ marginTop: 10 }}>
          <span style={{ width: toward + "%" }} />
        </div>
      </div>
      <div className="metrics">
        <div className="card metric">
          <Flame color="#ff7a45" fill="#ff7a45" /> {student.streak} DAY STREAK
          <span>Active learning days</span>
        </div>
        <div className="card metric">
          <Heart color="#f25c6b" fill="#f25c6b" /> {student.hearts}/
          {student.maxHearts} HEARTS<span>Ready to learn</span>
        </div>
        <div className="card metric">
          <Target size={18} aria-hidden="true"/> {formatLearningTime(student.dailyLearningSeconds)} / 10:00
          <span>Learning time today</span>
        </div>
      </div>
      <div className="card" style={{marginBottom: 20}}><h2>Learning time</h2><p>Total: {formatLearningTime(student.totalLearningSeconds)}</p><p>Recent activity</p>{Object.entries(student.learningHistory).sort(([a],[b])=>b.localeCompare(a)).slice(0,7).map(([date,seconds])=><p key={date}>{date}: {formatLearningTime(seconds)}</p>)}</div>
      <div className="card">
        <div className="step-label">COURSE PROGRESS</div>
        <h2 style={{ margin: "8px 0" }}>Your AI journey</h2>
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
      <div className="unit-title">BADGES</div>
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
          </div>
        ))}
      </div>
      <div className="unit-title">SETTINGS</div>
      <div className="card" style={{maxWidth:620,marginBottom:16}}>
        <h3 style={{marginTop:0}}>Getting started</h3>
        <p className="page-sub">Revisit the introduction to AI Lingo.</p>
        <button className="btn secondary" onClick={()=>{saveOnboarding(initialOnboarding);router.push('/onboarding')}}>Replay onboarding</button>
      </div>
      <div className="card" style={{ maxWidth: 620 }}>
        {confirming ? (
          <>
            <h3 style={{ marginTop: 0 }}>Reset all progress?</h3>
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
            <h3 style={{ marginTop: 0 }}>Start fresh</h3>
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
