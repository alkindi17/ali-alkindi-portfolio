import { describe, expect, it } from "vitest";

import {
  buildMediaPath,
  fileVersion,
  parseMediaPath,
  servedContentType,
} from "./media-path";

const ID = "428a3965-f999-815f-9e7b-e8b2b6738a6d";
const signedUrl = (signature) =>
  `https://prod-files-secure.s3.us-west-2.amazonaws.com/space/c3ac5ae6/chat%20with%20me.mp4?X-Amz-Signature=${signature}`;

describe("fileVersion", () => {
  it("stays the same when only the signature changes", () => {
    expect(fileVersion(signedUrl("a"))).toBe(fileVersion(signedUrl("b")));
  });

  it("changes when the file changes", () => {
    const other = signedUrl("a").replace("c3ac5ae6", "d4bd6bf7");
    expect(fileVersion(other)).not.toBe(fileVersion(signedUrl("a")));
  });
});

describe("buildMediaPath", () => {
  it("uses the file name from the link when none is given", () => {
    const path = buildMediaPath({
      id: ID,
      field: "block",
      fileUrl: signedUrl("a"),
    });
    expect(path).toBe(
      `/media/${ID}/block/${fileVersion(signedUrl("a"))}/chat%20with%20me.mp4`,
    );
  });

  it("round-trips through parseMediaPath", () => {
    const path = buildMediaPath({
      id: ID,
      field: "resume",
      fileUrl: signedUrl("a"),
      name: "resume.pdf",
    });
    const segments = path.split("/").slice(2);
    expect(parseMediaPath(segments)).toEqual({
      id: ID,
      field: "resume",
      version: fileVersion(signedUrl("a")),
    });
  });
});

describe("parseMediaPath", () => {
  const version = "0123456789abcdef";

  it.each([
    ["an unknown field", [ID, "password", version, "x.png"]],
    ["an ID that isn't a UUID", ["../../etc", "block", version, "x.png"]],
    ["a malformed version", [ID, "block", "latest", "x.png"]],
    ["too few segments", [ID, "block", version]],
  ])("rejects %s", (_, segments) => {
    expect(parseMediaPath(segments)).toBeNull();
  });
});

describe("servedContentType", () => {
  it("serves Notion's application/mp4 as video/mp4", () => {
    expect(servedContentType("application/mp4")).toBe("video/mp4");
  });

  it("ignores parameters and case", () => {
    expect(servedContentType("Image/WebP; charset=binary")).toBe("image/webp");
  });

  it("refuses types outside the list", () => {
    expect(servedContentType("text/html")).toBeNull();
    expect(servedContentType(null)).toBeNull();
  });
});
