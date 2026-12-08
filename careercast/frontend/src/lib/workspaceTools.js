export const workspacePages = [
  ["Dashboard", "/dashboard", "overview progress scores"],
  ["Career Intelligence", "/careers", "prediction recommendations report"],
  ["Skill Analysis", "/skills", "gap missing strengths"],
  ["Learning Path", "/learning", "courses roadmap resources"],
  ["Resume Analyzer", "/resume", "upload pdf docx extraction"],
  ["My Profile", "/profile", "education experience skills"],
  ["Model Evaluation", "/models", "accuracy f1 validation"],
  ["Assessments", "/assessments", "quiz python sql aptitude practice"],
  ["Mock Interview", "/interview", "questions star preparation"],
  ["Certificates", "/certificates", "credentials certification tracker"],
  ["Opportunities", "/opportunities", "jobs placements employers applications"],
  ["Notifications", "/notifications", "updates reminders activity"],
  [
    "My Progress",
    "/progress",
    "practice history applications credentials learning",
  ],
  ["Settings", "/settings", "theme password security account"],
  ["Help & support", "/help", "faq feedback tickets"],
];

export function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

export function credentialError(value, today = localDateString()) {
  if (!value.name.trim() || !value.issuer.trim())
    return "Enter the credential name and issuing organisation.";
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
    Number.isNaN(Date.parse(value.date)) ||
    value.date > today
  )
    return "Choose a valid date earned that is not in the future.";
  if (value.url && !safeWebUrl(value.url))
    return "Use an http or https verification link.";
  return null;
}

export const quizzes = {
  Python: [
    [
      "Which collection contains unique values?",
      ["list", "set", "tuple", "str"],
      1,
      "A set stores distinct elements.",
    ],
    [
      "What does len([2, 4, 6]) return?",
      ["2", "3", "6", "12"],
      1,
      "len counts the three elements.",
    ],
    [
      "Which keyword defines a function?",
      ["def", "class", "return", "import"],
      0,
      "def introduces a function definition.",
    ],
    [
      "Which exception handles division by zero?",
      ["KeyError", "TypeError", "ZeroDivisionError", "IndexError"],
      2,
      "Catch ZeroDivisionError for division by zero.",
    ],
    [
      "What does a generator use to produce a value lazily?",
      ["pass", "yield", "break", "global"],
      1,
      "yield produces a value while retaining the function's state.",
    ],
  ],
  SQL: [
    [
      "Which clause filters grouped results?",
      ["WHERE", "ORDER BY", "HAVING", "LIMIT"],
      2,
      "HAVING filters after grouping; WHERE filters rows before grouping.",
    ],
    [
      "Which join keeps every row from the left table?",
      ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "UNION"],
      1,
      "LEFT JOIN retains unmatched left rows with NULL right values.",
    ],
    [
      "How do you test for a missing value?",
      ["= NULL", "IS NULL", "== NULL", "LIKE NULL"],
      1,
      "Use IS NULL because NULL represents an unknown or missing value.",
    ],
    [
      "What does COUNT(*) count?",
      ["Only non-NULL names", "Distinct values", "All rows", "Columns"],
      2,
      "COUNT(*) counts rows, including those containing NULLs.",
    ],
    [
      "Which command reads rows without changing them?",
      ["UPDATE", "DELETE", "INSERT", "SELECT"],
      3,
      "SELECT queries data.",
    ],
  ],
  Aptitude: [
    [
      "A price rises from 200 to 250. What is the increase?",
      ["20%", "25%", "50%", "10%"],
      1,
      "(250 − 200) / 200 × 100 = 25%.",
    ],
    [
      "What is the next number: 3, 6, 12, 24?",
      ["30", "36", "48", "60"],
      2,
      "Each term doubles.",
    ],
    [
      "The average of 10, 20 and 30 is…",
      ["15", "20", "25", "30"],
      1,
      "(10 + 20 + 30) / 3 = 20.",
    ],
    [
      "A fair coin is tossed once. Probability of heads?",
      ["0", "1/4", "1/2", "1"],
      2,
      "One of two equally likely outcomes is heads.",
    ],
    [
      "A worker finishes a task in 6 hours. At twice the rate, how long?",
      ["2 hours", "3 hours", "6 hours", "12 hours"],
      1,
      "Time is inversely proportional to rate for a fixed amount of work.",
    ],
  ],
};

export function scoreQuiz(questions, answers) {
  const answered = questions.filter((_, i) =>
    Number.isInteger(answers[i])
  ).length;
  const correct = questions.filter((q, i) => answers[i] === q[2]).length;
  return {
    answered,
    correct,
    total: questions.length,
    percent: questions.length
      ? Math.round((correct / questions.length) * 100)
      : 0,
    complete: questions.length > 0 && answered === questions.length,
  };
}

export const interviewPrompts = [
  [
    "Tell me about yourself and your target role.",
    "Connect your education, one relevant project and your career goal. Aim for 60–90 seconds.",
  ],
  [
    "Describe a project you are proud of.",
    "Explain the problem, your individual contribution, technology choices and measurable outcome.",
  ],
  [
    "Tell me about a difficult problem you solved.",
    "Use Situation, Task, Action, Result. Make your own actions clear.",
  ],
  [
    "How do you test and debug your work?",
    "Give a concrete example with a failing case, investigation, fix and regression check.",
  ],
  [
    "How would you handle a skill you do not yet know?",
    "Describe how you identify the gap, learn, practise and demonstrate the result.",
  ],
  [
    "Tell me about a disagreement in a team.",
    "Explain how you listened, compared evidence, reached a decision and reflected on the outcome.",
  ],
];

export function passwordRules(value) {
  return [
    ["At least 8 characters", value.length >= 8],
    ["Lowercase letter", /[a-z]/.test(value)],
    ["Uppercase letter", /[A-Z]/.test(value)],
    ["Number", /[0-9]/.test(value)],
    ["Symbol", /[^A-Za-z0-9]/.test(value)],
  ];
}

export function safeWebUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function helperReply(text) {
  const query = text.toLowerCase();
  if (/password|security|theme|dark/.test(query))
    return [
      "Manage your theme or change your password in Settings. A password change ends existing sessions.",
      "/settings",
    ];
  if (/resume|résumé|pdf|docx/.test(query))
    return [
      "Open Resume Analyzer to upload a PDF or DOCX. Review extracted details before applying them. Browser extraction is available when the API is unavailable.",
      "/resume",
    ];
  if (/interview/.test(query))
    return [
      "Practise with interview prompts and a self-review checklist. These are practice exercises, not an employer evaluation.",
      "/interview",
    ];
  if (/quiz|assessment|test/.test(query))
    return [
      "Try a Python, SQL or aptitude practice quiz. Scores come from your answers and do not change the career model's validation score.",
      "/assessments",
    ];
  if (/job|placement|opportun/.test(query))
    return [
      "Use Opportunities for official employer portals and to track your applications. Check each employer's current eligibility and deadlines.",
      "/opportunities",
    ];
  if (/certif/.test(query))
    return [
      "Browse certification pathways and record credentials you have actually earned in Certificates.",
      "/certificates",
    ];
  if (/learn|course|skill|gap/.test(query))
    return [
      "Review Skill Analysis, select your target career, then open Learning Path for the corresponding missing skills and resources.",
      "/skills",
    ];
  if (/accuracy|f1|model|score/.test(query))
    return [
      "Model Evaluation shows measured validation results and unmet targets. A career match index is a ranking score, not a probability of being hired.",
      "/models",
    ];
  return [
    "I can guide you to skills, learning, quizzes, interviews, jobs, certificates, reports or account settings. This helper uses built-in guidance; it is not a generative AI adviser.",
    "/help",
  ];
}
