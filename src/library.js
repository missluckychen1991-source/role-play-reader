// Đọc các truyện trong src/stories/*.md.
// Muốn sửa hoặc thêm truyện: chỉ cần sửa file .md, giữ nguyên các dòng đầu.
// Thêm chương mới bằng một dòng bắt đầu với "## ".
const files = import.meta.glob("./stories/*.md", { query: "?raw", import: "default", eager: true });

function parse(path, raw) {
  const [head, ...rest] = raw.replace(/\r/g, "").split(/^## /m);
  const lines = head.split("\n");
  const field = (name) => lines.find((l) => l.startsWith(name + ":"))?.slice(name.length + 1).trim() || "";
  return {
    id: path.split("/").pop().replace(".md", ""),
    title: lines[0].replace(/^# /, "").trim(),
    genre: field("genre"),
    tone: field("tone"),
    summary: field("summary"),
    chapters: rest.map((block) => {
      const [title, ...body] = block.split("\n");
      return { title: title.trim(), paragraphs: body.join("\n").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) };
    }),
  };
}

export const STORIES = Object.keys(files).sort().map((p) => parse(p, files[p]));
