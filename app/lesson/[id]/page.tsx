"use client";
import {titleCase} from '../../../lib/title-case';
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, BookOpen, Heart, RotateCcw, Lock, HeartCrack, Award, Shield, ShieldX } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { courseLessons, sourcesForLesson } from "../../../lib/course";
import { useStudent } from "../../../lib/student";
import { AnswerEvaluation } from "../../../components/answer-evaluation";
import { lessonIcons } from "../../../components/learning-icons";
type Item =
  | { kind: "read"; index: number }
  | { kind: "question"; index: number }
  | { kind: "apply" };

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const lesson = courseLessons.find((item) => item.id === id);
  const ReadingIcon = lesson ? lessonIcons[lesson.id] || BookOpen : BookOpen;
  const { student, isUnlocked, answer, award, completeLesson, hydrated } =
    useStudent();
  const unlocked = lesson ? isUnlocked(lesson.id) : false;
  useEffect(() => {
    if (hydrated && lesson && !unlocked) router.replace("/");
  }, [hydrated, lesson, router, unlocked]);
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
    [shieldToast, setShieldToast] = useState(false),
    [wrong, setWrong] = useState(false),
    [missed, setMissed] = useState<string[]>([]),
    [correctCount, setCorrectCount] = useState(0),
    [showSources, setShowSources] = useState(false),
    [review, setReview] = useState(false);
  if (!lesson)
    return (
      <div className="lesson-shell">
        <div className="card celebrate">
          <h1>Lesson Not Found.</h1>
          <p>That lesson may have moved or does not exist.</p>
          <Link className="btn" href="/">
            Return to Learning Path
          </Link>
        </div>
      </div>
    );
  if (!hydrated || !unlocked) return null;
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
          <h1>Out of Hearts!</h1>
          <p>Your hearts refill automatically, one every 24 hours. You can also use a refill or extra heart from the shop.</p>
          <Link className="btn" href="/shop">Visit The Shop</Link>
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
          <div className="step-label">Lesson Complete</div>
          <h1>{lesson.title} Complete!</h1>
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
              <h3>Lesson Review</h3>
              {lesson.questions.map((question) => (
                <p key={question.id}>
                  <b>{titleCase(question.title)}</b>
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
              <BookOpen size={17} /> {review ? "Hide Review" : "Review Lesson"}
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
        Sources for This Lesson <span>{showSources ? "−" : "+"}</span>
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
            View All Sources →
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
          <div className="step-label">{lesson.unit} · {lesson.title} · {lesson.estimatedMinutes} Min</div>
          <div className="reading-icon"><ReadingIcon size={32} aria-hidden="true"/></div>
          <div className="step-label">
            Read · {current.index + 1} Of {lesson.readings.length}
          </div>
          <h1>{titleCase(card.heading)}</h1>
          <p>{card.body}</p>
          {current.index === 0 && <div className="key-idea"><b>Learning objective</b><br/>{lesson.objectives.join(" ")}</div>}
          {current.index === 0 && lesson.id === "what-is-ai" && <div className="concept-flow" aria-label="Example workflow"><span>Examples</span><span aria-hidden="true">→</span><span>Patterns</span><span aria-hidden="true">→</span><span>Prediction</span></div>}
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
      const shieldProtected = !isCorrect && student.heartShield;
      answer(lesson.id, question.id, isCorrect, question.xp);
      if (isCorrect) setCorrectCount((count) => count + 1);
      else {
        if (shieldProtected) {
          setShieldToast(true);
          window.setTimeout(() => setShieldToast(false), 3200);
        }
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
            Understand · Check {current.index + 1} Of {lesson.questions.length}
          </div>
          <h1>{titleCase(question.title)}</h1>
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
              {titleCase(option)}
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
        {shieldToast&&<div className="shield-use-toast" role="status" aria-live="polite"><span className="shield-break-art"><Shield className="shield-whole" size={25}/><ShieldX className="shield-broken" size={25}/></span><b>Heart Shield Used</b></div>}
      </div>
    );
  }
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
        <div className="step-label">Apply · Show Your Thinking</div>
        <h1>{titleCase(lesson.application.title)}</h1>
        <p>{lesson.application.prompt}</p>
        <AnswerEvaluation lessonId={lesson.id} response={response} onChange={setResponse} onContinue={()=>{award(`answer:${lesson.id}:apply`,20);goNext()}}/>
        {sourcePanel}
      </motion.article>
    </div>
  );
}
