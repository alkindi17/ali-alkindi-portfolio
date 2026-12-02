import { findMediaFile } from "@/lib/notion/media";
import { parseMediaPath, servedContentType } from "@/lib/notion/media-path";

const PASSED_HEADERS = [
  "content-length",
  "content-range",
  "last-modified",
  "etag",
];

// Stops an SVG opened on its own from running scripts on this domain
const SVG_POLICY = "default-src 'none'; style-src 'unsafe-inline'; sandbox";

// The path includes the file's version, so a changed file gets a new address
const CACHE_FOR_A_YEAR =
  "public, max-age=31536000, s-maxage=31536000, immutable";

function notFound() {
  return new Response("Not found", { status: 404 });
}

export async function GET(request, { params }) {
  const media = parseMediaPath((await params).path);
  if (!media) return notFound();

  const fileUrl = await findMediaFile(media);
  if (!fileUrl) return notFound();

  // Safari needs range requests to play and seek videos
  const range = request.headers.get("range");
  const upstream = await fetch(fileUrl, { headers: range ? { range } : {} });
  if (!upstream.ok) {
    return new Response("File unavailable", {
      status: upstream.status === 416 ? 416 : 502,
    });
  }

  const contentType = servedContentType(upstream.headers.get("content-type"));
  if (!contentType) return notFound();

  const headers = new Headers({
    "content-type": contentType,
    "accept-ranges": "bytes",
    "cache-control": CACHE_FOR_A_YEAR,
    "x-content-type-options": "nosniff",
  });
  // Vercel's CDN answers range requests for a cached file with the whole file, which Safari won't play
  if (contentType.startsWith("video/")) {
    headers.set("vercel-cdn-cache-control", "no-store");
  }
  for (const name of PASSED_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (contentType === "image/svg+xml") {
    headers.set("content-security-policy", SVG_POLICY);
  }

  return new Response(upstream.body, { status: upstream.status, headers });
}
