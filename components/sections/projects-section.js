import ProjectsSwiper from "../projects-section/projects-swiper";

export default function ProjectsSection({ projects }) {
  return (
    <div
      id="projects"
      className="flex w-screen flex-col items-center gap-10 md:max-w-(--breakpoint-md) lg:max-w-(--breakpoint-lg)"
    >
      <h1 className="font-enriqueta text-4xl font-bold max-md:text-3xl">
        My Projects
      </h1>

      <ProjectsSwiper projects={projects} />
    </div>
  );
}
