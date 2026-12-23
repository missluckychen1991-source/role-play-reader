import { useState } from "react";
import { ai } from "./api.js";
import Portrait from "./Portrait.jsx";
import { Consent, Cover, ErrorLine } from "./ui.jsx";

const STATS = { muuTri: "Mưu trí", miLuc: "Mị lực", tamCo: "Tâm cơ", thienCam: "Thiện cảm" };
const FILTERS = ["Tự xào nấu", "Cộng đồng", "Hệ thống"];
const fresh = () => ({ turn: 0, stats: { muuTri: 50, miLuc: 50, tamCo: 50, thienCam: 50 }, summary: "", narrative: "", choices: [] });
const percent = (save) => (save ? Math.min(100, save.turn * 10) : 0);

export default function Rpg({ store, id, open }) {
  const { state, set, stories, find } = store;
  const [filter, setFilter] = useState("Hệ thống");
  const [more, setMore] = useState(false);
  const [guide, setGuide] = useState(true);
  const [hero, setHero] = useState(0);
  const [own, setOwn] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const story = id && find(id);

  if (!story) {
    const list = stories
      .filter((s) => (filter === "Tự xào nấu" ? s.source === "mine" : filter === "Hệ thống" ? s.source === "system" : filter === "Cộng đồng" && state.adult && s.source === "community" && !s.id.startsWith("wait-")))
      .sort((a, b) => percent(state.rpg[b.id]) - percent(state.rpg[a.id]));
    return (
      <>
        <h2>Nhập vai</h2>
        <section className="card">
          <button className="link" aria-expanded={guide} onClick={() => setGuide(!guide)}>Cách chơi {guide ? "(đóng)" : "(mở)"}</button>
          {guide && <ol><li>Chọn cốt truyện.</li><li>Hóa thân nhân vật.</li><li>Quyết định tình huống và thay đổi kết cục.</li></ol>}
        </section>
        <div className="chips">
          {FILTERS.map((f) => <button key={f} className={f === filter ? "chip sel" : "chip"} onClick={() => { setFilter(f); setMore(false); }}>{f}</button>)}
        </div>
        {filter === "Cộng đồng" && !state.adult && <Consent store={store} />}
        {!list.length && <p className="muted">{filter === "Cộng đồng" ? "Chưa có truyện cộng đồng." : "Bạn chưa tạo truyện nào. Sang tab Xào nấu để tạo."}</p>}
        <div className="shelf">
          {(more ? list : list.slice(0, 3)).map((s) => <Cover key={s.id} story={s} progress={percent(state.rpg[s.id])} onClick={() => { setHero(0); setError(""); open(s.id); }} />)}
        </div>
        {!more && list.length > 3 && <button className="ghost" onClick={() => setMore(true)}>Xem thêm cốt truyện</button>}
      </>
    );
  }

  const save = state.rpg[story.id] || fresh();
  const who = story.characters[save.turn ? save.hero : hero] || story.characters[0];

  const act = async (action) => {
    setBusy(true);
    setError("");
    try {
      const data = await ai("rpg", {
        title: story.title, style: story.style, genres: story.genres || story.tags, character: who,
        story: story.summary, memo: save.summary, last: save.narrative.slice(-3000),
        stats: save.stats, turn: save.turn + 1, action,
      });
      const stats = Object.fromEntries(Object.keys(STATS).map((k) => [k, Math.max(0, Math.min(100, save.stats[k] + (action ? data.delta[k] : 0)))]));
      set((s) => ({ rpg: { ...s.rpg, [story.id]: { turn: save.turn + 1, hero: save.turn ? save.hero : hero, stats, summary: data.summary, narrative: data.narrative, choices: data.choices } } }));
      setOwn("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const restart = () => set((s) => ({ rpg: Object.fromEntries(Object.entries(s.rpg).filter(([k]) => k !== story.id)) }));

  return (
    <>
      <button className="ghost" onClick={() => open(null)}>Danh sách cốt truyện</button>
      <h2>{story.title}</h2>
      <section className="card">
        <div className="who">
          <Portrait story={story} who={who} />
          <div>
            <h3>{who.name}</h3>
            <p className="meta">{who.origin}</p>
            <p>{who.bio}</p>
          </div>
        </div>
        <dl className="stats">
          {Object.entries(STATS).map(([k, label]) => (
            <div key={k}><dt>{label}</dt><dd>{save.stats[k]}<span className="bar"><i style={{ width: save.stats[k] + "%" }} /></span></dd></div>
          ))}
        </dl>
        {!save.turn && story.characters.length > 1 && (
          <div className="chips">
            {story.characters.map((c, i) => <button key={c.name} className={i === hero ? "chip sel" : "chip"} onClick={() => setHero(i)}>{c.name}</button>)}
          </div>
        )}
      </section>
      <section className="card">
        <span className="meta">Cốt truyện hiện tại</span>
        <p>{save.summary || story.summary}</p>
      </section>
      <section className="card">
        <Consent store={store} />
        {save.turn ? (
          <>
            <span className="meta">Tình huống, lượt {save.turn}</span>
            <div className="prose">{save.narrative.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>
            {save.choices.map((c) => <button key={c} className="choice" disabled={busy || !state.adult} onClick={() => act(c)}>{c}</button>)}
            <label>Hoặc tự viết hành động
              <input value={own} maxLength={200} onChange={(e) => setOwn(e.target.value)} />
            </label>
            <button className="primary" disabled={busy || !state.adult || !own.trim()} onClick={() => act(own.trim())}>Làm theo cách của tôi</button>
          </>
        ) : (
          <button className="primary" disabled={busy || !state.adult} onClick={() => act("")}>Bắt đầu nhập vai</button>
        )}
        {busy && <p className="muted" role="status">Đang viết diễn biến…</p>}
        <ErrorLine error={error} />
      </section>
      {save.turn > 0 && <button className="ghost" disabled={busy} onClick={restart}>Chơi lại từ đầu</button>}
    </>
  );
}
