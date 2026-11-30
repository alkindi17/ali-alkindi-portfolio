import { collectPaginatedAPI } from "@notionhq/client";
import { cacheLife, cacheTag } from "next/cache";

import { notion } from "./client";
import {
  DATA_SOURCES,
  EXPERIENCE_TYPES,
  NOTION_TAG,
  SKILL_CATEGORIES,
} from "./config";
import {
  groupBy,
  pageTitle,
  toExperience,
  toNodes,
  toProject,
  toSite,
  toSkill,
} from "./mappers";

function queryByPublished(dataSourceId, published) {
  return collectPaginatedAPI(notion.dataSources.query, {
    data_source_id: dataSourceId,
    filter: { property: "Published", checkbox: { equals: published } },
    sorts: [{ property: "Order", direction: "ascending" }],
  });
}

const queryPublished = (dataSourceId) => queryByPublished(dataSourceId, true);

// A page's blocks, with the children of nested blocks under `children`
async function loadBlocks(blockId) {
  const blocks = await collectPaginatedAPI(notion.blocks.children.list, {
    block_id: blockId,
  });

  return Promise.all(
    blocks.map(async (block) =>
      block.has_children
        ? { ...block, children: await loadBlocks(block.id) }
        : block,
    ),
  );
}

// Uncached loaders, also used by the reload link to check Notion before clearing the cache

export async function loadSite() {
  const [page] = await collectPaginatedAPI(notion.dataSources.query, {
    data_source_id: DATA_SOURCES.site,
  });
  if (!page) return null;

  return toSite(page, await loadBlocks(page.id));
}

export async function loadExperience() {
  return (await queryPublished(DATA_SOURCES.experience)).map(toExperience);
}

export async function loadSkills() {
  return (await queryPublished(DATA_SOURCES.skills)).map(toSkill);
}

export async function loadProjects() {
  return (await queryPublished(DATA_SOURCES.projects)).map(toProject);
}

async function loadProjectBody(projectId) {
  return toNodes(await loadBlocks(projectId));
}

export async function loadAll() {
  const [site, experience, skills, projects] = await Promise.all([
    loadSite(),
    loadExperience(),
    loadSkills(),
    loadProjects(),
  ]);
  return { site, experience, skills, projects };
}

// Titles of rows left off the site because Published is unticked
export async function loadHiddenTitles() {
  const sources = [
    DATA_SOURCES.experience,
    DATA_SOURCES.skills,
    DATA_SOURCES.projects,
  ];
  const pages = await Promise.all(
    sources.map((id) => queryByPublished(id, false)),
  );
  return pages.flat().map(pageTitle);
}

// Cached reads used by the pages

export async function getSite() {
  "use cache";
  cacheLife("max");
  cacheTag(NOTION_TAG);
  return loadSite();
}

export async function getExperience() {
  "use cache";
  cacheLife("max");
  cacheTag(NOTION_TAG);
  return groupBy(await loadExperience(), "type", EXPERIENCE_TYPES);
}

export async function getSkills() {
  "use cache";
  cacheLife("max");
  cacheTag(NOTION_TAG);
  return groupBy(await loadSkills(), "category", SKILL_CATEGORIES);
}

export async function getProjects() {
  "use cache";
  cacheLife("max");
  cacheTag(NOTION_TAG);
  return loadProjects();
}

export async function getProject(slug) {
  "use cache";
  cacheLife("max");
  cacheTag(NOTION_TAG);
  // Uses the cached list, so a new project only appears after a reload
  const project = (await getProjects()).find((item) => item.slug === slug);
  if (!project) return null;

  return { ...project, body: await loadProjectBody(project.id) };
}
