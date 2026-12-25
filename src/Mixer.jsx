import { useState } from "react";
import { ai } from "./api.js";
import { newId } from "./store.js";
import { mergePlan, newCharacter, parseBeats } from "./plan.js";
import PlanEditor from "./PlanEditor.jsx";
import CharacterFields from "./CharacterFields.jsx";
import { Chips, Field, Consent, ErrorLine } from "./ui.jsx";

const STYLES = [
  "Cổ phong trầm tĩnh, mưu lược chậm rãi",
  "Hài hước dí dỏm, đối đáp sắc bén",
  "Tiên khí phiêu dật, giàu hình ảnh",
  "Ngọt ấm đời thường",
  "Day dứt, ngược tâm",
  "Quyền mưu khí phách, nhịp nhanh",
  "Trong trẻo, hoài niệm",
  "Hiện đại tinh tế, nhiều đối thoại",
];
const GENRES = ["Ngôn tình ngọt sủng", "3S", "Thanh xuân vườn trường", "Xuyên không", "Trọng sinh", "Đam mỹ", "Cung đấu", "Gia đấu", "Tiên hiệp", "Ngôn tình ngược", "Nữ cường", "Điền văn", "Sắc"];
const COUNTS = ["10", "20", "30", "50"];
const LENGTHS = { "Ngắn (~1.500 chữ)": 1500, "Chuẩn (~3.000 chữ)": 3000, "Dài (~5.000 chữ)": 5000 };
const PACES = ["Chậm rãi", "Vừa phải", "Nhanh, nhiều nút thắt"];
const MODES = ["Đơn giản", "Chi tiết"];

const START = {
  style: STYLES[1], custom: "", genres: [], era: "Cổ đại", plot: "", gender: "Nữ", hero: "",
  count: "20", length: "Ngắn (~1.500 chữ)", pacing: PACES[1],
  characters: [], beats: "", ending: "", world: "",
};

export default function Mixer({ store, read, play }) {
  const [mode, setMode] = useState(MODES[0]);
  const [form, setForm] = useState(START);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [madeId, setMadeId] = useState(null);
  const put = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const made = madeId && store.find(madeId);
  const detail = mode === MODES[1];
  const count = Math.min(100, Math.max(1, Math.round(Number(form.count)) || 20));

  const create = async () => {
    setBusy(true);
    setError("");
    try {
      // Chế độ đơn giản bỏ qua mọi ô chi tiết, kể cả khi đã gõ.
      const input = {
        count,
        pacing: form.pacing,
        characters: detail ? form.characters.filter((c) => c.name.trim()) : [],
        beats: detail ? parseBeats(form.beats, count) : [],
        ending: detail ? form.ending.trim() : "",
        world: detail ? form.world.trim() : "",
      };
      const style = form.custom.trim() || form.style;
      const length = LENGTHS[form.length];
      const data = await ai("outline", {
        style, length, ...input, era: form.era, genres: form.genres, plot: form.plot, gender: form.gender, hero: form.hero,
        beats: Array.from(input.beats, (beat, i) => beat && { n: i + 1, beat }).filter(Boolean),
      });
      const plan = mergePlan(data, input);
      const story = {
        id: newId(), source: "mine", title: data.title, summary: data.summary, characters: plan.characters, plan,
        setting: form.era, tags: [...(form.genres.length ? form.genres : [form.era]), form.era].slice(0, 2),
        genres: form.genres, gender: form.gender, style, total: `${count} chương`, chapterLength: length, memo: "", chapters: [],
      };
      store.saveStory(story);
      setMadeId(story.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (made)
    return (
      <>
        <h2>Dàn ý: {made.title}</h2>
        <p className="muted">Đã lưu vào Tủ truyện. Xem và sửa dàn ý trước, rồi cho AI viết từng chương.</p>
        <PlanEditor key={made.id} store={store} story={made} />
        <section className="card">
          <button className="primary" onClick={() => { read(made.id, 0); setMadeId(null); }}>Sang trang viết chương</button>
          <button className="ghost" onClick={() => play(made.id)}>Nhập vai truyện này</button>
          <button className="ghost" onClick={() => setMadeId(null)}>Tạo truyện khác</button>
        </section>
      </>
    );

  const characters = form.characters;
  return (
    <>
      <h2>Xào nấu truyện</h2>
      <Chips options={MODES} value={mode} onChange={setMode} />
      <p className="muted">{detail ? "Ghi phần bạn muốn tự quyết. Ô nào để trống, AI tự điền." : "Chọn vài mục cơ bản, AI tự lên nhân vật và dàn ý từng chương."}</p>
      <section className="card">
        <label>Phong cách truyện</label>
        <Chips options={STYLES} value={form.custom ? "" : form.style} onChange={(v) => setForm({ ...form, style: v, custom: "" })} />
        <Field label="Hoặc tự mô tả văn phong" value={form.custom} onChange={put("custom")} placeholder="Ví dụ: câu ngắn, hài khô, tả cảnh ít" />
        <label>Thể loại</label>
        <Chips multi options={GENRES} value={form.genres} onChange={put("genres")} />
        <label>Bối cảnh</label>
        <Chips options={["Cổ đại", "Hiện đại", "Giả tưởng"]} value={form.era} onChange={put("era")} />
        <Field area max={1500} label="Cốt truyện cơ bản" value={form.plot} onChange={put("plot")} placeholder="Vài câu là đủ. Để trống thì AI tự nghĩ." />
      </section>
      <section className="card">
        <label>Nhân vật chính</label>
        <Chips options={["Nữ", "Nam", "Nữ và nam", "Nam và nam", "Khác"]} value={form.gender} onChange={put("gender")} />
        <Field area max={500} label="Mô tả ngắn" value={form.hero} onChange={put("hero")} placeholder="Ví dụ: nữ y sĩ 24 tuổi, lạnh ngoài nóng trong" />
      </section>
      <section className="card">
        <label>Số chương</label>
        <Chips options={COUNTS} value={form.count} onChange={put("count")} />
        <Field label="Hoặc nhập số khác (tối đa 100)" type="number" value={form.count} onChange={put("count")} max={3} />
        <label>Số chữ mỗi chương</label>
        <Chips options={Object.keys(LENGTHS)} value={form.length} onChange={put("length")} />
        <label>Tiết tấu</label>
        <Chips options={PACES} value={form.pacing} onChange={put("pacing")} />
      </section>
      {detail && (
        <section className="card">
          <h3>Nhân vật chi tiết</h3>
          {characters.map((c, i) => (
            <CharacterFields key={i} value={c}
              onChange={(next) => put("characters")(characters.map((x, j) => (j === i ? next : x)))}
              onRemove={() => put("characters")(characters.filter((_, j) => j !== i))} />
          ))}
          {characters.length < 12 && <button className="ghost" onClick={() => put("characters")([...characters, newCharacter()])}>Thêm nhân vật</button>}
          <Field area max={1500} label="Thế giới, quy tắc của truyện" value={form.world} onChange={put("world")} />
          <Field area max={15000} label="Cốt truyện theo chương" value={form.beats} onChange={put("beats")}
            placeholder={"Mỗi dòng một chương, ví dụ:\n1. Nàng bị đày xuống ngự trù\n5. Hai người chạm mặt lần đầu"} />
          <Field area max={600} label="Kết cục mong muốn" value={form.ending} onChange={put("ending")} />
        </section>
      )}
      <section className="card">
        <Consent store={store} />
        <ErrorLine error={error} />
        <button className="primary" disabled={busy || !store.state.adult} onClick={create}>
          {busy ? "Đang lên dàn ý, có thể mất một phút…" : "Lên dàn ý"}
        </button>
      </section>
    </>
  );
}
