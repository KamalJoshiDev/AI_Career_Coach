// Compare a user's skills with the skills the industry asks for (pure, easy to test)

const norm = (s) => String(s).trim().toLowerCase();

export function findSkillGaps(userSkills = [], wanted = []) {
  const have = new Set(userSkills.map(norm));
  const seen = new Set();
  const missing = [];
  const matched = [];

  for (const skill of wanted) {
    const key = norm(skill);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    (have.has(key) ? matched : missing).push(skill.trim());
  }

  return { missing, matched };
}
