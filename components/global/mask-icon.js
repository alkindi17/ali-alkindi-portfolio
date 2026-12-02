// Draws a single-colour SVG in the current text colour, so it follows dark mode
export default function MaskIcon({ src, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`mask-icon inline-block shrink-0 bg-current ${className}`}
      style={{ "--icon": `url("${src}")` }}
    />
  );
}
