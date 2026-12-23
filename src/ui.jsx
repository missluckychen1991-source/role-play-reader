import { coverArt } from "./art.js";

export function Chips({ options, value, onChange, multi }) {
  const on = (o) => (multi ? value.includes(o) : value === o);
  const pick = (o) => onChange(multi ? (on(o) ? value.filter((x) => x !== o) : [...value, o]) : o);
  return (
    <div className="chips">
      {options.map((o) => (
        <button type="button" key={o} className={on(o) ? "chip sel" : "chip"} aria-pressed={on(o)} onClick={() => pick(o)}>{o}</button>
      ))}
    </div>
  );
}

export function Field({ label, value, onChange, area, placeholder, type, max = 200 }) {
  const Tag = area ? "textarea" : "input";
  return (
    <label>{label}
      <Tag type={type} rows={area ? 3 : undefined} maxLength={max} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Cover({ story, onClick, progress }) {
  return (
    <button className="book" onClick={onClick}>
      <span className="cover">
        <img src={coverArt(story)} alt="" loading="lazy" />
        <span>{story.title}</span>
      </span>
      <span className="meta">{story.tags.slice(0, 2).join(" · ")}</span>
      {progress > 0 && <span className="bar" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><i style={{ width: progress + "%" }} /></span>}
    </button>
  );
}

// Lần đầu dùng AI: xác nhận tuổi và cách Google dùng dữ liệu.
export function Consent({ store }) {
  if (store.state.adult) return null;
  return (
    <label className="check">
      <input type="checkbox" onChange={(e) => store.set({ adult: e.target.checked })} />
      Tôi đủ 18 tuổi. Truyện AI do Google Gemini viết; Google có thể dùng và xem những gì tôi nhập, nên tôi không nhập thông tin cá nhân.
    </label>
  );
}

export const ErrorLine = ({ error }) => error && <p className="error" role="alert">{error}</p>;
