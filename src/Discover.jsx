import { Consent, Cover } from "./ui.jsx";

export default function Discover({ store, read }) {
  const { state, stories, find } = store;
  const last = state.last && find(state.last.id);
  return (
    <>
      {last && (
        <button className="card continue" onClick={() => read(last.id, state.last.chapter)}>
          <span className="meta">Tiếp tục đọc</span>
          <span className="title">{last.title}</span>
          <span className="muted">{last.chapters[state.last.chapter]?.title}</span>
        </button>
      )}
      <h2>Khám phá</h2>
      <div className="shelf">
        {stories.filter((s) => s.source !== "community").map((s) => <Cover key={s.id} story={s} onClick={() => read(s.id)} />)}
      </div>
      <h2>Cộng đồng</h2>
      {!store.community.stories.length && <p className="muted">Chưa có truyện nào được đăng.</p>}
      {!!store.community.stories.length && !state.adult && <div className="card"><Consent store={store} /></div>}
      {state.adult && (
        <div className="shelf">
          {store.community.stories.map((s) => <Cover key={s.id} story={s} onClick={() => read(s.id)} />)}
        </div>
      )}
    </>
  );
}
