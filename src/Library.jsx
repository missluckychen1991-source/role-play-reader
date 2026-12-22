import { useState } from "react";
import { STORIES } from "./library.js";

const GENRES = ["Tất cả", ...new Set(STORIES.map((s) => s.genre))];
const COVERS = { "Cổ đại": "c1", "Hiện đại": "c2", "Giả tưởng": "c3" };

export default function Library() {
  const [genre, setGenre] = useState("Tất cả");
  const [open, setOpen] = useState(null); // { id, chapter }
  const [size, setSize] = useState(18);

  const story = open && STORIES.find((s) => s.id === open.id);
  const go = (next) => {
    setOpen(next);
    window.scrollTo(0, 0);
  };

  if (story) {
    const chapter = story.chapters[open.chapter];
    return (
      <section className="card">
        <div className="toolbar">
          <button className="ghost" onClick={() => go(null)}>← Tủ truyện</button>
          <span>
            <button className="ghost" aria-label="Chữ nhỏ hơn" onClick={() => setSize((s) => Math.max(15, s - 1))}>A−</button>{" "}
            <button className="ghost" aria-label="Chữ to hơn" onClick={() => setSize((s) => Math.min(24, s + 1))}>A+</button>
          </span>
        </div>
        <h2>{story.title}</h2>
        <article className="chapter" style={{ fontSize: size }}>
          <h3>{chapter.title}</h3>
          {chapter.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </article>
        <div className="toolbar">
          <button className="ghost" disabled={open.chapter === 0} onClick={() => go({ ...open, chapter: open.chapter - 1 })}>Chương trước</button>
          {open.chapter + 1 < story.chapters.length ? (
            <button className="primary" onClick={() => go({ ...open, chapter: open.chapter + 1 })}>Chương sau</button>
          ) : (
            <span className="muted">Hết phần đã đăng</span>
          )}
        </div>
      </section>
    );
  }

  return (
    <>
      <div className="chips filters">
        {GENRES.map((g) => (
          <button key={g} className={g === genre ? "chip sel" : "chip"} onClick={() => setGenre(g)}>{g}</button>
        ))}
      </div>
      <div className="shelf">
        {STORIES.filter((s) => genre === "Tất cả" || s.genre === genre).map((s) => (
          <button key={s.id} className="book" onClick={() => go({ id: s.id, chapter: 0 })}>
            <span className={`cover ${COVERS[s.genre] || "c1"}`}>{s.title}</span>
            <span className="meta">{s.genre} · {s.tone} · {s.chapters.length} chương</span>
            <span className="muted">{s.summary}</span>
          </button>
        ))}
      </div>
    </>
  );
}
