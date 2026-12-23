// Truyện có sẵn nằm ở src/stories/*.md. Sửa file .md là đổi truyện.
const files = import.meta.glob("./stories/*.md", { query: "?raw", import: "default", eager: true });

function parse(path, raw) {
  const [head, ...rest] = raw.replace(/\r/g, "").split(/^## /m);
  const lines = head.split("\n");
  const field = (name) => lines.find((l) => l.startsWith(name + ":"))?.slice(name.length + 1).trim() || "";
  const [name, origin, bio] = field("hero").split("|").map((s) => s?.trim() || "");
  return {
    id: "sys-" + path.split("/").pop().replace(".md", ""),
    source: "system",
    title: lines[0].replace(/^# /, "").trim(),
    summary: field("summary"),
    setting: field("genre"),
    art: field("art"), // tên tranh bìa trong src/assets/art (bỏ trống thì app tự chọn)
    tags: [field("genre"), field("tone")],
    style: "Giọng " + field("tone").toLowerCase(),
    characters: [{ name, origin, bio }],
    chapterLength: 1500,
    chapters: rest.map((block) => {
      const [title, ...body] = block.split("\n");
      return { title: title.trim(), paragraphs: body.join("\n").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) };
    }),
  };
}

export const SYSTEM_STORIES = Object.keys(files).sort().map((p) => parse(p, files[p]));
