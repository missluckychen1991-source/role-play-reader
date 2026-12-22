import { useEffect, useState } from "react";
import { TRAITS, GENRES, buildWorld, generateChapter } from "./story.js";
import Library from "./Library.jsx";
import "./App.css";

const KEY = "role-play-reader:v1";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = load();
  const [screen, setScreen] = useState(saved?.screen || "create");
  const [form, setForm] = useState(saved?.form || { name: "", traits: [], genre: "Mưu kế", backstory: "", tone: "Hài hước", length: 2000 });
  const [world, setWorld] = useState(saved?.world || null);
  const [chapters, setChapters] = useState(saved?.chapters || []);
  const [choice, setChoice] = useState(null);
  const [tab, setTab] = useState("library");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ screen, form, world, chapters }));
    } catch {}
  }, [screen, form, world, chapters]);

  const toggleTrait = (t) =>
    setForm((f) => ({
      ...f,
      traits: f.traits.includes(t) ? f.traits.filter((x) => x !== t) : f.traits.length < 3 ? [...f.traits, t] : f.traits,
    }));

  const createWorld = () => {
    const w = buildWorld(form);
    setWorld(w);
    setScreen("world");
  };

  const startReading = () => {
    const ch = generateChapter({ character: form, world, index: 0, tone: form.tone, length: form.length });
    setChapters([ch]);
    setScreen("read");
  };

  const nextChapter = () => {
    const ch = generateChapter({ character: form, world, index: chapters.length, tone: form.tone, length: form.length });
    setChapters([...chapters, ch]);
    setChoice(null);
  };

  const reset = () => {
    setChapters([]);
    setWorld(null);
    setChoice(null);
    setScreen("create");
  };

  return (
    <div className="app">
      <header>
        <h1>Chương của bạn</h1>
        <nav>
          <button className={tab === "library" ? "on" : ""} onClick={() => setTab("library")}>Đọc truyện</button>
          <button className={tab === "roleplay" ? "on" : ""} onClick={() => setTab("roleplay")}>Nhập vai</button>
        </nav>
      </header>

      {tab === "library" && <Library />}

      {tab === "roleplay" && (
        <nav className="tabs">
          <button className={screen === "create" ? "on" : ""} onClick={() => setScreen("create")}>1. Tạo nhân vật</button>
          <button className={screen === "world" ? "on" : ""} disabled={!world} onClick={() => setScreen("world")}>2. Thế giới</button>
          <button className={screen === "read" ? "on" : ""} disabled={!chapters.length} onClick={() => setScreen("read")}>3. Đọc</button>
        </nav>
      )}

      {tab === "roleplay" && screen === "create" && (
        <section className="card">
          <label>Tên nhân vật
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ví dụ: Lâm Thư" />
          </label>
          <label>Tính cách (chọn tối đa 3)</label>
          <div className="chips">
            {TRAITS.map((t) => (
              <button key={t} className={form.traits.includes(t) ? "chip sel" : "chip"} onClick={() => toggleTrait(t)}>{t}</button>
            ))}
          </div>
          <label>Thể loại
            <select value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })}>
              {GENRES.map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          <label>Tông giọng
            <select value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })}>
              <option>Hài hước</option><option>Ngọt ngào</option><option>U ám</option>
            </select>
          </label>
          <label>Quá khứ của nhân vật (không bắt buộc)
            <textarea rows="3" value={form.backstory} onChange={(e) => setForm({ ...form, backstory: e.target.value })} />
          </label>
          <label>Độ dài chương: {form.length} chữ
            <input type="range" min="800" max="4000" step="200" value={form.length} onChange={(e) => setForm({ ...form, length: Number(e.target.value) })} />
          </label>
          <button className="primary" disabled={!form.name.trim()} onClick={createWorld}>Sinh thế giới cho nhân vật</button>
        </section>
      )}

      {tab === "roleplay" && screen === "world" && world && (
        <section className="card">
          <h2>Thế giới của {form.name}</h2>
          <p><b>Bối cảnh:</b> {world.setting}</p>
          <p><b>Địa điểm:</b> {world.places.join(" · ")}</p>
          <p><b>Phe phái:</b> {world.factions.join(" · ")}</p>
          <p><b>Quá khứ:</b> {world.past}</p>
          <label>Chỉnh sửa bối cảnh
            <textarea rows="3" value={world.setting} onChange={(e) => setWorld({ ...world, setting: e.target.value })} />
          </label>
          <button className="primary" onClick={startReading}>Bắt đầu chương 1</button>
        </section>
      )}

      {tab === "roleplay" && screen === "read" && chapters.length > 0 && (
        <section className="card">
          {chapters.map((c, i) => (
            <article key={i} className="chapter">
              <h2>{c.title}</h2>
              {c.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
              {i === chapters.length - 1 && (
                <div className="choices">
                  <p><b>Bạn sẽ làm gì tiếp theo?</b></p>
                  {c.choices.map((ch) => (
                    <button key={ch} className={choice === ch ? "chip sel" : "chip"} onClick={() => setChoice(ch)}>{ch}</button>
                  ))}
                  <button className="primary" disabled={!choice} onClick={nextChapter}>Sang chương {chapters.length + 1}</button>
                </div>
              )}
            </article>
          ))}
          <button className="ghost" onClick={reset}>Làm lại từ đầu</button>
        </section>
      )}
    </div>
  );
}
