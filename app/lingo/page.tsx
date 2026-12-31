"use client";
import {titleCase} from '../../lib/title-case';
import { useState } from "react";
import { BookCheck, Lock, Search } from "lucide-react";
import { vocabulary } from "../../lib/data";
import { useStudent } from "../../lib/student";

export default function Lingo() {
  const { student, learnTerm } = useStudent();
  const [wordId, setWordId] = useState<string | null>(null),
    [selected, setSelected] = useState<string | null>(null),
    [checked, setChecked] = useState(false),
    [earned, setEarned] = useState(0),
    [review, setReview] = useState(false),
    [reviewIndex, setReviewIndex] = useState(0);
  const [query, setQuery] = useState("");
  const complete = vocabulary.every((v) =>
    student.learnedVocabulary.includes(v.id),
  );
  const word =
    vocabulary.find((v) => v.id === wordId) ||
    (review
      ? vocabulary[reviewIndex % vocabulary.length]
      : vocabulary.find((v) => !student.learnedVocabulary.includes(v.id)));
  const next = () => {
    setSelected(null);
    setChecked(false);
    setEarned(0);
    setWordId(null);
    if (review) setReviewIndex((i) => i + 1);
  };
  const startReview = () => {
    setReview(true);
    setReviewIndex(0);
    next();
  };
  const submit = () => {
    if (!word || !selected || checked) return;
    setChecked(true);
    if (selected === word.term) setEarned(learnTerm(word.id) ? 20 : 0);
  };
  const options = word
    ? [
        word.term,
        ...vocabulary
          .filter((v) => v.id !== word.id)
          .slice(0, 3)
          .map((v) => v.term),
      ]
    : [];
  if (word) { const shift = (vocabulary.findIndex(v=>v.id===word.id)+1)%options.length; options.push(...options.splice(0,shift)); }
  return (
    <>
      <h1 className="page-title">AI Glossary</h1>
      <p className="page-sub">
        Build a vocabulary for thinking clearly about AI.
      </p>
      {complete && !review && !wordId ? (
        <div className="card">
          <h2>Collection Complete!</h2>
          <p>You learned all {vocabulary.length} terms.</p>
          <button className="btn" onClick={startReview}>
            Review Vocabulary
          </button>
        </div>
      ) : (
        word && (
          <div className="card" style={{ maxWidth: 760 }}>
            <div className="step-label">
              {review ? "Review" : "Today’s Word"}
            </div>
            <h2>Vocabulary Practice</h2>
            <div
              style={{
                marginTop: 25,
                paddingTop: 20,
                borderTop: "1px solid #e6e9f2",
              }}
            >
              <b>Practice</b>
              <p>Which AI term means: “{word.definition}”?</p>
              {options.map((option) => (
                <button
                  key={option}
                  className={
                    "choice " +
                    (checked
                      ? option === word.term
                        ? "correct"
                        : option === selected
                          ? "wrong"
                          : ""
                      : "")
                  }
                  onClick={() => {
                    if (!checked) {
                      setWordId(word.id);
                      setSelected(option);
                    }
                  }}
                  aria-pressed={selected === option}
                >
                  {titleCase(option)}
                </button>
              ))}
              {!checked ? (
                <button className="btn" disabled={!selected} onClick={submit}>
                  Check Answer
                </button>
              ) : (
                <>
                  <div
                    className={
                      "feedback " +
                      (selected === word.term ? "" : "wrong-feedback")
                    }
                    role="status"
                  >
                    {selected === word.term
                      ? `Correct! ${word.term} is the match. +${earned} XP`
                      : `Not quite. ${selected} means something different. Look for the term that matches the definition above.`}
                  </div>
                  <button
                    className="btn"
                    style={{ marginTop: 16 }}
                    onClick={
                      selected === word.term
                        ? next
                        : () => {
                            setSelected(null);
                            setChecked(false);
                          }
                    }
                  >
                    {selected === word.term ? "Next Word →" : "Try Again"}
                  </button>
                </>
              )}
            </div>
          </div>
        )
      )}
      <div className="unit-title">
        Your AI Lingo Collection · {student.learnedVocabulary.length} /{" "}
        {vocabulary.length} Learned
      </div>
      <label className="source-search"><Search size={18}/><input aria-label="Search glossary" placeholder="Search terms or definitions" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <div className="grid">
        {vocabulary.filter(v=>(v.term+" "+v.definition).toLowerCase().includes(query.toLowerCase())).map((v) => (
          <div
            className={
              "badge " +
              (!student.learnedVocabulary.includes(v.id) ? "locked" : "")
            }
            key={v.id}
          >
            <div className="emoji">
              {student.learnedVocabulary.includes(v.id) ? <BookCheck size={26} strokeWidth={1.6} aria-hidden="true"/> : <Lock size={26} strokeWidth={1.6} aria-hidden="true"/>}
            </div>
            <h3>{v.term}</h3>
            <p>{v.definition}</p>
            {(
              <p style={{ marginTop: 9 }}>
                <b>Example:</b> {v.example}
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
