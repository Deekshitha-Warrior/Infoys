import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import {
  learningCourses,
  learningCertificates,
} from "../components/LearningLibrary";
import useAccountStore from "../lib/useAccountStore";
import {
  safeWebUrl,
  workspacePages,
  localDateString,
  credentialError,
} from "../lib/workspaceTools";
import api from "../api";

export function CertificatesPage() {
  const [records, saveRecords] = useAccountStore("certificates", []),
    [query, setQuery] = useState("");
  const [form, setForm] = useState({ name: "", issuer: "", date: "", url: "" }),
    [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    const value = Object.fromEntries(new FormData(e.currentTarget));
    const invalid = credentialError(value);
    if (invalid) {
      setError(invalid);
      return;
    }
    try {
      saveRecords(
        [{ ...value, id: crypto.randomUUID() }, ...records].slice(0, 100)
      );
      setForm({ name: "", issuer: "", date: "", url: "" });
      setError("");
    } catch {
      setError("Could not save the credential on this device.");
    }
  }
  return (
    <DashboardLayout title="Certificates">
      <div className="page-heading">
        <div>
          <p className="eyebrow">TURN LEARNING INTO EVIDENCE</p>
          <h1>Certificates & credentials</h1>
          <p className="muted">
            Explore pathways and keep a record of credentials you have earned.
          </p>
        </div>
      </div>
      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}
      <div className="extension-columns">
        <section className="panel">
          <h2>Certification pathways</h2>
          <label className="extension-search">
            Find a pathway
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search certificates…"
            />
          </label>
          <div className="resource-grid">
            {learningCertificates
              .filter((c) =>
                `${c[0]} ${c[1]}`.toLowerCase().includes(query.toLowerCase())
              )
              .map(([name, description, url]) => (
                <article className="resource-tile" key={name}>
                  <span className="lavender-pill">Explore</span>
                  <h3>{name}</h3>
                  <p>{description}</p>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    View provider pathway ↗
                  </a>
                </article>
              ))}
          </div>
          <p className="data-note">
            Eligibility, costs and certificate requirements are set by each
            provider. Completing a CareerCast checklist does not award an
            external certificate.
          </p>
        </section>
        <aside className="extension-stack">
          <section className="panel extension-form">
            <h2>Add an earned credential</h2>
            <form onSubmit={submit}>
              {[
                ["name", "Credential name"],
                ["issuer", "Issuing organisation"],
                ["date", "Date earned"],
                ["url", "Verification link (optional)"],
              ].map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    name={key}
                    type={
                      key === "date" ? "date" : key === "url" ? "url" : "text"
                    }
                    required={key !== "url"}
                    maxLength={key === "url" ? 500 : 160}
                    max={key === "date" ? localDateString() : undefined}
                    value={form[key]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
              <button className="primary">Save credential</button>
            </form>
            <p className="data-note">
              Self-reported, saved in this browser for your account. Not
              independently verified.
            </p>
          </section>
          <section className="panel">
            <h2>Your credentials</h2>
            {!records.length && <p>No earned credentials recorded yet.</p>}
            {records.map((record) => (
              <article className="saved-record" key={record.id}>
                <h3>{record.name}</h3>
                <p>
                  {record.issuer} · {record.date}
                </p>
                {safeWebUrl(record.url) && (
                  <a
                    href={safeWebUrl(record.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Verification link ↗
                  </a>
                )}
                <button
                  className="text-button"
                  onClick={() => {
                    try {
                      saveRecords(records.filter((r) => r.id !== record.id));
                    } catch {
                      setError("Could not remove the credential.");
                    }
                  }}
                >
                  Remove
                </button>
              </article>
            ))}
          </section>
        </aside>
      </div>
    </DashboardLayout>
  );
}

const employers = [
  ["Infosys", "Technology & consulting", "https://www.infosys.com/careers/"],
  ["TCS", "Technology & business services", "https://www.tcs.com/careers"],
];
export function OpportunitiesPage() {
  const [records, saveRecords] = useAccountStore("applications", []),
    [query, setQuery] = useState("");
  const [form, setForm] = useState({
      company: "",
      role: "",
      url: "",
      status: "Saved",
    }),
    [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    if (!safeWebUrl(form.url)) {
      setError("Enter an http or https application link.");
      return;
    }
    try {
      saveRecords(
        [
          { ...form, id: crypto.randomUUID(), date: new Date().toISOString() },
          ...records,
        ].slice(0, 100)
      );
      setForm({ company: "", role: "", url: "", status: "Saved" });
      setError("");
    } catch {
      setError("Could not save the application on this device.");
    }
  }
  return (
    <DashboardLayout title="Opportunities">
      <div className="page-heading">
        <div>
          <p className="eyebrow">TAKE THE NEXT STEP</p>
          <h1>Opportunities & placements</h1>
          <p className="muted">
            Visit official employer portals and organise your applications.
          </p>
        </div>
      </div>
      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}
      <section className="panel">
        <h2>Official employer portals</h2>
        <p className="muted">
          These links open employer sites. CareerCast does not claim that a
          particular vacancy, placement drive, salary or deadline is currently
          available.
        </p>
        <div className="resource-grid">
          {employers.map(([name, description, url]) => (
            <article className="resource-tile" key={name}>
              <h3>{name}</h3>
              <p>{description}</p>
              <a href={url} target="_blank" rel="noopener noreferrer">
                Explore current openings ↗
              </a>
            </article>
          ))}
        </div>
      </section>
      <div className="extension-columns">
        <section className="panel">
          <h2>Your application tracker</h2>
          <label className="extension-search">
            Search saved applications
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Company or role…"
            />
          </label>
          {!records.length && (
            <p>
              No applications saved yet. Add a role you find on an employer’s
              site.
            </p>
          )}
          {records
            .filter((r) =>
              `${r.company} ${r.role}`
                .toLowerCase()
                .includes(query.toLowerCase())
            )
            .map((record) => (
              <article className="saved-record" key={record.id}>
                <h3>{record.role}</h3>
                <p>{record.company}</p>
                <a
                  href={safeWebUrl(record.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open saved listing ↗
                </a>
                <label>
                  Status
                  <select
                    value={record.status}
                    onChange={(e) => {
                      try {
                        saveRecords(
                          records.map((r) =>
                            r.id === record.id
                              ? { ...r, status: e.target.value }
                              : r
                          )
                        );
                      } catch {
                        setError("Could not update the application.");
                      }
                    }}
                  >
                    {["Saved", "Applied", "Interview", "Offer", "Closed"].map(
                      (s) => (
                        <option key={s}>{s}</option>
                      )
                    )}
                  </select>
                </label>
                <button
                  className="text-button"
                  onClick={() => {
                    try {
                      saveRecords(records.filter((r) => r.id !== record.id));
                    } catch {
                      setError("Could not remove the application.");
                    }
                  }}
                >
                  Remove
                </button>
              </article>
            ))}
        </section>
        <aside className="panel extension-form">
          <h2>Track a role</h2>
          <form onSubmit={submit}>
            {[
              ["company", "Company"],
              ["role", "Role"],
              ["url", "Official listing link"],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  type={key === "url" ? "url" : "text"}
                  required
                  maxLength={key === "url" ? 500 : 160}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </label>
            ))}
            <button className="primary">Save role</button>
          </form>
          <p className="data-note">
            Saved only in this browser for your account. Recording a role does
            not submit an application.
          </p>
          <Link to="/interview">Prepare for your interview →</Link>
        </aside>
      </div>
    </DashboardLayout>
  );
}

export function SearchPage() {
  const [params, setParams] = useSearchParams(),
    query = params.get("q") || "";
  const text = query.trim().toLowerCase();
  const pages = workspacePages.filter(([title, , keywords]) =>
    `${title} ${keywords}`.toLowerCase().includes(text)
  );
  const resources = [...learningCourses, ...learningCertificates].filter(
    ([name, description]) =>
      `${name} ${description}`.toLowerCase().includes(text)
  );
  return (
    <DashboardLayout title="Workspace search">
      <div className="page-heading">
        <div>
          <p className="eyebrow">FIND YOUR NEXT DIRECTION</p>
          <h1>Search your workspace</h1>
          <p className="muted">
            Find pages, courses and certification pathways.
          </p>
        </div>
      </div>
      <section className="panel extension-form">
        <label>
          Search
          <input
            type="search"
            value={query}
            onChange={(e) =>
              setParams({ q: e.target.value }, { replace: true })
            }
            placeholder="Try Python, interview or password…"
          />
        </label>
        <h2>Pages</h2>
        <div className="search-results">
          {pages.map(([title, to]) => (
            <Link key={to} to={to}>
              {title}
              <span>Open →</span>
            </Link>
          ))}
        </div>
        <h2>Learning resources</h2>
        <div className="search-results">
          {resources.map(([title, description, url]) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              <span>
                {title}
                <small>{description}</small>
              </span>
              <span>Provider ↗</span>
            </a>
          ))}
        </div>
        {!pages.length && !resources.length && (
          <p>No results for “{query}”. Try a broader term.</p>
        )}
      </section>
    </DashboardLayout>
  );
}

export function NotificationsPage() {
  const [items, setItems] = useState([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [dismissed, saveDismissed] = useAccountStore("dismissed-notifications", []);
  useEffect(() => {
    let live = true;
    Promise.allSettled([
      api.get("/api/profile/me"),
      api.get("/api/intelligence/history"),
      api.get("/api/workspace/tickets"),
    ]).then((results) => {
      if (!live) return;
      const next = [];
      const [p, h, t] = results;
      if (p.status === "fulfilled" && !p.value.data.technical_skills?.length)
        next.push({
          id: "profile",
          title: "Add your skills",
          text: "Complete your profile to unlock career analysis.",
          to: "/profile",
        });
      if (h.status === "fulfilled") {
        const latest = h.value.data[0];
        if (!latest || !latest.is_current)
          next.push({
            id: `report-${latest?.prediction_id || "none"}`,
            title: "Refresh your career analysis",
            text: "Generate a report from your current profile.",
            to: "/careers",
          });
      }
      if (t.status === "fulfilled")
        t.value.data
          .filter((r) => r.status === "open")
          .forEach((r) =>
            next.push({
              id: `ticket-${r.ticket_id}`,
              title: `Open ticket #${r.ticket_id}`,
              text: r.subject,
              to: "/help",
            })
          );
      if (results.some((r) => r.status === "rejected"))
        setError(
          "Some updates could not be checked. Check that the backend is running."
        );
      setItems(next);
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, []);
  const visible = items.filter((item) => !dismissed.includes(item.id));
  return (
    <DashboardLayout title="Notifications">
      <div className="page-heading">
        <div>
          <p className="eyebrow">STAY ON TRACK</p>
          <h1>Your updates</h1>
          <p className="muted">
            Actionable updates from your profile, reports and support records.
            No scheduled or email notifications.
          </p>
        </div>
      </div>
      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}
      <section className="panel">
        {loading ? (
          <p role="status">Checking your workspace…</p>
        ) : visible.length ? (
          visible.map((item) => (
            <article className="notification-item" key={item.id}>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <Link to={item.to}>View details →</Link>
              </div>
              <button
                className="secondary"
                onClick={() => {
                  try {
                    saveDismissed([...dismissed, item.id]);
                  } catch {
                    setError("Could not dismiss this update on the device.");
                  }
                }}
              >
                Dismiss
              </button>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <h2>You’re all caught up</h2>
            <p>No new updates are available from the records checked.</p>
          </div>
        )}
        {dismissed.length > 0 && (
          <button
            className="text-button"
            onClick={() => {
              try {
                saveDismissed([]);
              } catch {
                setError("Could not restore updates.");
              }
            }}
          >
            Show dismissed updates
          </button>
        )}
      </section>
    </DashboardLayout>
  );
}
