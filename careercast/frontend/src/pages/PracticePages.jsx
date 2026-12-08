import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import useAccountStore from "../lib/useAccountStore";
import { quizzes, scoreQuiz, interviewPrompts } from "../lib/workspaceTools";

export function AssessmentsPage() {
  const [track, setTrack] = useState("Python"),
    [answers, setAnswers] = useState({}),
    [submitted, setSubmitted] = useState(false);
  const [history, saveHistory] = useAccountStore("assessments", []);
  const [error, setError] = useState("");
  const questions = quizzes[track],
    result = scoreQuiz(questions, answers);
  function submit(event) {
    event.preventDefault();
    if (!result.complete) return;
    try {
      saveHistory(
        [
          { track, ...result, date: new Date().toISOString() },
          ...history,
        ].slice(0, 20)
      );
      setSubmitted(true);
    } catch {
      setError(
        "Could not save your result on this device. Check browser storage and try again."
      );
    }
  }
  return (
    <DashboardLayout title="Assessments">
      <div className="page-heading">
        <div>
          <p className="eyebrow">BUILD CONFIDENCE THROUGH PRACTICE</p>
          <h1>Skills assessments</h1>
          <p className="muted">
            Short practice quizzes with explanations. These scores are not a
            certification or model benchmark.
          </p>
        </div>
      </div>
      <div className="extension-tabs">
        {Object.keys(quizzes).map((t) => (
          <button
            key={t}
            className={track === t ? "primary" : "secondary"}
            onClick={() => {
              setTrack(t);
              setAnswers({});
              setSubmitted(false);
              setError("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}
      <div className="extension-columns">
        <form className="panel extension-form" onSubmit={submit}>
          <div className="card-heading">
            <h2>{track} fundamentals</h2>
            <span className="lavender-pill">
              {result.answered} / {result.total} answered
            </span>
          </div>
          {questions.map((q, i) => (
            <fieldset
              className="quiz-question"
              key={`${track}-${i}`}
              disabled={submitted}
            >
              <legend>
                {i + 1}. {q[0]}
              </legend>
              {q[1].map((answer, j) => (
                <label key={answer}>
                  <input
                    type="radio"
                    name={`question-${i}`}
                    checked={answers[i] === j}
                    onChange={() => setAnswers({ ...answers, [i]: j })}
                  />
                  <span>{answer}</span>
                </label>
              ))}
              {submitted && (
                <p
                  className={
                    answers[i] === q[2] ? "answer-correct" : "answer-review"
                  }
                >
                  {answers[i] === q[2]
                    ? "Correct. "
                    : `Review: ${q[1][q[2]]}. `}
                  {q[3]}
                </p>
              )}
            </fieldset>
          ))}
          {!submitted ? (
            <button className="primary" disabled={!result.complete}>
              Check my answers
            </button>
          ) : (
            <div className="practice-result">
              <h3>
                {result.correct}/{result.total} correct · {result.percent}%
              </h3>
              <p>Score = correct answers ÷ total questions × 100.</p>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
              >
                Practise again
              </button>
            </div>
          )}
        </form>
        <aside className="panel">
          <h3>Your recent practice</h3>
          <p className="muted">Saved for this account in this browser.</p>
          {history.length ? (
            history.map((h, i) => (
              <div className="extension-row" key={i}>
                <span>
                  {h.track}
                  <small>{new Date(h.date).toLocaleDateString()}</small>
                </span>
                <strong>{h.percent}%</strong>
              </div>
            ))
          ) : (
            <p>No completed attempts yet.</p>
          )}
          <Link to="/learning">Explore learning resources →</Link>
        </aside>
      </div>
    </DashboardLayout>
  );
}

export function InterviewPage() {
  const [seconds, setSeconds] = useState(90),
    [timing, setTiming] = useState(false);
  useEffect(() => {
    if (!timing) return;
    const id = setInterval(
      () =>
        setSeconds((value) => {
          if (value <= 1) {
            setTiming(false);
            return 0;
          }
          return value - 1;
        }),
      1000
    );
    return () => clearInterval(id);
  }, [timing]);
  const [draft, saveDraft] = useAccountStore("interview", {
    answers: {},
    checks: {},
  });
  const [step, setStep] = useState(0),
    [error, setError] = useState("");
  const answer = draft.answers[step] || "",
    checks = draft.checks[step] || [];
  const rubric = [
    "I explained the context",
    "I described my own actions",
    "I included a concrete result",
    "I reflected on what I learned",
  ];
  const completed = interviewPrompts.filter(
    (_, i) =>
      (draft.answers[i] || "").trim() && (draft.checks[i] || []).length === 4
  ).length;
  function update(next) {
    try {
      saveDraft(next);
      setError("");
    } catch {
      setError("Could not save your draft on this device.");
    }
  }
  return (
    <DashboardLayout title="Mock Interview">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR NEXT CONVERSATION</p>
          <h1>Mock interview studio</h1>
          <p className="muted">
            Write, reflect and refine. Your self-review is not an AI assessment
            or hiring prediction.
          </p>
        </div>
      </div>
      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}
      <div className="extension-columns">
        <section className="panel extension-form">
          <div className="extension-actions">
            <span role="timer">Practice timer: {seconds}s</span>
            <button
              className="secondary"
              onClick={() => {
                if (!seconds) setSeconds(90);
                setTiming(!timing);
              }}
            >
              {timing ? "Pause timer" : "Start 90-second practice"}
            </button>
            <button
              className="text-button"
              onClick={() => {
                setTiming(false);
                setSeconds(90);
              }}
            >
              Reset timer
            </button>
          </div>
          <span className="lavender-pill">
            Prompt {step + 1} of {interviewPrompts.length}
          </span>
          <h2>{interviewPrompts[step][0]}</h2>
          <p className="muted">{interviewPrompts[step][1]}</p>
          <label>
            Your practice answer
            <textarea
              rows={9}
              maxLength={5000}
              value={answer}
              onChange={(e) =>
                update({
                  ...draft,
                  answers: { ...draft.answers, [step]: e.target.value },
                })
              }
              placeholder="Start with a real example from your experience…"
            />
          </label>
          <h3>Self-review checklist</h3>
          <p className="muted">
            Check only the elements present in your answer.
          </p>
          {rubric.map((r, i) => (
            <label className="checkbox-row" key={r}>
              <input
                type="checkbox"
                disabled={!answer.trim()}
                checked={checks.includes(i)}
                onChange={() =>
                  update({
                    ...draft,
                    checks: {
                      ...draft.checks,
                      [step]: checks.includes(i)
                        ? checks.filter((c) => c !== i)
                        : [...checks, i],
                    },
                  })
                }
              />
              {r}
            </label>
          ))}
          <p>
            Self-review coverage: {answer.trim() ? checks.length * 25 : 0}% ·
            checked elements ÷ 4.
          </p>
          <div className="extension-actions">
            <button
              className="secondary"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              Previous
            </button>
            <button
              className="primary"
              disabled={step === interviewPrompts.length - 1}
              onClick={() => setStep(step + 1)}
            >
              Next prompt
            </button>
          </div>
        </section>
        <aside className="panel">
          <h3>Practice plan</h3>
          <p>
            {completed} of {interviewPrompts.length} prompts fully
            self-reviewed.
          </p>
          {interviewPrompts.map((p, i) => (
            <button
              className={`interview-step ${i === step ? "active" : ""}`}
              key={p[0]}
              onClick={() => setStep(i)}
            >
              {i + 1}. {p[0]}
            </button>
          ))}
          <p className="data-note">
            Drafts stay in this browser for your account. No microphone or
            external AI service is used.
          </p>
        </aside>
      </div>
    </DashboardLayout>
  );
}
