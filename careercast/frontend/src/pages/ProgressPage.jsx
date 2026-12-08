import React, { useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import useAccountStore from "../lib/useAccountStore";
import { useAuth } from "../context/AuthContext";
import { interviewPrompts } from "../lib/workspaceTools";

export default function ProgressPage() {
  const { user } = useAuth();
  const [attempts] = useAccountStore("assessments", []),
    [interview] = useAccountStore("interview", { answers: {}, checks: {} }),
    [certificates] = useAccountStore("certificates", []),
    [applications] = useAccountStore("applications", []);
  const [learning] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(`cc_learning_${user.user_id}`) || "{}"
      );
    } catch {
      return {};
    }
  });
  const reviewed = interviewPrompts.filter(
    (_, i) =>
      (interview.answers[i] || "").trim() &&
      (interview.checks[i] || []).length === 4
  ).length;
  const average = attempts.length
    ? Math.round(
        attempts.reduce((sum, a) => sum + a.percent, 0) / attempts.length
      )
    : null;
  const cards = [
    [
      "Practice quiz average",
      average === null ? "Not available" : `${average}%`,
      "Arithmetic mean of your recorded quiz scores (last 20 attempts).",
      "/assessments",
    ],
    [
      "Interview self-review",
      `${reviewed}/${interviewPrompts.length}`,
      "Prompts with a written answer and all four self-review checks.",
      "/interview",
    ],
    [
      "Learning checklist",
      Object.values(learning).filter((value) => value === true).length,
      "Skill tasks you marked complete across career checklists; not a proficiency score.",
      "/learning",
    ],
    [
      "Earned credentials",
      certificates.length,
      "Self-reported credentials you recorded. Not independently verified.",
      "/certificates",
    ],
    [
      "Applications tracked",
      applications.length,
      "Saved roles in your tracker. Saving a role does not apply to it.",
      "/opportunities",
    ],
  ];
  return (
    <DashboardLayout title="My Progress">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SMALL STEPS. VISIBLE PROGRESS.</p>
          <h1>Your progress</h1>
          <p className="muted">
            Your own practice and records, saved for this account in this
            browser.
          </p>
        </div>
      </div>
      <div className="score-math-grid">
        {cards.map(([title, value, description, to]) => (
          <section className="panel" key={title}>
            <h3>{title}</h3>
            <strong className="progress-number">{value}</strong>
            <p className="muted">{description}</p>
            <Link to={to}>Continue →</Link>
          </section>
        ))}
      </div>
      <section className="panel" style={{ marginTop: 22 }}>
        <h2>Recent practice</h2>
        {attempts.length ? (
          attempts.map((a, i) => (
            <div className="extension-row" key={i}>
              <span>
                {a.track}
                <small>{new Date(a.date).toLocaleString()}</small>
              </span>
              <strong>
                {a.correct}/{a.total} · {a.percent}%
              </strong>
            </div>
          ))
        ) : (
          <p>Complete your first assessment to start tracking practice.</p>
        )}
        <p className="data-note">
          Practice scores and self-reported progress do not alter the model’s
          measured validation results.
        </p>
      </section>
    </DashboardLayout>
  );
}
