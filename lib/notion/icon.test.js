import { describe, expect, it } from "vitest";

import { iconDataUrl } from "./icon";

const decode = (url) =>
  decodeURIComponent(url.replace("data:image/svg+xml,", ""));

describe("iconDataUrl", () => {
  it("replaces fill none on the outer svg", () => {
    const svg = decode(
      iconDataUrl(
        '<svg viewBox="0 0 15 15" fill="none"><path d="M0 0"/></svg>',
      ),
    );
    expect(svg).toBe(
      "<svg fill='#000' viewBox='0 0 15 15'><path d='M0 0'/></svg>",
    );
  });

  it("leaves fill-rule and inner fills alone", () => {
    const svg = decode(
      iconDataUrl(
        '<svg fill-rule="evenodd"><path fill="none" stroke="#000"/></svg>',
      ),
    );
    expect(svg).toContain("<svg fill='#000' fill-rule='evenodd'>");
    expect(svg).toContain("<path fill='none' stroke='#000'/>");
  });

  it("drops the XML header, comments and extra whitespace", () => {
    const svg = decode(
      iconDataUrl(
        '<?xml version="1.0"?>\n<!-- From SVG Repo -->\n<svg>\n  <path d="M0  0"/>\n</svg>',
      ),
    );
    expect(svg).toBe("<svg fill='#000'><path d='M0 0'/></svg>");
  });

  it("encodes the SVG for use inside a CSS url()", () => {
    expect(iconDataUrl('<svg a="b"></svg>')).not.toMatch(/["<>#]/);
  });
});
