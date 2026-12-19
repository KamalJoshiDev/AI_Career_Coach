// Adds realistic SAMPLE data to your own account so every page has something to show.
// Usage (sign in once first so your user row exists):
//   npm run seed:demo            -> adds data if your account is empty
//   npm run seed:demo -- --reset -> deletes your resumes, quizzes, letters, applications
//                                   and answers first, then adds the sample data
import { PrismaClient } from "@prisma/client";

try {
  process.loadEnvFile(".env");
} catch {
  // DATABASE_URL may already be set in the environment
}

const db = new PrismaClient();
const reset = process.argv.includes("--reset");
const daysAgo = (n, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 15, 0, 0);
  return d;
};

const INDUSTRY = "tech-software-development";

const insight = {
  industry: INDUSTRY,
  salaryRanges: [
    { role: "Junior Software Engineer", min: 45, max: 85, median: 62, location: "Remote" },
    { role: "Software Engineer", min: 70, max: 130, median: 98, location: "Remote" },
    { role: "Senior Software Engineer", min: 110, max: 190, median: 145, location: "Remote" },
    { role: "Full Stack Developer", min: 65, max: 125, median: 92, location: "Remote" },
    { role: "DevOps Engineer", min: 80, max: 150, median: 112, location: "Remote" },
    { role: "Engineering Manager", min: 140, max: 230, median: 175, location: "Remote" },
  ],
  growthRate: 12.5,
  demandLevel: "High",
  topSkills: ["TypeScript", "React", "Node.js", "Python", "SQL", "AWS", "Docker", "System design"],
  marketOutlook: "Positive",
  keyTrends: [
    "AI-assisted development is becoming part of everyday workflows",
    "Platform engineering and internal developer tools are growing",
    "Companies favour engineers who can own features end to end",
    "Remote and hybrid roles remain common, with more competition",
    "Security and cost awareness are expected of mid-level engineers",
  ],
  recommendedSkills: ["Kubernetes", "GraphQL", "Terraform", "Observability", "Testing strategy"],
  nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
};

const quizSets = [
  {
    category: "Technical",
    day: 13,
    score: 50,
    tip: "Review how closures and the event loop work, then practise explaining them out loud.",
    qs: [
      ["What does `Array.prototype.map` return?", "A new array", "A new array", "map never changes the original array; it builds a new one."],
      ["Which HTTP status means a resource was created?", "201", "200", "201 Created is returned when a POST creates a resource."],
      ["What is the time complexity of binary search?", "O(log n)", "O(n)", "Each step halves the search range."],
      ["What does CSS `position: sticky` do?", "Sticks after a scroll offset", "Sticks after a scroll offset", "It behaves as relative until a scroll threshold, then fixes."],
    ],
  },
  {
    category: "Technical",
    day: 8,
    score: 75,
    tip: "Solid progress. Spend a little time on database indexing trade-offs.",
    qs: [
      ["What is a database index mainly used for?", "Faster reads", "Faster reads", "Indexes speed up lookups at the cost of slower writes."],
      ["Which hook runs after a React render commits?", "useEffect", "useEffect", "useEffect runs after the render is committed to the screen."],
      ["What does `git rebase` do?", "Replays commits on a new base", "Replays commits on a new base", "It rewrites history by moving commits."],
      ["What is idempotency in an API?", "Repeating a request has the same effect", "Returns a cached copy", "PUT and DELETE are idempotent by design."],
    ],
  },
  {
    category: "Behavioral",
    day: 4,
    score: 100,
    tip: "Great answers. Keep using the situation, action, result pattern.",
    qs: [
      ["A teammate misses a deadline that blocks you. What do you do first?", "Talk to them to understand the blocker", "Talk to them to understand the blocker", "Start with a direct, blame-free conversation."],
      ["You disagree with a technical decision. What is the best approach?", "Share data and listen to others", "Share data and listen to others", "Evidence and curiosity beat opinion."],
      ["How do you handle several urgent tasks at once?", "Clarify priorities with stakeholders", "Clarify priorities with stakeholders", "Agree on priorities rather than guessing."],
      ["What do you do after making a mistake in production?", "Fix, communicate, write a post-mortem", "Fix, communicate, write a post-mortem", "Own it, share what you learned, prevent a repeat."],
    ],
  },
  {
    category: "Technical",
    day: 1,
    score: 75,
    tip: "Almost there. Revisit the difference between processes and threads.",
    qs: [
      ["What does a Docker image contain?", "App code and its dependencies", "App code and its dependencies", "Images are read-only templates for containers."],
      ["Which SQL clause filters grouped results?", "HAVING", "HAVING", "WHERE filters rows, HAVING filters groups."],
      ["What is a race condition?", "Outcome depends on timing", "A very fast loop", "Shared state accessed without coordination."],
      ["What does CORS control?", "Cross-origin browser requests", "Cross-origin browser requests", "The browser enforces which origins may call an API."],
    ],
  },
];

const answers = [
  {
    day: 6,
    category: "Behavioral",
    question: "Tell me about a time you had to learn something quickly to deliver a project.",
    answer:
      "Last year our team had to add payments to an app and nobody had used Stripe. I spent two evenings on the docs, built a small sandbox, and wrote a short guide for the team. We shipped in three weeks and had no payment bugs in the first month.",
    score: 78,
    strengths: ["Clear situation and result", "Shows initiative by sharing a guide"],
    improvements: ["Add a number for the impact", "Mention what you would do differently"],
    betterAnswer:
      "When our team had to add Stripe payments, none of us had used it. I blocked two evenings to read the docs and built a sandbox, then wrote a one-page guide so others could move faster. We shipped in three weeks, and in the first month we had zero payment-related incidents across about 400 transactions.",
  },
  {
    day: 3,
    category: "Technical",
    question: "Explain the difference between SQL and NoSQL databases and when you would choose each.",
    answer:
      "SQL databases store data in tables with a fixed schema and are good when data is related and needs transactions, like orders and users. NoSQL stores flexible documents or key-values and is useful for fast-changing data or very large scale.",
    score: 70,
    strengths: ["Correct core distinction", "Gives a simple example"],
    improvements: ["Mention consistency and scaling trade-offs", "Say how you would decide for a real project"],
    betterAnswer:
      "SQL databases use structured tables and give strong consistency and joins, which suits relational data such as orders and payments. NoSQL stores like MongoDB or DynamoDB trade some of that for flexible schemas and easy horizontal scaling, which suits event logs or content with changing shape. I start with Postgres by default and move a specific workload to NoSQL only when scale or schema flexibility clearly requires it.",
  },
  {
    day: 0,
    category: "Technical",
    question: "How would you debug a page that suddenly became slow in production?",
    answer:
      "I would first check whether it is the frontend or backend using the browser network tab. Then look at server logs and slow database queries, and compare with the last deploy to see what changed.",
    score: 82,
    strengths: ["Logical, step-by-step approach", "Checks the last deploy"],
    improvements: ["Mention metrics and tracing tools", "Describe how you would confirm the fix"],
    betterAnswer:
      "I would reproduce it and use the network tab to see whether time is spent in the browser or waiting on the server. If it is the server, I check metrics and traces for the slow endpoint, then slow query logs. I compare against the last deploy and roll back if it is the cause. After fixing it, I confirm with the same metric and add an alert so it does not regress unnoticed.",
  },
];

async function main() {
  const user = await db.user.findFirst({ orderBy: { createdAt: "asc" } });
  if (!user) {
    console.error("No user found. Sign in to the app once, then run this again.");
    process.exit(1);
  }

  const existing =
    (await db.assessment.count({ where: { userId: user.id } })) +
    (await db.jobApplication.count({ where: { userId: user.id } })) +
    (await db.resume.count({ where: { userId: user.id } }));

  if (existing > 0 && !reset) {
    console.error("This account already has data. Run with --reset to replace it.");
    process.exit(1);
  }

  if (reset) {
    await db.$transaction([
      db.assessment.deleteMany({ where: { userId: user.id } }),
      db.answerAttempt.deleteMany({ where: { userId: user.id } }),
      db.jobApplication.deleteMany({ where: { userId: user.id } }),
      db.coverLetter.deleteMany({ where: { userId: user.id } }),
      db.resume.deleteMany({ where: { userId: user.id } }),
      db.learningPlan.deleteMany({ where: { userId: user.id } }),
    ]);
  }

  // Industry insight shared by everyone in this industry
  await db.industryInsight.upsert({
    where: { industry: INDUSTRY },
    update: {},
    create: insight,
  });

  const skills = ["JavaScript", "React", "Node.js", "SQL", "Git", "REST APIs", "HTML/CSS"];
  await db.user.update({
    where: { id: user.id },
    data: {
      industry: user.industry ?? INDUSTRY,
      experience: user.experience ?? 2,
      bio:
        user.bio ??
        "Full stack developer with two years of experience building web apps with React and Node.js. Interested in product-focused teams.",
      skills: user.skills?.length ? user.skills : skills,
    },
  });

  // Resumes
  const formData = {
    contactInfo: {
      email: user.email,
      mobile: "+91 98765 43210",
      linkedin: "https://linkedin.com/in/your-name",
      twitter: "",
    },
    summary:
      "Full stack developer with 2 years of experience building and shipping web applications with React, Node.js and PostgreSQL. Comfortable owning features from design to deployment.",
    skills: "JavaScript, TypeScript, React, Next.js, Node.js, PostgreSQL, Git, REST APIs",
    experience: [
      {
        title: "Software Developer",
        organization: "Brightwave Technologies",
        startDate: "2024-06",
        endDate: "",
        current: true,
        description:
          "Built customer dashboards in React that cut report load time from 6s to 2s. Designed REST APIs in Node.js used by 3 internal teams. Added automated tests that raised coverage from 35% to 70%.",
      },
      {
        title: "Web Development Intern",
        organization: "Pixel & Code Studio",
        startDate: "2023-12",
        endDate: "2024-05",
        current: false,
        description:
          "Developed responsive landing pages for 8 clients. Fixed 40+ cross-browser bugs and improved Lighthouse performance scores to 90+.",
      },
    ],
    education: [
      {
        title: "B.Tech in Computer Science",
        organization: "State Institute of Technology",
        startDate: "2020-08",
        endDate: "2024-05",
        current: false,
        description: "CGPA 8.2. Final-year project: a job-matching web app used by 150 students.",
      },
    ],
    projects: [
      {
        title: "Expense Tracker",
        organization: "Personal project",
        startDate: "2024-01",
        endDate: "2024-03",
        current: false,
        description:
          "Next.js and PostgreSQL app with charts and CSV export. Deployed on Vercel with 200+ monthly visitors.",
      },
    ],
  };

  const md = (n) => `# ${user.name ?? "Your Name"}

${n.contactInfo.email} | ${n.contactInfo.mobile}

## Professional Summary

${n.summary}

## Skills

${n.skills}

## Work Experience

${n.experience
  .map(
    (e) =>
      `### ${e.title} @ ${e.organization}\n${e.startDate} - ${e.current ? "Present" : e.endDate}\n\n${e.description}`
  )
  .join("\n\n")}

## Education

${n.education
  .map((e) => `### ${e.title} @ ${e.organization}\n${e.startDate} - ${e.endDate}\n\n${e.description}`)
  .join("\n\n")}

## Projects

${n.projects.map((e) => `### ${e.title}\n${e.description}`).join("\n\n")}
`;

  const mainResume = await db.resume.create({
    data: {
      userId: user.id,
      name: "Software Developer Resume",
      content: md(formData),
      formData,
      atsScore: 72,
      feedback: JSON.stringify({
        score: 72,
        strengths: [
          "Clear measurable results such as load time and test coverage",
          "Relevant keywords for web development roles",
        ],
        improvements: [
          "Add a link to a portfolio or GitHub profile",
          "Quantify the impact of the internship further",
        ],
        missingKeywords: ["CI/CD", "Docker", "AWS"],
      }),
      createdAt: daysAgo(14),
    },
  });

  await db.resume.create({
    data: {
      userId: user.id,
      name: "Frontend Focused",
      content: md({ ...formData, summary: "Frontend developer focused on accessible, fast React interfaces." }),
      formData: { ...formData, summary: "Frontend developer focused on accessible, fast React interfaces." },
      atsScore: 58,
      createdAt: daysAgo(5),
    },
  });

  // Cover letters
  const letter = (company, title) => `Dear Hiring Manager,

I am excited to apply for the ${title} position at ${company}. Over the past two years I have built and shipped web applications with React and Node.js, including dashboards that cut report load time from six seconds to two.

I enjoy owning features from the first design discussion to production, and I care about clear code and tests. I would welcome the chance to bring that approach to your team.

Thank you for your time and consideration.

Sincerely,
${user.name ?? "Your Name"}`;

  const letters = [];
  for (const [company, title, day] of [
    ["Northstar Labs", "Full Stack Developer", 9],
    ["Cloudmint", "Frontend Engineer", 6],
    ["Lumen Health", "Software Engineer", 2],
  ]) {
    letters.push(
      await db.coverLetter.create({
        data: {
          userId: user.id,
          companyName: company,
          jobTitle: title,
          jobDescription: `${company} is looking for a ${title} with experience in React, Node.js and SQL to join a small product team.`,
          content: letter(company, title),
          status: "completed",
          createdAt: daysAgo(day),
        },
      })
    );
  }

  // Applications
  const apps = [
    ["Northstar Labs", "Full Stack Developer", "interview", 9, 0, "Phone screen done, technical round booked."],
    ["Cloudmint", "Frontend Engineer", "applied", 6, 1, "Applied through the careers page."],
    ["Lumen Health", "Software Engineer", "applied", 2, 2, "Referred by a former classmate."],
    ["Orbit Payments", "Backend Developer", "saved", 1, null, "Deadline next Friday."],
    ["Greenleaf Systems", "React Developer", "saved", 0, null, ""],
    ["Quantum Retail", "Junior Developer", "rejected", 20, null, "Position filled internally."],
  ];
  for (const [company, role, status, day, letterIdx, notes] of apps) {
    await db.jobApplication.create({
      data: {
        userId: user.id,
        company,
        role,
        status,
        notes: notes || null,
        resumeId: status === "saved" ? null : mainResume.id,
        coverLetterId: letterIdx == null ? null : letters[letterIdx].id,
        createdAt: daysAgo(day),
      },
    });
  }

  // Quizzes
  for (const q of quizSets) {
    await db.assessment.create({
      data: {
        userId: user.id,
        category: q.category,
        quizScore: q.score,
        improvementTip: q.tip,
        questions: q.qs.map(([question, answer, userAnswer, explanation]) => ({
          question,
          answer,
          userAnswer,
          isCorrect: answer === userAnswer,
          explanation,
        })),
        createdAt: daysAgo(q.day),
      },
    });
  }

  // Written answers
  for (const a of answers) {
    await db.answerAttempt.create({
      data: {
        userId: user.id,
        category: a.category,
        question: a.question,
        answer: a.answer,
        score: a.score,
        feedback: {
          score: a.score,
          strengths: a.strengths,
          improvements: a.improvements,
          betterAnswer: a.betterAnswer,
        },
        createdAt: daysAgo(a.day),
      },
    });
  }

  // Learning plan
  await db.learningPlan.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      gaps: ["TypeScript", "AWS", "Docker"],
      plan: {
        summary: "Four weeks to close the gaps that appear most often in full stack job posts.",
        weeks: [
          { week: 1, focus: "TypeScript fundamentals", tasks: ["Convert one small project to TypeScript", "Learn generics and utility types"], resources: ["TypeScript Handbook"] },
          { week: 2, focus: "Docker basics", tasks: ["Containerise your Node.js app", "Run it with docker compose and a database"], resources: ["Docker Getting Started guide"] },
          { week: 3, focus: "Cloud basics with AWS", tasks: ["Deploy a small API to AWS", "Learn S3 and IAM basics"], resources: ["AWS Cloud Practitioner Essentials"] },
          { week: 4, focus: "Put it together", tasks: ["Build and deploy a TypeScript API in Docker", "Add it to your resume and README"], resources: [] },
        ],
      },
    },
  });

  console.log(`Sample data added for ${user.email}.`);
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
