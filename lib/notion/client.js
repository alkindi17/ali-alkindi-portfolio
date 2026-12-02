import "server-only";
import { Client } from "@notionhq/client";

import { fetchWithRetry } from "./retry";

export const notion = new Client({
  auth: process.env.NOTION_TOKEN,
  notionVersion: "2026-03-11",
  fetch: fetchWithRetry,
});
