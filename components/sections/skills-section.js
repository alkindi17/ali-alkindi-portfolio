"use client";

import { useState } from "react";

import Tabs from "../global/tabs";
import MaskIcon from "../global/mask-icon";

export default function SkillsSection({ skills }) {
  const [activeSkill, setActiveSkill] = useState("Software");

  return (
    <div
      id="skills"
      className="flex h-full flex-col items-center pt-32 max-sm:pt-14"
    >
      <h1 className="font-enriqueta text-4xl font-bold max-md:text-3xl">
        My Skills
      </h1>

      <Tabs
        tabs={Object.keys(skills)}
        activeTab={activeSkill}
        setActiveTab={setActiveSkill}
      ></Tabs>

      <div className="dark:border-dark-accent-200 mt-4 flex max-h-[65%] w-full flex-col overflow-auto border-t border-b border-gray-300 py-4">
        <div className="flex justify-center">
          <ul className="grid grid-cols-2 gap-4 max-sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
            {skills[activeSkill].map((skill) => (
              <li
                key={skill.id}
                className="card flex h-16 w-52 items-center gap-4 px-4 py-4 leading-4 max-md:h-14 max-md:gap-1 max-md:text-sm max-sm:h-12 max-sm:w-32 max-sm:pr-0 max-sm:pl-1 max-sm:text-xs"
              >
                {skill.iconUrl && (
                  <MaskIcon
                    src={skill.iconUrl}
                    className="h-6 w-6 max-sm:h-4 max-sm:w-4"
                  />
                )}
                {skill.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
