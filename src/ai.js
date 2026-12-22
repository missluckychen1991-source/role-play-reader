import { AI_URL } from "./config.js";
import { generateChapter } from "./story.js";

export async function writeChapter({ form, world, chapters, choice }) {
  const index = chapters.length;
  if (!AI_URL) return generateChapter({ character: form, world, index, tone: form.tone, length: form.length });
  const last = chapters[index - 1];
  const res = await fetch(AI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      adult: true,
      name: form.name,
      traits: form.traits,
      genre: form.genre,
      tone: form.tone,
      length: form.length,
      setting: world.setting,
      past: world.past,
      number: index + 1,
      previous: last ? last.paragraphs.join("\n").slice(-4000) : "",
      choice: choice || "",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Không gọi được server AI.");
  return { ...data, title: `Chương ${index + 1}: ${data.title.replace(/^Chương\s*\d+\s*[:.-]?\s*/i, "")}` };
}
