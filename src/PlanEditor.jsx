import { useState } from "react";
import CharacterFields from "./CharacterFields.jsx";
import { newCharacter } from "./plan.js";
import { Field } from "./ui.jsx";

// Sửa tay mọi phần của dàn ý. Chỉ lưu khi bấm nút.
export default function PlanEditor({ store, story }) {
  const [draft, setDraft] = useState(() => ({ title: story.title, summary: story.summary, ...story.plan }));
  const [saved, setSaved] = useState(true);
  const change = (patch) => { setDraft((d) => ({ ...d, ...patch })); setSaved(false); };
  const swap = (key, i, value) => change({ [key]: draft[key].map((x, j) => (j === i ? value : x)) });
  const drop = (key, i) => change({ [key]: draft[key].filter((_, j) => j !== i) });
  const written = story.chapters.length;

  const save = () => {
    const { title, summary, ...plan } = draft;
    store.saveStory({ ...story, title: title.trim() || story.title, summary, plan, characters: plan.characters.filter((c) => c.name.trim()), total: `${plan.chapters.length} chương` });
    setSaved(true);
  };

  return (
    <section className="card">
      <Field label="Tên truyện" value={draft.title} onChange={(title) => change({ title })} max={120} />
      <Field area max={1500} label="Tóm tắt" value={draft.summary} onChange={(summary) => change({ summary })} />
      <Field area max={1500} label="Thế giới, quy tắc" value={draft.world || ""} onChange={(world) => change({ world })} />
      <Field area max={600} label="Kết cục" value={draft.ending || ""} onChange={(ending) => change({ ending })} />
      <h3>Nhân vật ({draft.characters.length})</h3>
      {draft.characters.map((c, i) => <CharacterFields key={i} value={c} onChange={(v) => swap("characters", i, v)} onRemove={() => drop("characters", i)} />)}
      {draft.characters.length < 12 && <button className="ghost" onClick={() => change({ characters: [...draft.characters, newCharacter()] })}>Thêm nhân vật</button>}
      <h3>Diễn biến từng chương ({draft.chapters.length})</h3>
      {draft.chapters.map((c, i) => (
        <details className="item" key={i}>
          <summary>Chương {i + 1}{c.title ? `: ${c.title}` : ""}{i < written ? " (đã viết)" : ""}</summary>
          <Field label="Tên chương" value={c.title} onChange={(title) => swap("chapters", i, { ...c, title })} max={120} />
          <Field area max={300} label="Diễn biến chính" value={c.beat} onChange={(beat) => swap("chapters", i, { ...c, beat })} />
          {i >= written && <button className="ghost" onClick={() => drop("chapters", i)}>Xoá chương này</button>}
        </details>
      ))}
      {draft.chapters.length < 100 && <button className="ghost" onClick={() => change({ chapters: [...draft.chapters, { title: "", beat: "" }] })}>Thêm chương</button>}
      <button className="primary" disabled={saved} onClick={save}>{saved ? "Dàn ý đã lưu" : "Lưu dàn ý"}</button>
    </section>
  );
}
