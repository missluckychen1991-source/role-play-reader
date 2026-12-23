import { useEffect, useState } from "react";
import { ai } from "./api.js";
import Publish from "./Publish.jsx";
import { newId } from "./store.js";
import { Consent, ErrorLine } from "./ui.jsx";

export default function Reader({ store, at, read, back }) {
  const { state, set, find, saveStory } = store;
  const story = at && find(at.id);
  const index = story ? Math.min(at.chapter, story.chapters.length - 1) : 0;
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const storyId = story?.id;
  useEffect(() => {
    if (!storyId) return;
    set({ last: { id: storyId, chapter: index } });
    window.scrollTo(0, 0);
    // chỉ ghi lại khi đổi truyện hoặc đổi chương
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyId, index]);

  if (!story)
    return (
      <section className="card">
        <p>Bạn chưa mở truyện nào. Chọn một truyện ở Khám phá.</p>
        <button className="primary" onClick={back}>Về Khám phá</button>
      </section>
    );

  const chapter = story.chapters[index];
  const isLast = index === story.chapters.length - 1;
  const followed = state.following.includes(story.id);

  const write = async (mode) => {
    setBusy(mode);
    setError("");
    try {
      const keep = mode === "rewrite" ? chapter.paragraphs.slice(0, Math.max(1, chapter.paragraphs.length - 3)) : null;
      const data = await ai("chapter", {
        mode,
        style: story.style,
        genres: story.genres || story.tags,
        length: story.chapterLength,
        title: story.title,
        memo: story.memo || story.summary,
        characters: story.characters,
        number: index + (mode === "next" ? 2 : 1),
        previous: (keep || chapter.paragraphs).join("\n").slice(-7000),
        replaced: keep ? chapter.paragraphs.slice(keep.length).join("\n").slice(0, 3000) : "",
      });
      // Truyện có sẵn được sao thành bản của bạn trước khi AI viết thêm.
      const copy = story.source === "mine" ? story : { ...story, id: newId(), source: "mine", author: undefined, ref: undefined, at: undefined };
      const chapters = [...story.chapters];
      if (mode === "next") chapters.push({ title: `Chương ${index + 2}: ${data.title}`, paragraphs: data.paragraphs });
      else chapters[index] = { ...chapter, paragraphs: [...keep, ...data.paragraphs] };
      saveStory({ ...copy, chapters, memo: data.memo || story.memo });
      read(copy.id, mode === "next" ? index + 1 : index);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <article className="reader">
      <div className="toolbar">
        <button className="ghost" onClick={back}>Quay lại</button>
        <button className="ghost" onClick={() => set((s) => ({ following: followed ? s.following.filter((x) => x !== story.id) : [story.id, ...s.following] }))}>
          {followed ? "Bỏ theo dõi" : "Theo dõi"}
        </button>
        <button className="ghost" onClick={() => set({ night: !state.night })}>Đổi nền</button>
      </div>
      <h2>{story.title}</h2>
      {story.author && <p className="muted">Người đăng: {story.author}</p>}
      <h3>{chapter.title}</h3>
      {chapter.paragraphs.map((p, i) => <p key={i}>{p}</p>)}

      <div className="toolbar">
        {index > 0 && <button className="ghost" disabled={!!busy} onClick={() => read(story.id, index - 1)}>Chương trước</button>}
        {!isLast && <button className="primary" disabled={!!busy} onClick={() => read(story.id, index + 1)}>Chương tiếp theo</button>}
      </div>
      {isLast && (
        <div className="actions">
          <Consent store={store} />
          <ErrorLine error={error} />
          <button className="ghost" disabled={!!busy || !state.adult} onClick={() => write("rewrite")}>{busy === "rewrite" ? "Đang viết lại…" : "Viết lại đoạn cuối"}</button>
          <button className="primary" disabled={!!busy || !state.adult} onClick={() => write("next")}>{busy === "next" ? "Đang viết, có thể mất một phút…" : "Chương tiếp theo"}</button>
        </div>
      )}
      {story.source === "mine" && <Publish key={story.id} store={store} story={story} />}
    </article>
  );
}
