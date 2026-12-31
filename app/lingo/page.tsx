"use client";

import { titleCase } from "../../lib/title-case";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  CircleHelp,
  LibraryBig,
  LockKeyhole,
  Search,
  Shuffle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { vocabulary, type Vocab } from "../../lib/data";
import { courseLessons } from "../../lib/course";
import { useStudent } from "../../lib/student";
import "./lingo.css";

type GlossaryView = "home" | "quiz" | "collection" | "result";
const QUIZ_SIZE = 10;
const lessonForTerm: Record<string, string> = {
  "artificial-intelligence": "what-is-ai",
  "machine-learning": "machine-learning",
  algorithm: "algorithms",
  model: "models",
  dataset: "data",
  "training-data": "data",
  inference: "models",
  "generative-ai": "generative-ai",
  prompt: "prompts",
  token: "tokens",
  "context-window": "tokens",
  "fine-tuning": "machine-learning",
  hallucination: "hallucinations",
  bias: "bias",
  "deep-learning": "machine-learning",
  "neural-network": "machine-learning",
  "ai-agent": "models",
  "multimodal-ai": "generative-ai",
  embedding: "machine-learning",
  "computer-vision": "machine-learning",
};

function shuffled<T,>(items: readonly T[]) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function UnlockTip() {
  return (
    <span className="glossary-tip-wrap">
      <button
        type="button"
        className="glossary-tip-button"
        aria-label="Get a question about a term correct on a quiz to unlock it"
        title="Get a question about a term correct on a quiz to unlock it"
      >
        <CircleHelp size={15} aria-hidden="true" />
      </button>
      <span className="glossary-tooltip" role="tooltip">Get a question about a term correct on a quiz to unlock it.</span>
    </span>
  );
}

function GlossaryTermCard({ term, unlocked }: { term: Vocab; unlocked: boolean }) {
  const lesson = courseLessons.find((item) => item.id === lessonForTerm[term.id]);
  return (
    <article className={`glossary-term-card${unlocked ? "" : " locked"}`}>
      <div className="glossary-term-meta">
        <span>{term.category}</span>
        {unlocked ? <BookOpenCheck size={17} aria-label="Unlocked" /> : <LockKeyhole size={16} aria-label="Locked" />}
      </div>
      <h3>{titleCase(term.term)}</h3>
      {unlocked ? (
        <>
          <p>{term.definition}</p>
          <div className="glossary-example"><strong>Example</strong><span>{term.example}</span></div>
        </>
      ) : (
        <div className="glossary-learn-link">
          <span>Learn This Term In</span>
          {lesson ? <Link href={`/?lesson=${lesson.id}`}>{lesson.title} <ArrowRight size={15} /></Link> : <span>Related Lessons</span>}
        </div>
      )}
    </article>
  );
}

export default function Lingo() {
  const { student, learnTerm, lockTerm, setQuizActive } = useStudent();
  const [view, setView] = useState<GlossaryView>("home");
  const [query, setQuery] = useState("");
  const [quizTerms, setQuizTerms] = useState<Vocab[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [newlyUnlocked, setNewlyUnlocked] = useState(0);
  const [answerFeedback, setAnswerFeedback] = useState("");
  useEffect(() => {
    setQuizActive(view === "quiz");
    return () => setQuizActive(false);
  }, [setQuizActive, view]);
  const learnedTerms = vocabulary.filter((term) =>
    student.learnedVocabulary.includes(term.id),
  );
  const reviewLesson = [...courseLessons].reverse().find((lesson) =>
    student.completedLessons.includes(lesson.id),
  );
  const recentlyUnlocked = learnedTerms
    .filter((term) => Date.now() - (student.vocabularyUnlockTimes[term.id] || 0) < 24 * 60 * 60 * 1000)
    .sort((a, b) => student.vocabularyUnlockTimes[b.id] - student.vocabularyUnlockTimes[a.id]);
  const current = quizTerms[questionIndex];
  const options = useMemo(() => {
    if (!current) return [];
    const distractors = shuffled(
      vocabulary.filter((term) => term.id !== current.id),
    ).slice(0, 3);
    return shuffled([current, ...distractors]);
  }, [current]);
  const visibleTerms = vocabulary.filter((term) => {
    const unlocked = student.learnedVocabulary.includes(term.id);
    const searchable = unlocked
      ? `${term.term} ${term.definition} ${term.example} ${term.category}`
      : `${term.term} ${term.category}`;
    return searchable.toLowerCase().includes(query.toLowerCase());
  });
  const visibleUnlockedTerms = visibleTerms.filter((term) =>
    student.learnedVocabulary.includes(term.id),
  );
  const visibleLockedTerms = visibleTerms.filter((term) =>
    !student.learnedVocabulary.includes(term.id),
  );

  function startQuiz() {
    setQuizTerms(shuffled(vocabulary).slice(0, Math.min(QUIZ_SIZE, vocabulary.length)));
    setQuestionIndex(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
    setNewlyUnlocked(0);
    setAnswerFeedback("");
    setView("quiz");
  }

  function checkAnswer() {
    if (!current || !selected || checked) return;
    setChecked(true);
    if (selected === current.term) {
      setScore((value) => value + 1);
      if (learnTerm(current.id)) {
        setNewlyUnlocked((value) => value + 1);
        setAnswerFeedback("Correct! This term has been unlocked and can be found in your collection.");
      } else {
        setAnswerFeedback("Correct! This term was already unlocked; it can be found in your collection.");
      }
    } else if (lockTerm(current.id)) {
      setAnswerFeedback(`Incorrect. ${titleCase(current.term)} is the correct answer. This term was already unlocked, so it has been locked again. You can unlock it by getting it right in a future quiz.`);
    } else {
      setAnswerFeedback(`Incorrect. ${titleCase(current.term)} is the correct answer. This term will remain locked, but you can try again during a future quiz.`);
    }
  }

  function advanceQuiz() {
    if (questionIndex + 1 >= quizTerms.length) {
      setView("result");
      return;
    }
    setQuestionIndex((value) => value + 1);
    setSelected(null);
    setChecked(false);
    setAnswerFeedback("");
  }

  return (
    <div className="glossary-page">
      <h1 className="sr-only">AI Glossary</h1>
      {view === "home" && (
        <div className="glossary-home-layout">
          <section className="glossary-choice-grid" aria-label="Glossary Activities">
            <article className="glossary-choice glossary-quiz-choice">
              <div className="glossary-choice-icon"><Shuffle size={23} aria-hidden="true" /></div>
              <span className="glossary-choice-kicker">Mixed Quiz</span>
              <h2>Quiz Your Vocabulary</h2>
              <p>Answer a fresh set of randomized questions. Your full glossary stays tucked away while you quiz.</p>
              <div className="glossary-choice-footer">
                <span>{Math.min(QUIZ_SIZE, vocabulary.length)} Questions · New Mix Each Time</span>
                <button className="btn" onClick={startQuiz}>Start A Quiz <ArrowRight size={16} /></button>
              </div>
            </article>

            <article className="glossary-choice glossary-collection-choice">
              <div className="glossary-choice-icon"><LibraryBig size={23} aria-hidden="true" /></div>
              <span className="glossary-kicker-with-tip glossary-home-kicker"><span className="glossary-choice-kicker">Unlocked Terms</span><UnlockTip /></span>
              <h2>Your Collection</h2>
              <p>Review definitions and examples for the terms you’ve answered correctly.</p>
              <div className="glossary-choice-footer">
                <span>{learnedTerms.length} Unlocked · {vocabulary.length - learnedTerms.length} To Learn</span>
                <button className="btn secondary" onClick={() => { setQuery(""); setView("collection"); }}>
                  Browse Collection <ArrowRight size={16} />
                </button>
              </div>
            </article>
          </section>
          <section className="glossary-progress-panel" aria-label="Vocabulary Progress">
            <div className="glossary-progress-copy">
              <span className="glossary-progress-icon"><BookOpenCheck size={20} aria-hidden="true" /></span>
              <div>
                <span className="glossary-progress-eyebrow">Your Vocabulary Progress</span>
                <h2>{learnedTerms.length} Of {vocabulary.length} Terms Unlocked</h2>
                <div className="glossary-home-progress-track" role="progressbar" aria-label="Terms unlocked" aria-valuemin={0} aria-valuemax={vocabulary.length} aria-valuenow={learnedTerms.length}>
                  <span style={{ width: `${vocabulary.length ? (learnedTerms.length / vocabulary.length) * 100 : 0}%` }} />
                </div>
              </div>
            </div>
            <div className="glossary-next-topic">
              <span>A Good Topic To Review</span>
              {reviewLesson ? (
                <Link href={`/?lesson=${reviewLesson.id}`}>{reviewLesson.title} <ArrowRight size={16} aria-hidden="true" /></Link>
              ) : (
                <strong>Complete A Lesson To Get A Review Suggestion</strong>
              )}
            </div>
          </section>
          <section className="glossary-recent-panel" aria-labelledby="glossary-recent-title">
            <div className="glossary-recent-heading">
              <div><span>Last 24 Hours</span><h2 id="glossary-recent-title">Recently Unlocked</h2></div>
              <button className="glossary-recent-link" onClick={() => { setQuery(""); setView("collection"); }}>View Collection <ArrowRight size={15} aria-hidden="true" /></button>
            </div>
            {recentlyUnlocked.length ? (
              <div className="glossary-recent-list">
                {recentlyUnlocked.map((term) => <article key={term.id} className="glossary-recent-term"><span><BookOpenCheck size={17} aria-hidden="true" /></span><div><h3>{titleCase(term.term)}</h3><p>{term.definition}</p></div></article>)}
              </div>
            ) : (
              <p className="glossary-recent-empty">{learnedTerms.length === vocabulary.length ? "All Terms Are Already Unlocked. Keep Reviewing Your Collection!" : "No Terms Were Unlocked In The Last Day. Take A Quiz To Add One Here."}</p>
            )}
          </section>
          <section className="glossary-how-panel" aria-labelledby="glossary-how-title">
            <div className="glossary-how-heading"><h2 id="glossary-how-title">How To Grow Your Collection</h2><span>Study · Practice · Unlock</span></div>
            <div className="glossary-how-steps">
              <article className="glossary-how-step">
                <span className="glossary-how-icon"><BookOpenCheck size={19} aria-hidden="true" /></span>
                <div><small>Step 1</small><h3>Study A Topic</h3><p>Open a locked term’s lesson to learn the idea.</p></div>
              </article>
              <article className="glossary-how-step">
                <span className="glossary-how-icon"><Shuffle size={19} aria-hidden="true" /></span>
                <div><small>Step 2</small><h3>Take A Mixed Quiz</h3><p>Match definitions to terms in a fresh round.</p></div>
              </article>
              <article className="glossary-how-step">
                <span className="glossary-how-icon"><LibraryBig size={19} aria-hidden="true" /></span>
                <div><small>Step 3</small><h3>Unlock The Definition</h3><p>Correct answers add terms and examples to your collection.</p></div>
              </article>
            </div>
          </section>
        </div>
      )}

      {view === "quiz" && current && (
        <section className="glossary-quiz-view" aria-labelledby="glossary-quiz-title">
          <button className="glossary-back" onClick={() => setView("home")}><ArrowLeft size={17} /> Glossary Home</button>
          <div className="glossary-quiz-progress">
            <div><span>Mixed Quiz</span><strong>Question {questionIndex + 1} Of {quizTerms.length}</strong></div>
            <div className="glossary-progress-track" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={quizTerms.length} aria-valuenow={questionIndex + 1}>
              <span style={{ width: `${((questionIndex + 1) / quizTerms.length) * 100}%` }} />
            </div>
          </div>
          <article className="glossary-question-card">
            <div className="glossary-question-mark"><CircleHelp size={22} aria-hidden="true" /></div>
            <span className="glossary-choice-kicker">Choose The Matching Term</span>
            <h2 id="glossary-quiz-title">Which AI term matches this definition?</h2>
            <p className="glossary-definition-prompt">{current.definition}</p>
            <div className="glossary-answer-list" role="group" aria-label="Answer choices">
              {options.map((option) => {
                const isAnswer = option.id === current.id;
                const stateClass = checked && isAnswer ? " correct" : checked && selected === option.term ? " wrong" : "";
                return (
                  <button
                    key={option.id}
                    className={`glossary-answer${selected === option.term ? " selected" : ""}${stateClass}`}
                    onClick={() => { if (!checked) setSelected(option.term); }}
                    aria-pressed={selected === option.term}
                    disabled={checked}
                  >
                    <span>{titleCase(option.term)}</span>
                    {checked && isAnswer && <Check size={18} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {checked && (
              <p className={`glossary-feedback${selected === current.term ? " correct" : " incorrect"}`} role="status">
                {answerFeedback}
              </p>
            )}
            <div className="glossary-question-actions">
              {!checked ? (
                <button className="btn" onClick={checkAnswer} disabled={!selected}>Check Answer</button>
              ) : (
                <button className="btn" onClick={advanceQuiz}>{questionIndex + 1 === quizTerms.length ? "See Results" : "Next Question"} <ArrowRight size={16} /></button>
              )}
            </div>
          </article>
        </section>
      )}

      {view === "result" && (
        <section className="glossary-result-card" aria-labelledby="glossary-result-title">
          <button className="glossary-back" onClick={() => setView("home")}><ArrowLeft size={17} /> Glossary Home</button>
          <div className="glossary-result-icon"><Sparkles size={27} aria-hidden="true" /></div>
          <span className="glossary-choice-kicker">Round Complete</span>
          <h2 id="glossary-result-title">Nice Work!</h2>
          <p>You got <strong>{score} Of {quizTerms.length}</strong> questions right and unlocked <strong>{newlyUnlocked}</strong> new {newlyUnlocked === 1 ? "term" : "terms"}.</p>
          <div className="glossary-result-actions">
            <button className="btn" onClick={startQuiz}>Try A New Mix <Shuffle size={16} /></button>
            <button className="btn secondary" onClick={() => { setQuery(""); setView("collection"); }}>View Collection</button>
          </div>
        </section>
      )}

      {view === "collection" && (
        <section className="glossary-collection-view" aria-labelledby="glossary-collection-title">
          <div className="glossary-section-heading">
            <div>
              <button className="glossary-back" onClick={() => setView("home")}><ArrowLeft size={17} /> Glossary Home</button>
              <h2 id="glossary-collection-title">Your Glossary Collection</h2>
              <p>{learnedTerms.length} Unlocked · {vocabulary.length - learnedTerms.length} To Learn</p>
            </div>
            <button className="btn" onClick={startQuiz}><Shuffle size={16} /> Take A Quiz</button>
          </div>
          <label className="glossary-search"><Search size={17} aria-hidden="true" /><input aria-label="Search glossary terms" placeholder="Search Terms" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          {visibleTerms.length > 0 ? (
            <div className="glossary-collection-sections">
              {visibleUnlockedTerms.length > 0 && <section aria-labelledby="unlocked-terms-title">
                <div className="glossary-list-heading"><div className="glossary-kicker-with-tip"><h3 id="unlocked-terms-title">Unlocked Terms</h3><UnlockTip /></div><span>{visibleUnlockedTerms.length}</span></div>
                <div className="glossary-term-grid">{visibleUnlockedTerms.map((term) => <GlossaryTermCard key={term.id} term={term} unlocked />)}</div>
              </section>}
              {visibleLockedTerms.length > 0 && <section aria-labelledby="terms-to-learn-title">
                <div className="glossary-list-heading"><h3 id="terms-to-learn-title">Terms To Learn</h3><span>{visibleLockedTerms.length}</span></div>
                <div className="glossary-term-grid">{visibleLockedTerms.map((term) => <GlossaryTermCard key={term.id} term={term} unlocked={false} />)}</div>
              </section>}
            </div>
          ) : <p className="glossary-empty-search">No terms match that search.</p>}
        </section>
      )}
    </div>
  );
}
