"use client";

import Tabs from "components/global/tabs";

import AcademicIcon from "public/data/icons/academic.svg";
import CertificateIcon from "public/data/icons/certificate.svg";
import BriefcaseIcon from "public/data/icons/briefcase.svg";
import LinkIcon from "public/data/icons/link.svg";
import { useState } from "react";
import Link from "next/link";

// Tab label, the Notion Type it shows, and its timeline icon
const TABS = {
  Work: { type: "Work", Icon: BriefcaseIcon },
  Education: { type: "Education", Icon: AcademicIcon },
  Certificates: { type: "Certificate", Icon: CertificateIcon },
};

function TimelineItem({ entry, Icon }) {
  return (
    <li className="ms-7 mb-7 last:mb-0 max-sm:mb-6">
      <span className="dark:border-dark-accent dark:bg-dark-accent absolute -inset-s-4 flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 bg-white ring-8 ring-(--background)">
        <Icon fill="currentColor" className="h-4 w-4" />
      </span>
      <time className="text-dark-accent-100 mb-1 block pt-2 text-sm leading-none max-sm:text-xs max-sm:leading-4">
        {entry.dates}
      </time>
      <div className="flex justify-between">
        <h3 className="items -center flex text-lg font-semibold max-sm:text-sm">
          {entry.title}
        </h3>
        {entry.link && (
          <Link
            href={entry.link}
            target="_blank"
            className="dark:text-dark-accent-100 dark:hover:text-dark-accent-200 text-gray-500 hover:text-gray-950"
          >
            <LinkIcon
              fill="currentColor"
              className="h-6 w-6 max-sm:h-5 max-sm:w-5"
            />
          </Link>
        )}
      </div>
      <p className="text-dark-accent-100 max-sm:text-xs">
        {entry.organisation}
      </p>
      {entry.skills.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 max-sm:text-sm">
          {entry.skills.map((skill) => (
            <p className="card rounded-md px-2 py-1 text-xs" key={skill}>
              {skill}
            </p>
          ))}
        </div>
      )}
    </li>
  );
}

export default function ExperienceSection({ experience }) {
  const [activeTab, setActiveTab] = useState("Work");
  const { type, Icon } = TABS[activeTab];

  return (
    <div
      id="experience"
      className="flex h-full flex-col items-center pt-32 max-sm:pt-16"
    >
      <h1 className="font-enriqueta text-4xl font-bold max-md:text-3xl">
        My Experience
      </h1>
      <Tabs
        tabs={Object.keys(TABS)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      ></Tabs>

      <div className="dark:border-dark-accent-200 mt-5 max-h-[65%] w-152 overflow-auto rounded-lg border border-gray-300 px-12 py-6 max-sm:w-80 max-sm:px-8">
        <ol className="dark:border-dark-accent-200 relative border-s border-gray-200">
          {experience[type].map((entry) => (
            <TimelineItem key={entry.id} entry={entry} Icon={Icon} />
          ))}
        </ol>
      </div>
    </div>
  );
}
