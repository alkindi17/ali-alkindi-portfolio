import { createHash } from "node:crypto";

import { BLOCK_FIELD, FILE_FIELDS } from "./config";

const ID_PATTERN =
  /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/;
const VERSION_PATTERN = /^[0-9a-f]{16}$/;

const CONTENT_TYPES = {
  "image/png": "image/png",
  "image/jpeg": "image/jpeg",
  "image/webp": "image/webp",
  "image/gif": "image/gif",
  "image/avif": "image/avif",
  "image/svg+xml": "image/svg+xml",
  "video/mp4": "video/mp4",
  "application/mp4": "video/mp4",
  "video/webm": "video/webm",
  "application/pdf": "application/pdf",
};

// Signed Notion links keep the same path for a file and only change the query
export function fileVersion(fileUrl) {
  return createHash("sha256")
    .update(new URL(fileUrl).pathname)
    .digest("hex")
    .slice(0, 16);
}

export function fileName(fileUrl) {
  return decodeURIComponent(new URL(fileUrl).pathname.split("/").pop());
}

export function buildMediaPath({
  id,
  field,
  fileUrl,
  name = fileName(fileUrl),
}) {
  return `/media/${id}/${field}/${fileVersion(fileUrl)}/${encodeURIComponent(name)}`;
}

// Returns { id, field, version } for a valid path, otherwise null
export function parseMediaPath(segments) {
  if (!Array.isArray(segments) || segments.length !== 4) return null;

  const [id, field, version] = segments;
  const isKnownField =
    field === BLOCK_FIELD || Object.hasOwn(FILE_FIELDS, field);

  if (!ID_PATTERN.test(id) || !isKnownField || !VERSION_PATTERN.test(version)) {
    return null;
  }

  return { id, field, version };
}

// Maps an upstream content type to the one we serve, or null if not allowed
export function servedContentType(upstreamType) {
  const baseType = (upstreamType ?? "").split(";")[0].trim().toLowerCase();
  return CONTENT_TYPES[baseType] ?? null;
}
