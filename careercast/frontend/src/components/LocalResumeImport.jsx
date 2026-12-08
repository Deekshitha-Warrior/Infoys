import React, { useState } from "react";
import { extractResumeFile } from "../lib/localResume";
import api from "../api";

export default function LocalResumeImport({ onSaved }) {
  const [file, setFile] = useState(null),
    [fields, setFields] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  async function extract() {
    setBusy(true);
    setError("");
    setMessage("");
    setFields(null);
    try {
      const parsed = await extractResumeFile(file);
      setFields(
        Object.fromEntries(
          ["technical_skills", "education", "job_roles", "experience"].map(
            (key) => [key, parsed[key].join("\n")]
          )
        )
      );
      setMessage(
        "Browser extraction complete. Review and correct every field before applying. No file was uploaded."
      );
    } catch (e) {
      setError(e.message || "Could not read this document.");
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const current = (await api.get("/api/profile/me")).data;
      const list = (key) =>
        fields[key]
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      const allowed = [
        "qualification",
        "degree",
        "specialization",
        "institution",
        "graduation_year",
        "technical_skills",
        "soft_skills",
        "work_experience",
        "previous_role",
        "certifications",
      ];
      const payload = Object.fromEntries(allowed.map((k) => [k, current[k]]));
      payload.technical_skills = list("technical_skills");
      payload.qualification =
        payload.qualification || list("education")[0] || null;
      payload.previous_role =
        payload.previous_role || list("job_roles")[0] || null;
      payload.work_experience =
        payload.work_experience || list("experience")[0] || null;
      await api.post("/api/profile/me", payload);
      setMessage(
        "Reviewed details saved. Refresh career analysis for new recommendations."
      );
      onSaved?.();
    } catch {
      setError(
        "Could not save. Your reviewed extraction stays here; saving to your account requires the backend to be running."
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel extension-form local-resume">
      <details>
        <summary>
          <strong>Browser resume extraction</strong> · use without uploading a
          file
        </summary>
        <p className="muted">
          Read a PDF or DOCX on this device, including when the API is offline.
          Text rules find candidate skills, degrees, roles and experience. This
          fallback does not use spaCy, score your resume or verify
          certifications.
        </p>
        <label>
          Choose a resume
          <input
            type="file"
            accept=".pdf,.docx"
            disabled={busy}
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setFields(null);
              setMessage("");
              setError("");
            }}
          />
        </label>
        <button
          className="secondary"
          disabled={!file || busy}
          onClick={extract}
        >
          {busy ? "Working…" : "Extract in this browser"}
        </button>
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
        {fields && (
          <div>
            <div className="parsed-fields">
              {Object.entries(fields).map(([key, value]) => (
                <label key={key}>
                  {key.replaceAll("_", " ")}
                  <small>One item per line</small>
                  <textarea
                    rows={4}
                    maxLength={5000}
                    value={value}
                    onChange={(e) =>
                      setFields({ ...fields, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
            </div>
            <p className="data-note">
              Applying replaces your technical skills. Existing education, role
              and experience are kept. Saving needs the API; a browser
              extraction does not create a server resume record.
            </p>
            <button className="primary" disabled={busy} onClick={save}>
              Apply reviewed details to profile
            </button>
          </div>
        )}
      </details>
    </section>
  );
}
