import Account from "./Account.jsx";
import Review from "./Review.jsx";
import { Chips, Cover, Field } from "./ui.jsx";

const TASTES = ["Nữ cường", "Mưu kế", "Hài hước", "Ngọt sủng", "Ngược", "Cổ đại", "Hiện đại", "Giả tưởng"];

export default function Shelf({ store, read }) {
  const { state, set, stories } = store;
  const followed = stories.filter((s) => s.source === "mine" || state.following.includes(s.id));
  const put = (patch) => set((s) => ({ taste: { ...s.taste, ...patch } }));
  return (
    <>
      <h2>Tủ truyện</h2>
      <Account store={store} />
      {store.account.admin && <Review store={store} read={read} />}
      {!followed.length && <p className="muted">Chưa có truyện. Bấm Theo dõi khi đang đọc, hoặc tạo truyện ở tab Xào nấu.</p>}
      <div className="shelf">
        {followed.map((s) => <Cover key={s.id} story={s} onClick={() => read(s.id)} />)}
      </div>
      <section className="card">
        <h3>Gu đọc truyện của bạn</h3>
        <Chips multi options={TASTES} value={state.taste.genres} onChange={(genres) => put({ genres })} />
        <Field area max={500} label="Ghi chú thêm" value={state.taste.note} onChange={(note) => put({ note })} />
        <span className="muted">{store.account.token ? "Lưu theo tài khoản của bạn." : "Lưu trên trình duyệt này."}</span>
      </section>
    </>
  );
}
