"use client";
import {titleCase} from '../../lib/title-case';
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap } from "lucide-react";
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
  const { student, completeChallenge, hydrated } = useStudent();
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [newCompletion, setNewCompletion] = useState(false);
  const unlocked = student.completedLessons.length === lessons.length;
  const retake = () => {
    setIndex(0);
    setSelected(null);
    setAnswers([]);
    setNewCompletion(false);
  };
  useEffect(() => {
    if (hydrated && !unlocked) router.replace("/");
  }, [hydrated, router, unlocked]);
  if (!hydrated || !unlocked) return null;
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
        <h1 className="page-title">Final Challenge Results</h1>
        <p className="page-sub">
          {passed
            ? `Your score is ${overall}%. You met the challenge target. Keep learning and applying these skills.`
            : `Your score is ${overall}%. Review your lessons and keep building your skills.`}
        </p>
        <div className="metrics">
          {scores.map((s) => (
            <div className="metric" key={s.category}>
              {s.score}%<span>{labels[s.category]}</span>
            </div>
          ))}
        </div>
        <div className="feedback">{newCompletion ? "Final Challenge Finisher achievement earned · +100 XP" : "Final Challenge Finisher achievement is in your profile."}</div>
        <p className="page-sub" style={{ marginTop: 14, fontSize: 14 }}>
          This score reflects one challenge attempt. It is a learning checkpoint, not a fluency certification.
        </p>
        <div className="challenge-result-actions" style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 10 }}>
          <button className="btn secondary" style={{ marginTop: 22 }} onClick={retake}>Retake Challenge</button>
          <button className="btn" style={{ marginTop: 22 }} onClick={() => router.push("/")}>Return to Roadmap →</button>
        </div>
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
    if (index === challengeQuestions.length - 1) setNewCompletion(completeChallenge());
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
