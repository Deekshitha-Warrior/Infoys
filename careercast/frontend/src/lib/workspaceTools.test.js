import test from "node:test";
import assert from "node:assert/strict";
import {
  quizzes,
  scoreQuiz,
  safeWebUrl,
  passwordRules,
  helperReply,
  credentialError,
  localDateString,
} from "./workspaceTools.js";

test("credential tracker rejects missing and future dates", () => {
  const value = {
    name: "Earned credential",
    issuer: "Issuer",
    date: "2026-12-01",
    url: "",
  };
  assert.equal(credentialError(value, "2026-12-08"), null);
  assert.ok(credentialError({ ...value, date: "" }, "2026-12-08"));
  assert.ok(credentialError({ ...value, date: "2027-01-01" }, "2026-12-08"));
  assert.equal(localDateString(new Date(2026, 11, 8)), "2026-12-08");
});
import { parseResumeText } from "./localResume.js";

test("quizzes require real answers and cannot pass unanswered questions", () => {
  for (const questions of Object.values(quizzes)) {
    assert.equal(scoreQuiz(questions, {}).complete, false);
    assert.equal(scoreQuiz(questions, {}).percent, 0);
    const answers = Object.fromEntries(questions.map((q, i) => [i, q[2]]));
    assert.equal(scoreQuiz(questions, answers).percent, 100);
    assert.equal(scoreQuiz(questions, answers).complete, true);
    answers[0] = (questions[0][2] + 1) % 4;
    assert.equal(scoreQuiz(questions, answers).percent, 80);
  }
});
test("credential and application links reject executable URLs", () => {
  for (const value of [
    "javascript:alert(1)",
    "data:text/html,hello",
    "file:///secret",
    "not a URL",
  ])
    assert.equal(safeWebUrl(value), null);
  assert.equal(
    safeWebUrl("https://example.com/certificate"),
    "https://example.com/certificate"
  );
});
test("browser resume rules respect skill boundaries and do not invent credentials", () => {
  const result = parseResumeText(
    "B.Tech. JavaScript, Python and SQL projects. Software developer. 2 years of experience. Learned via Google videos."
  );
  assert.deepEqual(result.technical_skills, ["python", "sql", "javascript"]);
  assert.equal(result.technical_skills.includes("java"), false);
  assert.deepEqual(result.education, ["B.Tech"]);
  assert.deepEqual(result.job_roles, ["software developer"]);
  assert.equal(result.experience.length, 1);
  assert.equal("certifications" in result, false);
});
test("password checklist and helper disclose actual capabilities", () => {
  assert.ok(passwordRules("Strong-pass7").every((r) => r[1]));
  assert.ok(passwordRules("weak").some((r) => !r[1]));
  assert.equal(helperReply("explain my F1 score")[1], "/models");
  assert.match(helperReply("hello")[0], /not a generative AI/);
});
