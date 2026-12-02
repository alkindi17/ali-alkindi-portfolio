import { describe, expect, it } from "vitest";

import {
  groupBy,
  pageTitle,
  textSegments,
  toExperience,
  toNodes,
  toProject,
  toSkill,
} from "./mappers";

const PAGE_ID = "428a3965-f999-81ec-b1c8-fc0383fa080e";
const S3_URL =
  "https://prod-files-secure.s3.amazonaws.com/space/abc123/file.pdf?X-Amz-Signature=x";

function richText(text, annotations = {}, href = null) {
  return {
    plain_text: text,
    href,
    annotations: {
      bold: false,
      italic: false,
      strikethrough: false,
      underline: false,
      code: false,
      ...annotations,
    },
  };
}

const textProp = (text) => ({ rich_text: [richText(text)] });
const titleProp = (text) => ({ title: [richText(text)] });
const tags = (...names) => ({ multi_select: names.map((name) => ({ name })) });
const notionFile = (name) => ({ name, type: "file", file: { url: S3_URL } });

describe("textSegments", () => {
  it("keeps formatting and links", () => {
    const segments = textSegments([
      richText("Hello "),
      richText("world", { bold: true }, "https://example.com"),
    ]);

    expect(segments[1]).toMatchObject({
      text: "world",
      bold: true,
      href: "https://example.com",
    });
    expect(segments[0]).toMatchObject({
      text: "Hello ",
      bold: false,
      href: null,
    });
  });
});

describe("toExperience", () => {
  const page = (properties) => ({ id: PAGE_ID, properties });

  it("prefers the uploaded file over the link", () => {
    const entry = toExperience(
      page({
        Title: titleProp("Student Mentor"),
        Type: { select: { name: "Certificate" } },
        Skills: tags("Mentoring"),
        File: { files: [notionFile("cert.pdf")] },
        Link: { url: "https://example.com" },
      }),
    );

    expect(entry.link).toMatch(
      new RegExp(`^/media/${PAGE_ID}/file/[0-9a-f]{16}/cert\\.pdf$`),
    );
    expect(entry).toMatchObject({
      title: "Student Mentor",
      type: "Certificate",
      skills: ["Mentoring"],
    });
  });

  it("falls back to the link, then to nothing", () => {
    const withLink = page({
      Title: titleProp("A"),
      File: { files: [] },
      Link: { url: "https://x.dev" },
    });
    const bare = page({
      Title: titleProp("B"),
      File: { files: [] },
      Link: { url: null },
    });

    expect(toExperience(withLink).link).toBe("https://x.dev");
    expect(toExperience(bare).link).toBeNull();
  });
});

describe("toSkill", () => {
  it("keeps the icon's download link for the loader", () => {
    const skill = toSkill({
      id: PAGE_ID,
      properties: {
        Name: titleProp("Go"),
        Category: { select: { name: "Software" } },
        Icon: {
          files: [
            {
              name: "go.svg",
              type: "external",
              external: { url: "https://cdn.example/go.svg" },
            },
          ],
        },
      },
    });

    expect(skill).toMatchObject({
      name: "Go",
      category: "Software",
      iconDownloadUrl: "https://cdn.example/go.svg",
    });
  });
});

describe("toProject", () => {
  it("trims text and keeps empty links as null", () => {
    const project = toProject({
      id: PAGE_ID,
      properties: {
        Title: titleProp("Baitak "),
        Slug: textProp("baitak"),
        Technologies: tags("Next.js", "Supabase"),
        GitHub: { url: null },
      },
    });

    expect(project).toMatchObject({
      title: "Baitak",
      slug: "baitak",
      technologies: ["Next.js", "Supabase"],
      githubUrl: null,
      websiteUrl: null,
    });
  });
});

describe("pageTitle", () => {
  it("finds the title property by type", () => {
    const page = {
      properties: {
        Order: { type: "number", number: 1 },
        Name: { type: "title", ...titleProp("Go") },
      },
    };
    expect(pageTitle(page)).toBe("Go");
  });

  it("names empty rows", () => {
    expect(
      pageTitle({ properties: { Name: { type: "title", title: [] } } }),
    ).toBe("Untitled");
  });
});

describe("groupBy", () => {
  it("keeps the given group order and drops unknown groups", () => {
    const groups = groupBy(
      [{ type: "Education" }, { type: "Work" }, { type: "Other" }],
      "type",
      ["Work", "Education"],
    );

    expect(Object.keys(groups)).toEqual(["Work", "Education"]);
    expect(groups.Work).toHaveLength(1);
  });
});

describe("toNodes", () => {
  const block = (type, extra = {}) => ({
    id: `${type}-${Math.random()}`,
    type,
    [type]: { rich_text: [richText(type)], ...extra },
  });

  it("wraps neighbouring list items in one list", () => {
    const nodes = toNodes([
      block("paragraph"),
      block("bulleted_list_item"),
      block("bulleted_list_item"),
      block("numbered_list_item"),
    ]);

    expect(nodes.map((node) => node.type)).toEqual([
      "paragraph",
      "bulleted_list",
      "numbered_list",
    ]);
    expect(nodes[1].items).toHaveLength(2);
  });

  it("points Notion-hosted media at the media route", () => {
    const [image] = toNodes([
      {
        id: PAGE_ID,
        type: "image",
        image: {
          type: "file",
          file: { url: S3_URL },
          caption: [richText("Screenshot")],
        },
      },
    ]);

    expect(image.url).toMatch(
      new RegExp(`^/media/${PAGE_ID}/block/[0-9a-f]{16}/file\\.pdf$`),
    );
    expect(image.caption).toBe("Screenshot");
  });

  it("keeps nested children", () => {
    const parent = {
      ...block("bulleted_list_item"),
      children: [block("bulleted_list_item")],
    };
    const [list] = toNodes([parent]);

    expect(list.items[0].children[0].type).toBe("bulleted_list");
  });
});
