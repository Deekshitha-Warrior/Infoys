const skills = [
  "python",
  "sql",
  "java",
  "javascript",
  "typescript",
  "react",
  "html",
  "css",
  "node.js",
  "docker",
  "kubernetes",
  "aws",
  "git",
  "pandas",
  "numpy",
  "tensorflow",
  "pytorch",
  "machine learning",
  "data analysis",
  "excel",
  "power bi",
  "tableau",
  "figma",
  "mongodb",
  "postgresql",
  "fastapi",
  "flask",
  "django",
  "c++",
  "c#",
];
const degrees = [
  "B.Tech",
  "B.E.",
  "B.Sc",
  "BCA",
  "M.Tech",
  "M.Sc",
  "MCA",
  "MBA",
  "Bachelor of Technology",
  "Bachelor of Science",
  "Master of Science",
];
const roles = [
  "software engineer",
  "software developer",
  "web developer",
  "data analyst",
  "data scientist",
  "business analyst",
  "project manager",
  "qa engineer",
  "cloud engineer",
  "intern",
];
function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function contains(text, word) {
  return new RegExp(`(?<![\\w])${escapeRegExp(word)}(?![\\w])`, "i").test(text);
}
export function parseResumeText(text) {
  const clean = text.replace(/\r/g, "").slice(0, 150000);
  return {
    technical_skills: skills.filter((s) => contains(clean, s)),
    education: degrees.filter((s) => contains(clean, s)),
    job_roles: roles.filter((s) => contains(clean, s)),
    experience: (
      clean.match(/\b\d{1,2}\+?\s+years?(?:\s+of)?\s+experience\b/gi) || []
    ).slice(0, 3),
    parser_mode: "browser_text_rules",
  };
}

export async function extractResumeFile(file) {
  if (file.size > 5 * 1024 * 1024)
    throw new Error("Choose a file no larger than 5 MB.");
  let text = "";
  if (/\.pdf$/i.test(file.name)) {
    const pdfjs = await import("pdfjs-dist");
    const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const task = pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      isEvalSupported: false,
    });
    let pdf;
    try {
      pdf = await task.promise;
      if (pdf.numPages > 20)
        throw new Error("Use a resume with no more than 20 pages.");
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map((item) => item.str || "").join(" ") + "\n";
      }
    } finally {
      await task.destroy();
    }
  } else if (/\.docx$/i.test(file.name)) {
    const module = await import("mammoth/mammoth.browser.js");
    const mammoth = module.default || module;
    const result = await mammoth.extractRawText({
      arrayBuffer: await file.arrayBuffer(),
    });
    text = result.value;
  } else throw new Error("Choose a text-based PDF or DOCX file.");
  if (text.trim().length < 30)
    throw new Error(
      "No readable text found. Scanned PDFs need OCR; enter your profile manually or use a text-based document."
    );
  return parseResumeText(text);
}
