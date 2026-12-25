import { useEffect, useState } from "react";
import { ai } from "./api.js";
import Publish from "./Publish.jsx";
import PlanEditor from "./PlanEditor.jsx";
import ChapterEditor from "./ChapterEditor.jsx";
import { newId } from "./store.js";
import { Consent, ErrorLine } from "./ui.jsx";

export default function Reader({ store, at, read, back }) {
  const { state, set, find, saveStory } = store;
  const story = at && find(at.id);
  const written = story ? story.chapters.length : 0;
  const index = written ? Math.max(0, Math.min(at.chapter, written - 1)) : 0;
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [shown, setShown] = useState({ at: "", name: "" }); // bảng đang mở: "plan", "edit" hoặc "new"

  const storyId = story?.id;
  const here = `${storyId}:${index}`;
  // Đổi truyện hay đổi chương thì các bảng tự đóng.
  const panel = shown.at === here ? shown.name : "";
  const setPanel = (name) => setShown({ at: here, name });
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
  const isLast = !written || index === written - 1;
  const own = story.source === "mine";
  const plan = story.plan;
  const beat = plan?.chapters[index]?.beat;
  const planDone = !!plan && written >= plan.chapters.length;
  const followed = state.following.includes(story.id);

  const write = async (mode) => {
    setBusy(mode);
    setError("");
    try {
      const number = mode === "rewrite" ? index + 1 : written + 1;
      const keep = mode === "rewrite" ? chapter.paragraphs.slice(0, Math.max(1, chapter.paragraphs.length - 3)) : null;
      const data = await ai("chapter", {
        mode,
        style: story.style,
        genres: story.genres || story.tags,
        length: story.chapterLength,
        title: story.title,
        memo: story.memo || story.summary,
        characters: story.characters,
        number,
        previous: (keep || chapter?.paragraphs || []).join("\n").slice(-7000),
        plan: plan && {
          pacing: plan.pacing, world: plan.world, ending: plan.ending, total: plan.chapters.length,
          before: plan.chapters.slice(Math.max(0, number - 4), number - 1).map((c) => c.beat),
          now: plan.chapters[number - 1], after: plan.chapters[number]?.beat,
        },
        replaced: keep ? chapter.paragraphs.slice(keep.length).join("\n").slice(0, 3000) : "",
      });
      // Truyện có sẵn được sao thành bản của bạn trước khi AI viết thêm.
      const copy = story.source === "mine" ? story : { ...story, id: newId(), source: "mine", author: undefined, ref: undefined, at: undefined };
      const chapters = [...story.chapters];
      if (mode === "next") chapters.push({ title: `Chương ${number}: ${data.title}`, paragraphs: data.paragraphs });
      else chapters[index] = { ...chapter, paragraphs: [...keep, ...data.paragraphs] };
      saveStory({ ...copy, chapters, memo: data.memo || story.memo });
      read(copy.id, mode === "next" ? number - 1 : index);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  const saveChapter = (value) => {
    const chapters = [...story.chapters];
    const at = panel === "new" ? written : index;
    chapters[at] = value;
    saveStory({ ...story, chapters });
    setPanel("");
    read(story.id, at);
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
      {own && plan && <button className="ghost" onClick={() => setPanel(panel === "plan" ? "" : "plan")}>{panel === "plan" ? "Đóng dàn ý" : "Xem và sửa dàn ý"}</button>}
      {panel === "plan" && <PlanEditor key={story.id} store={store} story={story} />}

      {chapter ? (
        <>
          <h3>{chapter.title}</h3>
          {chapter.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </>
      ) : (
        <section className="card">
          <span className="meta">Chưa viết chương nào{plan ? ` / ${plan.chapters.length} chương` : ""}</span>
          <p>{story.summary}</p>
          {beat && <p className="muted">Chương 1 sẽ viết: {beat}</p>}
        </section>
      )}

      {panel === "edit" && <ChapterEditor key={story.id + index} chapter={chapter} onSave={saveChapter} onCancel={() => setPanel("")} />}
      {panel === "new" && <ChapterEditor key={story.id + "new"} chapter={{ title: `Chương ${written + 1}`, paragraphs: [] }} onSave={saveChapter} onCancel={() => setPanel("")} />}
      {own && chapter && panel !== "edit" && <button className="ghost" onClick={() => setPanel("edit")}>Tự sửa chương này</button>}

      <div className="toolbar">
        {index > 0 && <button className="ghost" disabled={!!busy} onClick={() => read(story.id, index - 1)}>Chương trước</button>}
        {!isLast && <button className="primary" disabled={!!busy} onClick={() => read(story.id, index + 1)}>Chương tiếp theo</button>}
      </div>
      {isLast && (
        <div className="actions">
          <Consent store={store} />
          {plan && !planDone && written > 0 && <p className="muted">Chương {written + 1} theo dàn ý: {plan.chapters[written].beat || "(AI tự triển khai)"}</p>}
          {planDone && <p className="muted">Đã đủ số chương trong dàn ý. Muốn viết tiếp thì thêm chương vào dàn ý.</p>}
          <ErrorLine error={error} />
          {chapter && <button className="ghost" disabled={!!busy || !state.adult} onClick={() => write("rewrite")}>{busy === "rewrite" ? "Đang viết lại…" : "Viết lại đoạn cuối"}</button>}
          {!planDone && <button className="primary" disabled={!!busy || !state.adult} onClick={() => write("next")}>{busy === "next" ? "Đang viết, có thể mất một phút…" : written ? "Viết chương tiếp theo" : "Viết chương 1"}</button>}
          {own && !planDone && panel !== "new" && <button className="ghost" disabled={!!busy} onClick={() => setPanel("new")}>Tự viết chương {written + 1}</button>}
        </div>
      )}
      {own && chapter && <Publish key={story.id} store={store} story={story} />}
    </article>
  );
}
