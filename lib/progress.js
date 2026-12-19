// Small calculations for the progress overview (pure, easy to test)

const DAY = 24 * 60 * 60 * 1000;
const dayKey = (d) => {
  const x = new Date(d);
  return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate());
};

// Number of consecutive days (ending today or yesterday) with at least one activity
export function activityStreak(dates, now = new Date()) {
  const days = new Set(dates.map(dayKey));
  let cursor = dayKey(now);
  if (!days.has(cursor)) cursor -= DAY; // today may not have happened yet

  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor -= DAY;
  }
  return streak;
}

export function average(values) {
  if (!values.length) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

// A single sentence that tells the user what to do next
export function nextBestAction({
  hasResume,
  atsScore,
  quizCount,
  daysSinceQuiz,
  applicationCount,
  openApplications,
}) {
  if (!hasResume) {
    return { text: "Build your first resume", href: "/resume" };
  }
  if (atsScore == null) {
    return { text: "Check your resume's ATS score", href: "/resume" };
  }
  if (atsScore < 70) {
    return { text: "Improve your resume: your ATS score is below 70", href: "/resume" };
  }
  if (quizCount === 0) {
    return { text: "Take your first practice quiz", href: "/interview/mock" };
  }
  if (daysSinceQuiz != null && daysSinceQuiz >= 5) {
    return { text: "You haven't practiced in a few days. Take a quiz", href: "/interview/mock" };
  }
  if (applicationCount === 0) {
    return { text: "Add the first job you are applying to", href: "/applications" };
  }
  if (openApplications > 0) {
    return { text: "Review your open applications", href: "/applications" };
  }
  return { text: "Practice an open-ended interview answer", href: "/interview/practice" };
}
