const SVG_OPEN_TAG = /<svg\b[^>]*>/i;
const FILL_ATTRIBUTE = /\sfill\s*=\s*(["'])[^"']*\1/i;
// Characters a data URL inside a CSS url("...") can't hold as they are
const UNSAFE_CHARACTERS = /[%#<>{}|\\^`]/g;

// Fills the outer <svg>, as the old site did, so icons drawn with fill="none" still show
function fillRoot(svg) {
  return svg.replace(SVG_OPEN_TAG, (tag) =>
    tag.replace(FILL_ATTRIBUTE, "").replace(/^<svg\b/i, '<svg fill="#000"'),
  );
}

function minify(svg) {
  return svg
    .replace(/<\?xml[^>]*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s+/g, " ")
    .trim();
}

// A small SVG data URL, so the page carries the icon and needs no extra request
export function iconDataUrl(svg) {
  const compact = minify(fillRoot(svg)).replace(/"/g, "'");
  return `data:image/svg+xml,${compact.replace(UNSAFE_CHARACTERS, encodeURIComponent)}`;
}
