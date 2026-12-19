import { Hono } from "hono";
import { getDb } from "../db/client";
import { getEducation, saveEducation, type EducationContent } from "../db/education";
import { badRequest, cleanText, readJsonBody } from "../lib/validate";
import type { AppEnv } from "../types";

/** Mounted below the admin guard (see routes/admin.ts): every route here requires a signed-in admin. */
const adminEducation = new Hono<AppEnv>();

/** One item per line. Checks the number of items, the length of each, and duplicates. */
function parseLines(value: unknown, label: string, maxItems: number, maxLength: number): string[] {
  const text = cleanText(value, { label, max: 4000, multiline: true });
  const items = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (items.length > maxItems) {
    throw badRequest(`${label}: at most ${maxItems} items, one per line.`);
  }

  const seen = new Set<string>();
  for (const item of items) {
    if (item.length > maxLength) {
      throw badRequest(`${label}: each item must be at most ${maxLength} characters.`);
    }
    const key = item.toLowerCase();
    if (seen.has(key)) throw badRequest(`${label}: "${item}" appears more than once.`);
    seen.add(key);
  }
  return items;
}

adminEducation.get("/education", async (c) => {
  const data = await getEducation(getDb(c));
  // Lists are sent as text, one item per line, ready for the editing boxes.
  return c.json({
    intro: data.intro,
    teaching: data.teaching,
    subjects: data.subjects.join("\n"),
    interests: data.interests.join("\n"),
    edtechIntro: data.edtechIntro,
  });
});

adminEducation.put("/education", async (c) => {
  const body = await readJsonBody(c.req.raw);

  const input: EducationContent = {
    intro: cleanText(body.intro, { label: "Introduction", max: 400, multiline: true }),
    teaching: cleanText(body.teaching, { label: "Teaching background", max: 4000, multiline: true }),
    subjects: parseLines(body.subjects, "Subjects taught", 20, 60),
    interests: parseLines(body.interests, "Educational interests", 12, 80),
    edtechIntro: cleanText(body.edtechIntro, {
      label: "Education technology introduction",
      max: 400,
      multiline: true,
    }),
  };

  await saveEducation(getDb(c), input);
  return c.json({ saved: true });
});

export default adminEducation;