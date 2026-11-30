function Segment({ segment }) {
  let content = segment.text;
  if (segment.code) content = <code>{content}</code>;
  if (segment.bold) content = <strong>{content}</strong>;
  if (segment.italic) content = <em>{content}</em>;
  if (segment.strikethrough) content = <s>{content}</s>;
  if (segment.underline) content = <u>{content}</u>;
  if (segment.href) content = <a href={segment.href}>{content}</a>;
  return content;
}

// Renders text segments from lib/notion/mappers.js textSegments
export default function RichText({ segments = [] }) {
  return segments.map((segment, index) => (
    <Segment key={index} segment={segment} />
  ));
}
