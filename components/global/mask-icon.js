// Draws a single-colour SVG in the current text colour, so it follows dark mode
export default function MaskIcon({ src, className = "" }) {
  const mask = `url("${src}") center / contain no-repeat`;

  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{ mask, WebkitMask: mask }}
    />
  );
}
