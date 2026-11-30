import Link from "next/link";
import { notFound } from "next/navigation";

import GitHubIcon from "public/data/icons/github.svg";
import WebIcon from "public/data/icons/web.svg";
import NotionBlocks from "@/components/notion/notion-blocks";
import { getProject, getProjects } from "@/lib/notion/content";

// Projects added in Notion after the build render on their first visit, waiting for the data
export const instant = false;

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};

  const title = "Ali Al Kindi Projects | " + project.title;

  return {
    title,
    description: project.summary,
    openGraph: {
      title,
      description: project.summary,
      url: `https://alialkindi.dev/projects/${slug}`,
      article: {
        authors: ["Ali Al Kindi"],
        tags: project.technologies,
      },
      images: [
        {
          url: "https://alialkindi.dev/data/metadata/og-image.jpg",
          width: 1200,
          height: 627,
          alt: "Ali Al Kindi Portfolio",
          type: "image/jpeg",
          itemprop: "image",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.summary,
      creator: "@alkindi17",
      image: "https://alialkindi.dev/data/metadata/og-image.jpg",
    },
  };
}

// GitHub and website icons, for the links the project has
function ProjectLinks({ project, className, githubClassName, webClassName }) {
  return (
    <div className={`mb-5 flex items-center gap-1 ${className}`}>
      {project.githubUrl && (
        <Link href={project.githubUrl} target="_blank">
          <GitHubIcon className={githubClassName} fill="currentcolor" />
        </Link>
      )}

      {project.websiteUrl && (
        <Link href={project.websiteUrl} target="_blank">
          <WebIcon className={webClassName} fill="currentcolor" />
        </Link>
      )}
    </div>
  );
}

export default async function Page({ params }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  return (
    <article>
      <div className="flex justify-between">
        <h1 className="font-enriqueta mb-2 text-5xl font-bold max-sm:text-4xl">
          {project.title}
        </h1>

        <ProjectLinks
          project={project}
          className="max-lg:hidden"
          githubClassName="h-9 w-9"
          webClassName="h-7 w-7"
        />
      </div>

      <div className="flex items-end justify-between">
        <div className="mb-6 flex gap-2 font-bold opacity-75">
          <p>{project.type}</p>
          <p className="font-bold">•</p>
          <p>{project.year}</p>
        </div>

        <ProjectLinks
          project={project}
          className="lg:hidden"
          githubClassName="h-7 w-7"
          webClassName="h-6 w-6"
        />
      </div>

      <div className="mb-10 flex flex-wrap gap-3 max-sm:gap-2 max-sm:text-sm">
        {project.technologies.map((technology) => (
          <p
            className="card rounded-xl px-4 py-2 max-sm:rounded-md max-sm:px-2 max-sm:py-1 max-sm:text-xs"
            key={technology}
          >
            {technology}
          </p>
        ))}
      </div>

      <div className="prose dark:prose-invert max-sm:prose-sm prose-p:text-justify max-sm:prose-p:text-left">
        <NotionBlocks nodes={project.body} />
      </div>
    </article>
  );
}
