"use client";
import {titleCase} from '../../lib/title-case';
import { useState } from "react";
import { Lock, GraduationCap } from "lucide-react";
import { challengeQuestions } from "../../lib/data";
import { courseLessons as lessons } from "../../lib/course";
import { useStudent } from "../../lib/student";
const labels: Record<string, string> = {
  knowledge: "AI Knowledge",
  tools: "AI Tools",
  thinking: "Critical Thinking",
  ethics: "AI Ethics",
};
export default function Challenge() {
  const { student, completeChallenge } = useStudent();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const unlocked = student.completedLessons.length === lessons.length;
  if (!unlocked)
    return (
      <div className="card challenge-gate">
        <div className="big"><Lock size={48} aria-hidden="true"/></div>
        <h1 className="page-title">AI Lingo Final Challenge</h1>
        <p className="page-sub">
          Complete all required lessons to unlock the AI Lingo Final Challenge.
        </p>
        <div
          className="progress"
          style={{ maxWidth: 430, margin: "20px auto" }}
        >
          <span
            style={{
              width:
                (student.completedLessons.length / lessons.length) * 100 + "%",
            }}
          />
        </div>
        <b>
          {student.completedLessons.length} of {lessons.length} lessons complete
        </b>
      </div>
    );
  const done = index === challengeQuestions.length;
  if (done) {
    const scores = Object.keys(labels).map((category) => {
      const qs = challengeQuestions.filter((q) => q.category === category);
      return {
        category,
        score: qs.length
          ? Math.round(
              (qs.filter(
                (q) => answers[challengeQuestions.indexOf(q)] === q.answer,
              ).length /
                qs.length) *
                100,
            )
          : 0,
      };
    });
    const overall = Math.round(
      scores.reduce((total, s) => total + s.score, 0) / scores.length,
    );
    const passed = overall >= 70;
    return (
      <div className="card celebrate">
        <div className="big"><GraduationCap size={48} aria-hidden="true"/></div>
        <h1 className="page-title">{overall}% AI Fluency</h1>
        <p className="page-sub">
          {passed
            ? "You've become AI Fluent!"
            : "Keep learning and try again when you’re ready."}
        </p>
        <div className="metrics">
          {scores.map((s) => (
            <div className="metric" key={s.category}>
              {s.score}%<span>{labels[s.category]}</span>
            </div>
          ))}
        </div>
        {passed && (
          <div className="feedback">AI Fluent badge unlocked! +100 XP</div>
        )}
        {!student.finalChallengeCompleted && (
          <button
            className="btn"
            style={{ marginTop: 22 }}
            onClick={() => completeChallenge(passed)}
          >
            {passed ? "Claim Your Achievement" : "Save This Attempt"}
          </button>
        )}
      </div>
    );
  }
  const q = challengeQuestions[index];
  const choose = (choice: number) => {
    if (selected !== null) return;
    setSelected(choice);
  };
  const advance = () => {
    setAnswers([...answers, selected!]);
    setSelected(null);
    setIndex((x) => x + 1);
  };
  return (
    <div className="lesson-shell">
      <div className="lesson-top">
        <div className="progress" style={{ flex: 1 }}>
          <span
            style={{ width: `${(index / challengeQuestions.length) * 100}%` }}
          />
        </div>
        <b>
          {index + 1} / {challengeQuestions.length}
        </b>
      </div>
      <div className="card lesson-card">
        <div className="step-label">Final Challenge · {labels[q.category]}</div>
        <h1>{titleCase(q.question)}</h1>
        {q.options.map((option, i) => (
          <button
            className={
              "choice " +
              (selected !== null
                ? i === q.answer
                  ? "correct"
                  : i === selected
                    ? "wrong"
                    : ""
                : "")
            }
            onClick={() => choose(i)}
            key={option}
          >
            {titleCase(option)}
          </button>
        ))}
        {selected !== null && (
          <div
            className={
              "feedback " + (selected === q.answer ? "" : "wrong-feedback")
            }
          >
            {selected === q.answer
              ? "Strong reasoning!"
              : "Not quite — consider the most responsible, evidence-based action."}
          </div>
        )}
        <div style={{ marginTop: 25 }}>
          <button
            className="btn"
            disabled={selected === null}
            onClick={advance}
          >
            {index === challengeQuestions.length - 1
              ? "See Results →"
              : "Next Scenario → "}
          </button>
        </div>
      </div>
    </div>
  );
}
