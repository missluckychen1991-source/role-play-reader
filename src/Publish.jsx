import { useState } from "react";
import { ErrorLine } from "./ui.jsx";

// Nút đăng / gỡ truyện của mình, hiện ở trang đọc.
export default function Publish({ store, story }) {
  const { account, community, post } = store;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!account.token) return <p className="muted">Đăng nhập ở tab Tủ truyện để đăng truyện này.</p>;

  const pending = community.mine.pending.includes(story.id);
  const live = community.mine.live.includes(story.id);
  const run = async (path, payload) => {
    setBusy(true);
    setError("");
    try {
      await post(path, payload);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="actions">
      {(pending || live) && <p className="muted" role="status">{pending ? "Đang chờ chủ app duyệt." : "Truyện đang hiện ở Cộng đồng."}</p>}
      <button className="ghost" disabled={busy} onClick={() => run("publish", { story })}>{pending || live ? "Gửi bản mới nhất" : "Đăng lên Cộng đồng"}</button>
      {(pending || live) && <button className="ghost" disabled={busy} onClick={() => run("remove", { ref: story.id })}>Gỡ truyện</button>}
      <ErrorLine error={error} />
    </div>
  );
}
