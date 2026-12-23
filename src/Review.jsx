import { useState } from "react";
import { ErrorLine } from "./ui.jsx";

// Chỉ chủ app thấy: đọc rồi duyệt truyện người khác gửi.
export default function Review({ store, read }) {
  const { community, post } = store;
  const [error, setError] = useState("");
  const decide = (s, approve) => post("review", { author: s.author, ref: s.ref, at: s.at, approve }).then(() => setError(""), (e) => setError(e.message));
  return (
    <section className="card">
      <h3>Truyện chờ duyệt</h3>
      {!community.review.length && <p className="muted">Không có truyện nào đang chờ.</p>}
      {community.review.map((s) => (
        <div className="actions" key={s.id}>
          <b>{s.title}</b>
          <span className="muted">Người gửi: {s.author}</span>
          <button className="ghost" onClick={() => read("wait-" + s.id, 0)}>Đọc</button>
          <button className="primary" onClick={() => decide(s, true)}>Duyệt</button>
          <button className="ghost" onClick={() => decide(s, false)}>Từ chối</button>
        </div>
      ))}
      <ErrorLine error={error} />
    </section>
  );
}
