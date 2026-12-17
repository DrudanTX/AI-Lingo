"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, BookOpen, Heart, RotateCcw, Lock, HeartCrack, Award, BrainCircuit, Search, Compass } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { courseLessons, sourcesForLesson } from "../../../lib/course";
import { useStudent } from "../../../lib/student";
type Item =
  | { kind: "read"; index: number }
  | { kind: "question"; index: number }
  | { kind: "apply" };
export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const lesson = courseLessons.find((item) => item.id === id);
  const { student, isUnlocked, answer, completeLesson, restoreHearts } =
    useStudent();
  const items = useMemo<Item[]>(
    () =>
      lesson
        ? [
            ...lesson.readings.map((_, index) => ({
              kind: "read" as const,
              index,
            })),
            ...lesson.questions.map((_, index) => ({
              kind: "question" as const,
              index,
            })),
            { kind: "apply" as const },
          ]
        : [],
    [lesson],
  );
  const [step, setStep] = useState(0),
    [choice, setChoice] = useState<string | null>(null),
    [response, setResponse] = useState(""),
    [wrong, setWrong] = useState(false),
    [missed, setMissed] = useState<string[]>([]),
    [correctCount, setCorrectCount] = useState(0),
    [showSources, setShowSources] = useState(false),
    [review, setReview] = useState(false);
  if (!lesson)
    return (
      <div className="lesson-shell">
        <div className="card celebrate">
          <h1>Lesson not found.</h1>
          <p>That lesson may have moved or does not exist.</p>
          <Link className="btn" href="/">
            Return to Learning Path
          </Link>
        </div>
      </div>
    );
  if (!isUnlocked(lesson.id))
    return (
      <div className="lesson-shell">
        <div className="card celebrate">
          <div className="big"><Lock size={48} aria-hidden="true"/></div>
          <h1>Lesson locked</h1>
          <p>Complete the previous lesson to unlock this one.</p>
          <Link className="btn" href="/">
            Return to Learning Path
          </Link>
        </div>
      </div>
    );
  const current = items[step];
  const done = step >= items.length;
  const goNext = () => {
    setChoice(null);
    setResponse("");
    setStep((value) => value + 1);
  };
  if (student.hearts === 0)
    return (
      <div className="lesson-shell">
        <div className="card celebrate">
          <div className="big"><HeartCrack size={48} aria-hidden="true"/></div>
          <h1>Out of hearts!</h1>
          <p>Review the lesson to restore your hearts and try again.</p>
          <button
            className="btn"
            onClick={() => {
              restoreHearts();
              setStep(0);
              setChoice(null);
              setResponse("");
              setWrong(false);
              setMissed([]);
              setCorrectCount(0);
            }}
          >
            Review Lesson
          </button>
        </div>
      </div>
    );
  if (done) {
    const perfect = missed.length === 0;
    return (
      <div className="lesson-shell">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="card celebrate"
        >
          <div className="big"><Award size={48} aria-hidden="true"/></div>
          <div className="step-label">LESSON COMPLETE</div>
          <h1>{lesson.title} complete!</h1>
          <p>
            You answered{" "}
            <b>
              {correctCount} / {lesson.questions.length}
            </b>{" "}
            knowledge checks correctly.
          </p>
          <div className="metrics">
            <div className="metric">
              +50 XP<span>completion reward</span>
            </div>
            {perfect && (
              <div className="metric">
                +25 XP<span>perfect lesson bonus</span>
              </div>
            )}
            <div className="metric">
              Next up<span>unlocked</span>
            </div>
          </div>
          <p className="page-sub" style={{ fontSize: 14 }}>
            Concepts learned: {lesson.objectives.join(" · ")}
          </p>
          {review && (
            <div className="lesson-review">
              <h3>Lesson review</h3>
              {lesson.questions.map((question) => (
                <p key={question.id}>
                  <b>{question.title}</b>
                  <br />
                  {question.explanation}
                </p>
              ))}
            </div>
          )}
          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              className="btn secondary"
              onClick={() => setReview(!review)}
            >
              <BookOpen size={17} /> {review ? "Hide review" : "Review lesson"}
            </button>
            <button
              className="btn secondary"
              onClick={() => {
                setStep(0);
                setChoice(null);
                setResponse("");
                setWrong(false);
                setMissed([]);
                setCorrectCount(0);
              }}
            >
              <RotateCcw size={17} /> Retry
            </button>
            <button
              className="btn"
              onClick={() => {
                completeLesson(lesson.id, perfect);
                router.push("/");
              }}
            >
              Continue Learning →
            </button>
          </div>
        </motion.div>
      </div>
    );
  }
  const sourcePanel = (
    <div className="lesson-sources">
      <button
        onClick={() => setShowSources(!showSources)}
        aria-expanded={showSources}
      >
        Sources for this lesson <span>{showSources ? "−" : "+"}</span>
      </button>
      {showSources && (
        <div>
          {sourcesForLesson(lesson.id).map((source) => (
            <a
              key={source.id}
              target="_blank"
              rel="noreferrer"
              href={source.url}
            >
              {source.organization} — {source.title} ↗
            </a>
          ))}
          <Link href={"/sources?unit=" + encodeURIComponent(lesson.unit)}>
            View all sources →
          </Link>
        </div>
      )}
    </div>
  );
  if (current.kind === "read") {
    const card = lesson.readings[current.index];
    return (
      <div className="lesson-shell">
        <header className="lesson-top">
          <Link href="/" aria-label="Return to learning path">
            <ArrowLeft />
          </Link>
          <div className="progress" style={{ flex: 1 }}>
            <span style={{ width: `${((step + 1) / items.length) * 100}%` }} />
          </div>
          <b>
            {step + 1}/{items.length}
          </b>
          <div className="hearts">
            <Heart size={19} fill="#f25c6b" color="#f25c6b" /> {student.hearts}
          </div>
        </header>
        <motion.article
          key={step}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          className="card lesson-card"
        >
          <div className="reading-icon">{current.index === 0 ? <BrainCircuit size={32} aria-hidden="true"/> : current.index === 1 ? <Search size={32} aria-hidden="true"/> : <Compass size={32} aria-hidden="true"/>}</div>
          <div className="step-label">
            READ · {current.index + 1} OF {lesson.readings.length}
          </div>
          <h1>{card.heading}</h1>
          <p>{card.body}</p>
          <div className="example-box">
            <b>Real-world example</b>
            <br />
            {card.example}
          </div>
          <div className="key-idea">
            <b>Key idea</b>
            <br />
            {card.keyIdea}
          </div>
          <div style={{ marginTop: 28 }}>
            <button className="btn" onClick={goNext}>
              Continue →
            </button>
          </div>
          {sourcePanel}
        </motion.article>
      </div>
    );
  }
  if (current.kind === "question") {
    const question = lesson.questions[current.index];
    const options = question.options.includes(question.correctAnswer)
      ? question.options
      : [question.correctAnswer, ...question.options.slice(0, 2)];
    const select = (option: string) => {
      if (choice) return;
      setChoice(option);
      const isCorrect = option === question.correctAnswer;
      answer(lesson.id, question.id, isCorrect, question.xp);
      if (isCorrect) setCorrectCount((count) => count + 1);
      else {
        setWrong(true);
        setMissed((list) => [...list, question.title]);
      }
    };
    return (
      <div className="lesson-shell">
        <header className="lesson-top">
          <Link href="/" aria-label="Return to learning path">
            <ArrowLeft />
          </Link>
          <div className="progress" style={{ flex: 1 }}>
            <span style={{ width: `${((step + 1) / items.length) * 100}%` }} />
          </div>
          <b>
            {step + 1}/{items.length}
          </b>
          <div className="hearts">
            <Heart size={19} fill="#f25c6b" color="#f25c6b" /> {student.hearts}
          </div>
        </header>
        <motion.article
          key={step}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          className="card lesson-card"
        >
          <div className="step-label">
            UNDERSTAND · CHECK {current.index + 1} OF {lesson.questions.length}
          </div>
          <h1>{question.title}</h1>
          <p>{question.content}</p>
          {options.map((option) => (
            <button
              key={option}
              className={
                "choice " +
                (choice
                  ? option === question.correctAnswer
                    ? "correct"
                    : option === choice
                      ? "wrong"
                      : ""
                  : "")
              }
              onClick={() => select(option)}
              aria-pressed={choice === option}
            >
              {option}
            </button>
          ))}
          {choice && (
            <div
              className={
                "feedback " +
                (choice === question.correctAnswer ? "" : "wrong-feedback")
              }
            >
              {choice === question.correctAnswer
                ? `Correct! +${question.xp} XP`
                : `Not quite! ${question.explanation}`}
            </div>
          )}
          <div style={{ marginTop: 28 }}>
            <button className="btn" disabled={!choice} onClick={goNext}>
              Continue →
            </button>
          </div>
          {sourcePanel}
        </motion.article>
      </div>
    );
  }
  const responseReady = response.trim().split(/\s+/).length >= 6;
  return (
    <div className="lesson-shell">
      <header className="lesson-top">
        <Link href="/" aria-label="Return to learning path">
          <ArrowLeft />
        </Link>
        <div className="progress" style={{ flex: 1 }}>
          <span style={{ width: `${((step + 1) / items.length) * 100}%` }} />
        </div>
        <b>
          {step + 1}/{items.length}
        </b>
        <div className="hearts">
          <Heart size={19} fill="#f25c6b" color="#f25c6b" /> {student.hearts}
        </div>
      </header>
      <motion.article
        key={step}
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        className="card lesson-card"
      >
        <div className="step-label">APPLY · SHOW YOUR THINKING</div>
        <h1>{lesson.application.title}</h1>
        <p>{lesson.application.prompt}</p>
        <label htmlFor="application-response" style={{ fontWeight: 800 }}>
          Your response
        </label>
        <textarea
          id="application-response"
          className="apply"
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          placeholder="Use a real example and explain your reasoning…"
        />
        {responseReady && (
          <div className="feedback">
            Nice work. This MVP checks that you wrote a complete response; it
            does not judge your ideas with AI. Use the hints to self-check:{" "}
            {lesson.application.hints.join(" · ")}
          </div>
        )}
        <div style={{ marginTop: 28 }}>
          <button
            className="btn"
            disabled={!responseReady}
            onClick={() => {
              answer(lesson.id, "apply", true, 20);
              goNext();
            }}
          >
            Finish lesson →
          </button>
        </div>
        {sourcePanel}
      </motion.article>
    </div>
  );
}
