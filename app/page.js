import NavBar from "@/components/global/nav-bar";
import HomeSection from "@/components/sections/home-section";
import AboutSection from "@/components/sections/about-section";
import ExperienceSection from "@/components/sections/experience-section";
import SkillsSection from "@/components/sections/skills-section";
import Section from "@/components/sections/section";
import ProjectsSection from "@/components/sections/projects-section";
import ContactSection from "@/components/sections/contact-section";
import {
  getExperience,
  getProjects,
  getSite,
  getSkills,
} from "@/lib/notion/content";

export default async function Page() {
  const [site, experience, skills, projects] = await Promise.all([
    getSite(),
    getExperience(),
    getSkills(),
    getProjects(),
  ]);

  return (
    <>
      <NavBar />

      <main className="h-dvh w-screen snap-y snap-mandatory overflow-scroll">
        <Section>
          <HomeSection tagline={site.tagline} />
        </Section>

        <Section>
          <AboutSection about={site.about} resumeUrl={site.resumeUrl} />
        </Section>

        <Section>
          <ExperienceSection experience={experience} />
        </Section>

        <Section>
          <SkillsSection skills={skills} />
        </Section>

        <Section>
          <ProjectsSection projects={projects} />
        </Section>

        <Section>
          <ContactSection />
        </Section>
      </main>
    </>
  );
}
