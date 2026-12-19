import { Hono } from "hono";
import { getDb } from "../db/client";
import { getEducation } from "../db/education";
import { paragraphs } from "../lib/text";
import type { AppEnv } from "../types";

/** Public: the text of the Education page. */
const education = new Hono<AppEnv>();

education.get("/", async (c) => {
  const data = await getEducation(getDb(c));
  c.header("Cache-Control", "public, max-age=60");
  return c.json({
    intro: data.intro,
    teaching: paragraphs(data.teaching),
    subjects: data.subjects,
    interests: data.interests,
    edtechIntro: data.edtechIntro,
  });
});

export default education;