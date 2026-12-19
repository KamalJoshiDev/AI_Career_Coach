// Main links shown directly in the top bar
export const primaryLinks = [
  { href: "/overview", label: "Overview" },
  { href: "/dashboard", label: "Insights" },
  { href: "/applications", label: "Applications" },
];

// Grouped under the "Tools" dropdown
export const toolLinks = [
  { href: "/resume", label: "Resume", hint: "Build, tailor and export" },
  { href: "/ai-cover-letter", label: "Cover letters", hint: "Write and save letters" },
  { href: "/interview", label: "Interview", hint: "Quizzes and practice answers" },
  { href: "/growth", label: "Growth", hint: "Learning plan, LinkedIn, salary" },
];

export const accountLink = { href: "/account", label: "Account" };

// Flat list for the mobile menu
export const navLinks = [...primaryLinks, ...toolLinks, accountLink];
