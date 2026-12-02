import { connection } from "next/server";

import { getSite } from "@/lib/notion/content";

// Keeps the old resume address working now the file lives in Notion
export async function GET(request) {
  await connection();
  const { resumeUrl } = await getSite();
  if (!resumeUrl) return new Response("Not found", { status: 404 });

  return Response.redirect(new URL(resumeUrl, request.url), 307);
}
