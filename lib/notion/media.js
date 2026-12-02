import { isNotionClientError } from "@notionhq/client";

import { notion } from "./client";
import { BLOCK_DATA_SOURCES, BLOCK_FIELD, FILE_FIELDS } from "./config";
import { fileVersion } from "./media-path";

const MEDIA_BLOCK_TYPES = new Set(["image", "video", "file", "pdf"]);
const MAX_BLOCK_DEPTH = 4;

async function pageDataSource(pageId) {
  const page = await notion.pages.retrieve({ page_id: pageId });
  return page.in_trash ? null : page.parent.data_source_id;
}

// The page a block sits on, following nested blocks up to a few levels
async function blockPageId(block) {
  let parent = block.parent;
  for (let depth = 0; depth < MAX_BLOCK_DEPTH; depth++) {
    if (parent.type === "page_id") return parent.page_id;
    if (parent.type !== "block_id") return null;
    parent = (await notion.blocks.retrieve({ block_id: parent.block_id }))
      .parent;
  }
  return null;
}

async function findBlockFile(blockId) {
  const block = await notion.blocks.retrieve({ block_id: blockId });
  const content = block[block.type];
  if (!MEDIA_BLOCK_TYPES.has(block.type) || content.type !== "file")
    return null;

  const pageId = await blockPageId(block);
  if (!pageId || !BLOCK_DATA_SOURCES.includes(await pageDataSource(pageId))) {
    return null;
  }

  return content.file.url;
}

async function findPropertyFile(pageId, { dataSource, property }) {
  const page = await notion.pages.retrieve({ page_id: pageId });
  if (page.in_trash || page.parent.data_source_id !== dataSource) return null;

  const file = page.properties[property]?.files?.[0];
  return file?.type === "file" ? file.file.url : null;
}

// A fresh signed link for a file on the Portfolio pages, or null if the path doesn't match one
export async function findMediaFile({ id, field, version }) {
  try {
    const url =
      field === BLOCK_FIELD
        ? await findBlockFile(id)
        : await findPropertyFile(id, FILE_FIELDS[field]);

    return url && fileVersion(url) === version ? url : null;
  } catch (error) {
    if (isNotionClientError(error) && error.status < 500) return null;
    throw error;
  }
}
