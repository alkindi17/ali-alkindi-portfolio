import { describe, expect, it } from "vitest";

import { findProblems } from "./validate";

const validContent = () => ({
  site: { tagline: "Engineer" },
  experience: [{ title: "Developer", type: "Work" }],
  skills: [{ name: "Go", category: "Software" }],
  projects: [{ title: "Baitak", slug: "baitak" }],
});

describe("findProblems", () => {
  it("finds nothing wrong with complete content", () => {
    expect(findProblems(validContent())).toEqual([]);
  });

  it("flags a missing site row and empty projects", () => {
    const content = { ...validContent(), site: null, projects: [] };
    expect(findProblems(content)).toEqual([
      "The Site database has no row.",
      "No published projects.",
    ]);
  });

  it("flags bad and repeated slugs", () => {
    const content = {
      ...validContent(),
      projects: [
        { title: "A", slug: "same" },
        { title: "B", slug: "same" },
        { title: "C", slug: "Has Spaces" },
      ],
    };

    expect(findProblems(content)).toEqual([
      'More than one project uses the slug "same".',
      'Project "C" needs a slug made of lowercase letters, numbers and dashes.',
    ]);
  });

  it("flags rows missing their type or category", () => {
    const content = {
      ...validContent(),
      experience: [{ title: "Intern", type: null }],
      skills: [{ name: "Figma", category: null }],
    };

    expect(findProblems(content)).toEqual([
      'Experience "Intern" has no Type.',
      'Skill "Figma" has no Category.',
    ]);
  });
});
