import { Cover } from "./ui.jsx";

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
        {stories.map((s) => <Cover key={s.id} story={s} onClick={() => read(s.id)} />)}
      </div>
    </>
  );
}
