import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { passwordRules } from "../lib/workspaceTools";
import api from "../api";

function errorMessage(error) {
  const detail = error.response?.data?.detail;
  return typeof detail === "string"
    ? detail
    : "Could not save. Check the form and that the backend is running.";
}

export function SettingsPage() {
  const { user, logout, updateName } = useAuth(),
    navigate = useNavigate(),
    { theme, setTheme } = useTheme();
  const [name, setName] = useState(user.name),
    [password, setPassword] = useState({
      current_password: "",
      new_password: "",
      confirm_password: "",
    });
  const [events, setEvents] = useState([]),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    api
      .get("/api/workspace/activity")
      .then((r) => live && setEvents(r.data))
      .catch(
        () =>
          live &&
          setError(
            "Account activity is unavailable. Check that the backend is running."
          )
      );
    return () => {
      live = false;
    };
  }, []);
  async function perform(action) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function signOutAll() {
    await api.post("/api/workspace/sign-out-all");
    logout();
    navigate("/login", { replace: true });
  }
  return (
    <DashboardLayout title="Settings">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MAKE THIS SPACE YOURS</p>
          <h1>Account & preferences</h1>
          <p className="muted">
            Manage your details, appearance and account security.
          </p>
        </div>
      </div>
      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="success-banner" role="status">
          {message}
        </p>
      )}
      <div className="extension-columns">
        <div className="extension-stack">
          <section className="panel extension-form">
            <h2>Your account</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                perform(async () => {
                  await updateName(name);
                  setMessage("Name updated.");
                });
              }}
            >
              <label>
                Name
                <input
                  required
                  maxLength={255}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label>
                Email
                <input readOnly value={user.email} />
              </label>
              <button className="primary" disabled={busy}>
                Save name
              </button>
            </form>
            <Link to="/profile">Edit education, experience & skills →</Link>
          </section>
          <section className="panel extension-form">
            <h2>Change password</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                perform(async () => {
                  await api.post("/api/workspace/password", password);
                  logout();
                  navigate("/login", { replace: true });
                });
              }}
            >
              {[
                ["current_password", "Current password"],
                ["new_password", "New password"],
                ["confirm_password", "Confirm new password"],
              ].map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    type="password"
                    required
                    minLength={key === "current_password" ? 1 : 8}
                    maxLength={key === "current_password" ? 128 : 72}
                    autoComplete={
                      key === "current_password"
                        ? "current-password"
                        : "new-password"
                    }
                    value={password[key]}
                    onChange={(e) =>
                      setPassword({ ...password, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
              <ul className="password-rules">
                {passwordRules(password.new_password).map(([label, ok]) => (
                  <li key={label} className={ok ? "answer-correct" : "muted"}>
                    {ok ? "✓" : "○"} {label}
                  </li>
                ))}
              </ul>
              <p className="data-note">
                Changing your password signs out every existing session. Sign in
                again with your new password.
              </p>
              <button
                className="primary"
                disabled={
                  busy ||
                  !passwordRules(password.new_password).every((r) => r[1]) ||
                  password.new_password !== password.confirm_password
                }
              >
                Change password & sign out
              </button>
            </form>
          </section>
        </div>
        <aside className="extension-stack">
          <section className="panel">
            <h2>Appearance</h2>
            <p className="muted">
              Applied across your workspace. Saved on this device.
            </p>
            <div className="extension-tabs">
              {["light", "dark", "system"].map((t) => (
                <button
                  key={t}
                  aria-pressed={theme === t}
                  className={theme === t ? "primary" : "secondary"}
                  onClick={() => setTheme(t)}
                >
                  {t[0].toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </section>
          <section className="panel">
            <h2>Account activity</h2>
            <p className="muted">
              Server-recorded sign-ins and security changes. This is not a list
              of currently connected devices.
            </p>
            {events.map((event) => (
              <div className="extension-row" key={event.event_id}>
                <span>
                  {event.event.replaceAll("_", " ")}
                  <small>
                    {new Date(
                      event.created_at +
                        (/[Z+]/.test(event.created_at) ? "" : "Z")
                    ).toLocaleString()}
                  </small>
                </span>
              </div>
            ))}
            {!events.length && <p>No recorded events yet.</p>}
            <button
              className="secondary"
              disabled={busy}
              onClick={() => perform(signOutAll)}
            >
              Sign out all sessions
            </button>
          </section>
          <section className="panel">
            <h3>Learning progress</h3>
            <p className="muted">
              Clear only this account’s learning checklist in this browser.
            </p>
            <button
              className="secondary"
              onClick={() => {
                try {
                  localStorage.removeItem(`cc_learning_${user.user_id}`);
                  setMessage("Learning checklist reset.");
                } catch {
                  setError("Could not access browser storage.");
                }
              }}
            >
              Reset learning checklist
            </button>
          </section>
        </aside>
      </div>
    </DashboardLayout>
  );
}

const faqs = [
  [
    "How are career scores calculated?",
    "The ranking combines 80% mean classifier probability with 20% curated skill alignment. It is not a hiring probability. Model Evaluation shows the actual held-out performance.",
  ],
  [
    "Why is my report unavailable or out of date?",
    "Complete your profile and run Career Intelligence again. Saved reports are checked against the current profile and model version.",
  ],
  [
    "Where are courses and certifications?",
    "Learning Path contains the course library. Certificates lets you record earned credentials; entries are self-reported and do not award a certificate.",
  ],
  [
    "What works when the backend is offline?",
    "Practice quizzes, interview drafts and browser resume extraction work on this device. Saving profiles, signing in, model predictions and support records require the backend.",
  ],
  [
    "How do I use Milestone 4 tools?",
    "Start the project with Start-CareerCast.ps1 -Review. The separate review interface at port 8501 provides comparison and cohort tools; API documentation is at port 8000/docs.",
  ],
];

export function HelpPage() {
  const [tickets, setTickets] = useState([]),
    [form, setForm] = useState({ subject: "", message: "" }),
    [feedback, setFeedback] = useState({
      rating: 5,
      category: "usability",
      comment: "",
    });
  const [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    api
      .get("/api/workspace/tickets")
      .then((r) => live && setTickets(r.data))
      .catch(
        () =>
          live &&
          setError("Could not load tickets. Check that the backend is running.")
      );
    return () => {
      live = false;
    };
  }, []);
  async function perform(action) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <DashboardLayout title="Help & support">
      <div className="page-heading">
        <div>
          <p className="eyebrow">A LITTLE HELP GOES A LONG WAY</p>
          <h1>How can we help?</h1>
          <p className="muted">
            Find answers, record an issue or share feedback.
          </p>
        </div>
      </div>
      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="success-banner" role="status">
          {message}
        </p>
      )}
      <div className="extension-columns">
        <div className="extension-stack">
          <section className="panel">
            <h2>Frequently asked questions</h2>
            {faqs.map(([q, a]) => (
              <details className="faq-item" key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </section>
          <section className="panel extension-form">
            <h2>Record a support issue</h2>
            <p className="muted">
              Tickets are saved privately on this backend. No email is sent and
              no staffed response time is promised.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                perform(async () => {
                  const r = await api.post("/api/workspace/tickets", form);
                  setTickets([r.data, ...tickets]);
                  setForm({ subject: "", message: "" });
                  setMessage(`Ticket #${r.data.ticket_id} saved.`);
                });
              }}
            >
              <label>
                Subject
                <input
                  required
                  minLength={3}
                  maxLength={160}
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                />
              </label>
              <label>
                What happened?
                <textarea
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={4}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                />
              </label>
              <button className="primary" disabled={busy}>
                Save ticket
              </button>
            </form>
          </section>
        </div>
        <aside className="extension-stack">
          <section className="panel">
            <h2>Your tickets</h2>
            {!tickets.length && <p>No tickets recorded.</p>}
            {tickets.map((ticket) => (
              <details className="faq-item" key={ticket.ticket_id}>
                <summary>
                  #{ticket.ticket_id} · {ticket.subject}{" "}
                  <small>{ticket.status}</small>
                </summary>
                <p>{ticket.message}</p>
                {ticket.status === "open" && (
                  <button
                    className="secondary"
                    disabled={busy}
                    onClick={() =>
                      perform(async () => {
                        const r = await api.post(
                          `/api/workspace/tickets/${ticket.ticket_id}/close`
                        );
                        setTickets(
                          tickets.map((t) =>
                            t.ticket_id === ticket.ticket_id ? r.data : t
                          )
                        );
                      })
                    }
                  >
                    Mark resolved
                  </button>
                )}
              </details>
            ))}
          </section>
          <section className="panel extension-form">
            <h2>Share feedback</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                perform(async () => {
                  await api.post("/api/workspace/feedback", feedback);
                  setMessage("Thank you. Your product feedback was saved.");
                  setFeedback({ ...feedback, comment: "" });
                });
              }}
            >
              <label>
                Your rating
                <select
                  value={feedback.rating}
                  onChange={(e) =>
                    setFeedback({ ...feedback, rating: Number(e.target.value) })
                  }
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5
                    </option>
                  ))}
                </select>
              </label>
              <label>
                About
                <select
                  value={feedback.category}
                  onChange={(e) =>
                    setFeedback({ ...feedback, category: e.target.value })
                  }
                >
                  {["usability", "learning", "reports", "other"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Comments (optional)
                <textarea
                  rows={3}
                  maxLength={1500}
                  value={feedback.comment}
                  onChange={(e) =>
                    setFeedback({ ...feedback, comment: e.target.value })
                  }
                />
              </label>
              <button className="primary" disabled={busy}>
                Save feedback
              </button>
            </form>
            <p className="data-note">
              General product feedback is separate from the model
              recommendation-satisfaction benchmark.
            </p>
          </section>
        </aside>
      </div>
    </DashboardLayout>
  );
}
