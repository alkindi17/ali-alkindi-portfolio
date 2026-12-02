import Image from "next/image";

import RichText from "./rich-text";

const HEADINGS = {
  heading_1: "h2",
  heading_2: "h2",
  heading_3: "h3",
  heading_4: "h4",
};

// Only our own non-SVG files go through Next's image optimiser
function isOptimisable(url) {
  return url.startsWith("/media/") && !url.toLowerCase().endsWith(".svg");
}

function NotionImage({ node }) {
  return (
    <Image
      src={node.url}
      alt={node.caption}
      // Notion doesn't give image sizes, so the real ratio comes from height: auto
      width={1600}
      height={1000}
      sizes="(max-width: 1024px) 100vw, 1024px"
      className="h-auto w-full"
      unoptimized={!isOptimisable(node.url)}
    />
  );
}

function Node({ node }) {
  const children = node.children && <NotionBlocks nodes={node.children} />;

  switch (node.type) {
    case "paragraph":
      return (
        <p>
          <RichText segments={node.text} />
        </p>
      );
    case "heading_1":
    case "heading_2":
    case "heading_3":
    case "heading_4": {
      const Heading = HEADINGS[node.type];
      return (
        <Heading>
          <RichText segments={node.text} />
        </Heading>
      );
    }
    case "bulleted_list":
    case "numbered_list": {
      const List = node.type === "bulleted_list" ? "ul" : "ol";
      return (
        <List>
          {node.items.map((item) => (
            <Node key={item.id} node={item} />
          ))}
        </List>
      );
    }
    case "bulleted_list_item":
    case "numbered_list_item":
      return (
        <li>
          <RichText segments={node.text} />
          {children}
        </li>
      );
    case "quote":
      return (
        <blockquote>
          <RichText segments={node.text} />
          {children}
        </blockquote>
      );
    case "code":
      return (
        <pre>
          <code>
            <RichText segments={node.text} />
          </code>
        </pre>
      );
    case "divider":
      return <hr />;
    case "image":
      return <NotionImage node={node} />;
    case "video":
      return (
        <video
          src={node.url}
          className="mx-auto w-full max-w-[500px]"
          autoPlay
          loop
          muted
          playsInline
        />
      );
    case "file":
    case "pdf":
      return (
        <p>
          <a href={node.url}>{node.caption || "Open file"}</a>
        </p>
      );
    default:
      console.warn(`Notion block type "${node.type}" isn't shown on the site`);
      return null;
  }
}

// Renders nodes from lib/notion/mappers.js toNodes
export default function NotionBlocks({ nodes }) {
  return nodes.map((node) => <Node key={node.id} node={node} />);
}
