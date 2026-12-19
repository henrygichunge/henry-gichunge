import type { D1Database } from "../types";

export interface EducationContent {
  intro: string;
  /** Paragraphs separated by a blank line. */
  teaching: string;
  subjects: string[];
  interests: string[];
  edtechIntro: string;
}

const KEYS = [
  "education_intro",
  "education_teaching",
  "education_subjects",
  "education_interests",
  "education_edtech",
] as const;

/** The wording shown until the owner saves their own. */
const DEFAULTS: EducationContent = {
  intro:
    "Teaching is the foundation of everything on this site: the questions, the products and the standards.",
  teaching:
    "Henry is an educator whose classroom experience shapes the technology he builds.\n\nSpecific schools, levels and years of teaching will be added here once confirmed.",
  subjects: [],
  interests: [
    "Assessment and grading",
    "CBC performance analysis",
    "Learner progress tracking",
    "Timetables and school workflows",
    "Digital learning and revision support",
  ],
  edtechIntro:
    "Education technology is where teaching experience and software development meet. These projects come directly from that work.",
};

function lines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** A value that was saved as empty stays empty. Only values never saved use the default wording. */
export async function getEducation(db: D1Database): Promise<EducationContent> {
  const result = await db
    .prepare("SELECT key, value FROM site_settings WHERE key IN (?, ?, ?, ?, ?)")
    .bind(...KEYS)
    .all<{ key: string; value: string }>();

  const stored = new Map<string, string>(result.results.map((row): [string, string] => [row.key, row.value]));

  const text = (key: string, fallback: string) => stored.get(key) ?? fallback;
  const list = (key: string, fallback: string[]) => {
    const value = stored.get(key);
    return value === undefined ? fallback : lines(value);
  };

  return {
    intro: text("education_intro", DEFAULTS.intro),
    teaching: text("education_teaching", DEFAULTS.teaching),
    subjects: list("education_subjects", DEFAULTS.subjects),
    interests: list("education_interests", DEFAULTS.interests),
    edtechIntro: text("education_edtech", DEFAULTS.edtechIntro),
  };
}

/** Saves all five values in one all-or-nothing step. */
export async function saveEducation(db: D1Database, input: EducationContent): Promise<void> {
  const now = new Date().toISOString();
  const values: [string, string][] = [
    ["education_intro", input.intro],
    ["education_teaching", input.teaching],
    ["education_subjects", input.subjects.join("\n")],
    ["education_interests", input.interests.join("\n")],
    ["education_edtech", input.edtechIntro],
  ];

  await db.batch(
    values.map(([key, value]) =>
      db
        .prepare(
          "INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
        )
        .bind(key, value, now),
    ),
  );
}