// Notion data source IDs for the "Portfolio Website" page. They aren't secret.
export const DATA_SOURCES = {
  site: "428a3965-f999-819c-a8ed-000bf8166d1d",
  experience: "428a3965-f999-816c-a719-000b046e9cae",
  skills: "428a3965-f999-8119-962e-000be9e4a8e7",
  projects: "428a3965-f999-81b2-b783-000bbc1a5ac9",
};

// Cache tag shared by everything read from Notion, cleared by the reload link
export const NOTION_TAG = "notion";

// File properties the media route may serve, by the name used in its paths
export const FILE_FIELDS = {
  icon: { dataSource: DATA_SOURCES.skills, property: "Icon" },
  resume: { dataSource: DATA_SOURCES.site, property: "Resume" },
  file: { dataSource: DATA_SOURCES.experience, property: "File" },
};

// Page bodies whose image, video and file blocks the media route may serve
export const BLOCK_DATA_SOURCES = [DATA_SOURCES.projects, DATA_SOURCES.site];

export const BLOCK_FIELD = "block";

export const EXPERIENCE_TYPES = ["Work", "Education", "Certificate"];
export const SKILL_CATEGORIES = ["Software", "Personal", "Other"];
