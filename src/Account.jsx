import { useState } from "react";
import { Consent, ErrorLine, Field } from "./ui.jsx";

export default function Account({ store }) {
  const { state, account, sync, signIn, signOut } = store;
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (job) => {
    setBusy(true);
    setError("");
    try {
      await job();
      setPassword("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (account.token)
    return (
      <section className="card">
        <h3>Tài khoản: {account.name}{account.admin ? " (chủ app)" : ""}</h3>
        <p className="muted" role="status">{sync || "Truyện được lưu theo tài khoản, đăng nhập máy khác vẫn thấy."}</p>
        <ErrorLine error={error} />
        <button className="ghost" disabled={busy} onClick={() => run(signOut)}>Đăng xuất</button>
      </section>
    );

  const ready = name.trim() && password && !busy;
  return (
    <form className="card" onSubmit={(e) => { e.preventDefault(); if (ready) run(() => signIn("login", name, password)); }}>
      <h3>Đăng nhập để lưu và đăng truyện</h3>
      <Field label="Tên đăng nhập (chữ không dấu, số)" value={name} onChange={setName} max={24} />
      <Field label="Mật khẩu (ít nhất 8 ký tự)" type="password" value={password} onChange={setPassword} max={100} />
      <Consent store={store} />
      <p className="muted">Chưa có cách lấy lại mật khẩu, nên hãy ghi lại cẩn thận. Đừng dùng tên thật.</p>
      <ErrorLine error={error || sync} />
      <button className="primary" disabled={!ready}>Đăng nhập</button>
      <button type="button" className="ghost" disabled={!ready || !state.adult} onClick={() => run(() => signIn("register", name, password))}>Tạo tài khoản mới</button>
    </form>
  );
}
