import { useState } from "react";
import { ai } from "./api.js";
import { newId } from "./store.js";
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
const PLACES = { "Cổ đại": ["Hoàng cung", "Quan trường", "Giang hồ", "Gia đình"], "Hiện đại": ["Công sở", "Trường học", "Showbiz", "Gia đình"] };
const TOTALS = ["Dưới 100 chương", "100 - 200 chương", "Tự do"];
const LENGTHS = { "Ngắn (~1.500 chữ)": 1500, "Chuẩn (~3.000 chữ)": 3000, "Dài (~5.000 chữ)": 5000 };
const STEPS = ["Văn phong", "Thể loại", "Nhân vật", "Bối cảnh", "Độ dài"];

const START = {
  style: STYLES[1], custom: "", genres: [],
  count: "1", gender: "Nữ", personality: "", looks: "", job: "", strength: "", weakness: "",
  era: "Cổ đại", country: "", dynasty: "", place: "Hoàng cung", extra: "", world: "",
  total: TOTALS[2], length: "Ngắn (~1.500 chữ)",
};

export default function Mixer({ store, read, play }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(START);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [made, setMade] = useState(null);
  const put = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const create = async () => {
    setBusy(true);
    setError("");
    try {
      const length = LENGTHS[form.length];
      const style = form.custom.trim() || form.style;
      const data = await ai("story", { ...form, style, length });
      const story = {
        id: newId(), source: "mine", title: data.title, summary: data.summary, characters: data.characters,
        setting: form.era, tags: [...(form.genres.length ? form.genres : [form.era]), form.era].slice(0, 2),
        genres: form.genres, gender: form.gender, style, total: form.total, chapterLength: length, memo: data.summary, chapters: [data.chapter],
      };
      store.saveStory(story);
      setMade(story);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (made)
    return (
      <section className="card">
        <span className="meta">Truyện mới đã lưu vào Tủ truyện</span>
        <h2>{made.title}</h2>
        <p>{made.summary}</p>
        {made.characters.map((c) => <p key={c.name}><b>{c.name}</b>, {c.origin}. {c.bio}</p>)}
        <button className="primary" onClick={() => read(made.id, 0)}>Đọc Chương 1</button>
        <button className="ghost" onClick={() => play(made.id)}>Nhập vai truyện này</button>
        <button className="ghost" onClick={() => { setMade(null); setStep(0); }}>Tạo truyện khác</button>
      </section>
    );

  return (
    <>
      <h2>Xào nấu truyện</h2>
      <div className="steps">
        {STEPS.map((s, i) => (
          <button key={s} className={i === step ? "on" : ""} onClick={() => setStep(i)}>{i + 1}. {s}</button>
        ))}
      </div>
      <section className="card">
        {step === 0 && (
          <>
            <Chips options={STYLES} value={form.custom ? "" : form.style} onChange={(v) => setForm({ ...form, style: v, custom: "" })} />
            <Field label="Hoặc tự mô tả văn phong" value={form.custom} onChange={put("custom")} placeholder="Ví dụ: câu ngắn, hài khô, tả cảnh ít" />
          </>
        )}
        {step === 1 && <Chips multi options={GENRES} value={form.genres} onChange={put("genres")} />}
        {step === 2 && (
          <>
            <label>Số nhân vật chính</label>
            <Chips options={["1", "2", "3"]} value={form.count} onChange={put("count")} />
            <label>Giới tính</label>
            <Chips options={["Nữ", "Nam", "Nữ và nam", "Nam và nam", "Khác"]} value={form.gender} onChange={put("gender")} />
            <Field label="Tính cách" value={form.personality} onChange={put("personality")} />
            <Field label="Ngoại hình" value={form.looks} onChange={put("looks")} />
            <Field label="Nghề nghiệp / thân phận" value={form.job} onChange={put("job")} />
            <Field label="Điểm mạnh" value={form.strength} onChange={put("strength")} />
            <Field label="Điểm yếu" value={form.weakness} onChange={put("weakness")} />
          </>
        )}
        {step === 3 && (
          <>
            <Chips options={["Cổ đại", "Hiện đại", "Giả tưởng"]} value={form.era} onChange={(v) => setForm({ ...form, era: v, place: PLACES[v]?.[0] || "" })} />
            {PLACES[form.era] ? (
              <>
                <Field label="Quốc gia" value={form.country} onChange={put("country")} />
                {form.era === "Cổ đại" && <Field label="Triều đại" value={form.dynasty} onChange={put("dynasty")} />}
                <label>Bối cảnh chính</label>
                <Chips options={PLACES[form.era]} value={form.place} onChange={put("place")} />
                <Field area max={800} label="Nội dung bổ sung" value={form.extra} onChange={put("extra")} />
              </>
            ) : (
              <Field area max={1200} label="Thế giới giả tưởng của bạn" value={form.world} onChange={put("world")} />
            )}
          </>
        )}
        {step === 4 && (
          <>
            <label>Độ dài truyện</label>
            <Chips options={TOTALS} value={form.total} onChange={put("total")} />
            <label>Độ dài mỗi chương</label>
            <Chips options={Object.keys(LENGTHS)} value={form.length} onChange={put("length")} />
            <Consent store={store} />
          </>
        )}
        <ErrorLine error={error} />
        {step < 4 ? (
          <button className="primary" onClick={() => setStep(step + 1)}>Tiếp theo</button>
        ) : (
          <button className="primary" disabled={busy || !store.state.adult} onClick={create}>
            {busy ? "Đang viết, có thể mất một phút…" : "Tạo truyện mới"}
          </button>
        )}
      </section>
    </>
  );
}
