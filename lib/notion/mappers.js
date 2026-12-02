import { BLOCK_FIELD } from "./config";
import { buildMediaPath } from "./media-path";

export function plainText(richText = []) {
  return richText.map((part) => part.plain_text).join("");
}

// Rich text as plain objects the UI can render without knowing Notion's shape
export function textSegments(richText = []) {
  return richText.map(({ plain_text, href, annotations }) => ({
    text: plain_text,
    href: href ?? null,
    bold: annotations.bold,
    italic: annotations.italic,
    strikethrough: annotations.strikethrough,
    underline: annotations.underline,
    code: annotations.code,
  }));
}

function text(property) {
  return plainText(property?.title ?? property?.rich_text).trim();
}

// A row's title, whatever its title property is called
export function pageTitle(page) {
  const title = Object.values(page.properties).find(
    (property) => property.type === "title",
  );
  return text(title) || "Untitled";
}

function names(property) {
  return (property?.multi_select ?? []).map((option) => option.name);
}

// Our own address for a Notion-hosted file, or the link as given for an external one
export function fileUrl(file, { id, field }) {
  if (!file) return null;
  if (file.type === "external") return file.external.url;

  return buildMediaPath({ id, field, fileUrl: file.file.url, name: file.name });
}

function firstFile(page, property, field) {
  const file = page.properties[property]?.files?.[0];
  return fileUrl(file, { id: page.id, field });
}

export function toSite(page, aboutBlocks) {
  return {
    tagline: text(page.properties.Tagline),
    description: text(page.properties["SEO description"]),
    resumeUrl: firstFile(page, "Resume", "resume"),
    about: aboutBlocks
      .filter((block) => block.type === "paragraph")
      .map((block) => textSegments(block.paragraph.rich_text)),
  };
}

export function toExperience(page) {
  return {
    id: page.id,
    type: page.properties.Type?.select?.name ?? null,
    title: text(page.properties.Title),
    organisation: text(page.properties.Organisation),
    dates: text(page.properties.Dates),
    skills: names(page.properties.Skills),
    link: firstFile(page, "File", "file") ?? page.properties.Link?.url ?? null,
  };
}

// Where a file can be downloaded right now; Notion's own links expire after about an hour
function downloadUrl(file) {
  if (!file) return null;
  return file.type === "external" ? file.external.url : file.file.url;
}

// The icon is downloaded by the loader and stored with the skill
export function toSkill(page) {
  return {
    id: page.id,
    name: text(page.properties.Name),
    category: page.properties.Category?.select?.name ?? null,
    iconDownloadUrl: downloadUrl(page.properties.Icon?.files?.[0]),
  };
}

export function toProject(page) {
  return {
    id: page.id,
    slug: text(page.properties.Slug),
    title: text(page.properties.Title),
    shortTitle: text(page.properties["Short title"]),
    type: text(page.properties.Type),
    year: text(page.properties.Year),
    summary: text(page.properties.Summary),
    technologies: names(page.properties.Technologies),
    githubUrl: page.properties.GitHub?.url ?? null,
    websiteUrl: page.properties.Website?.url ?? null,
  };
}

// Groups items by a key, keeping the given key order and each group's item order
export function groupBy(items, key, groupNames) {
  const groups = Object.fromEntries(groupNames.map((name) => [name, []]));
  for (const item of items) groups[item[key]]?.push(item);
  return groups;
}

const LIST_TYPES = {
  bulleted_list_item: "bulleted_list",
  numbered_list_item: "numbered_list",
};

const MEDIA_TYPES = new Set(["image", "video", "file", "pdf"]);

// Turns Notion blocks into render-ready nodes, wrapping list items in lists
export function toNodes(blocks) {
  const nodes = [];

  for (const block of blocks) {
    const node = toNode(block);
    const listType = LIST_TYPES[block.type];
    const previous = nodes.at(-1);

    if (!listType) {
      nodes.push(node);
    } else if (previous?.type === listType) {
      previous.items.push(node);
    } else {
      nodes.push({ type: listType, id: block.id, items: [node] });
    }
  }

  return nodes;
}

function toNode(block) {
  const content = block[block.type];
  const node = { type: block.type, id: block.id };

  if (MEDIA_TYPES.has(block.type)) {
    const file = content[content.type];
    node.url = fileUrl(
      { type: content.type, [content.type]: file },
      { id: block.id, field: BLOCK_FIELD },
    );
    node.caption = plainText(content.caption);
    return node;
  }

  if (content?.rich_text) node.text = textSegments(content.rich_text);
  if (block.type === "code") node.language = content.language;
  if (block.children) node.children = toNodes(block.children);

  return node;
}
