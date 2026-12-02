import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

import { NOTION_TAG } from "@/lib/notion/config";
import { loadAll, loadHiddenTitles } from "@/lib/notion/content";
import { findProblems } from "@/lib/notion/validate";

function digest(value) {
  return createHash("sha256").update(value).digest();
}

function isValidKey(key) {
  const secret = process.env.RELOAD_SECRET;
  if (!secret || !key) return false;
  return timingSafeEqual(digest(key), digest(secret));
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function page(status, title, lines) {
  const items = lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("");
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><body style="font-family:system-ui;max-width:40rem;margin:3rem auto;padding:0 1rem;line-height:1.5"><h1>${title}</h1><ul>${items}</ul></body>`;

  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}

export async function GET(request) {
  if (!isValidKey(new URL(request.url).searchParams.get("key"))) {
    return page(401, "Wrong key", [
      "Check the link in the Reload site button.",
    ]);
  }

  // Check Notion first, so a failed read or a half-finished edit leaves the site as it was
  let content, hiddenTitles;
  try {
    [content, hiddenTitles] = await Promise.all([
      loadAll(),
      loadHiddenTitles(),
    ]);
  } catch (error) {
    console.error("Reload failed to read Notion:", error);
    return page(502, "Not reloaded", [
      "Couldn't read everything from Notion, so the site still shows the last good version.",
      String(error.message ?? error),
    ]);
  }

  const problems = findProblems(content);
  if (problems.length > 0) {
    return page(422, "Not reloaded", [
      "Fix these in Notion and press Reload site again. The site still shows the last good version.",
      ...problems,
    ]);
  }

  revalidateTag(NOTION_TAG, { expire: 0 });

  const { experience, skills, projects } = content;
  const hiddenNote =
    hiddenTitles.length > 0 &&
    `Not shown because Published is unticked: ${hiddenTitles.join(", ")}.`;

  return page(
    200,
    "Reloaded",
    [
      `${projects.length} projects, ${skills.length} skills and ${experience.length} experience entries are now live.`,
      hiddenNote,
    ].filter(Boolean),
  );
}
