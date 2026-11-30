import { EXPERIENCE_TYPES, SKILL_CATEGORIES } from "./config";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Problems that would break or empty a part of the site, as readable sentences
export function findProblems({ site, experience, skills, projects }) {
  const problems = [];
  const slugs = new Set();

  if (!site) problems.push("The Site database has no row.");

  for (const entry of experience) {
    if (!entry.title) problems.push("An Experience row has no title.");
    if (!EXPERIENCE_TYPES.includes(entry.type)) {
      problems.push(`Experience "${entry.title}" has no Type.`);
    }
  }

  for (const skill of skills) {
    if (!skill.name) problems.push("A Skills row has no name.");
    if (!SKILL_CATEGORIES.includes(skill.category)) {
      problems.push(`Skill "${skill.name}" has no Category.`);
    }
  }

  for (const project of projects) {
    if (!project.title) problems.push("A Projects row has no title.");
    if (!SLUG_PATTERN.test(project.slug)) {
      problems.push(
        `Project "${project.title}" needs a slug made of lowercase letters, numbers and dashes.`,
      );
    } else if (slugs.has(project.slug)) {
      problems.push(`More than one project uses the slug "${project.slug}".`);
    }
    slugs.add(project.slug);
  }

  if (projects.length === 0) problems.push("No published projects.");

  return problems;
}
