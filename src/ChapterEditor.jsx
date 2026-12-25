import { useState } from "react";
import { Field } from "./ui.jsx";

// Tự viết hoặc sửa nội dung một chương.
export default function ChapterEditor({ chapter, onSave, onCancel }) {
  const [title, setTitle] = useState(chapter.title);
  const [text, setText] = useState(chapter.paragraphs.join("\n\n"));
  const paragraphs = text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  return (
    <section className="card">
      <Field label="Tên chương" value={title} onChange={setTitle} max={160} />
      <Field area max={60000} label="Nội dung chương" value={text} onChange={setText} />
      <button className="primary" disabled={!paragraphs.length} onClick={() => onSave({ title: title.trim() || chapter.title, paragraphs })}>Lưu chương</button>
      <button className="ghost" onClick={onCancel}>Huỷ</button>
    </section>
  );
}
