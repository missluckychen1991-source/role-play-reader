import { useState } from "react";
import { useStore } from "./store.js";
import Discover from "./Discover.jsx";
import Mixer from "./Mixer.jsx";
import Reader from "./Reader.jsx";
import Rpg from "./Rpg.jsx";
import Shelf from "./Shelf.jsx";
import "./App.css";

const TABS = ["Khám phá", "Xào nấu", "Đọc", "Nhập vai", "Tủ truyện"];

export default function App() {
  const store = useStore();
  const [tab, setTab] = useState("Khám phá");
  const [at, setAt] = useState(store.state.last);
  const [playing, setPlaying] = useState(null);
  const [from, setFrom] = useState("Khám phá");

  const go = (t) => {
    setTab(t);
    window.scrollTo(0, 0);
  };
  const read = (id, chapter) => {
    const saved = store.state.last?.id === id ? store.state.last.chapter : 0;
    setAt({ id, chapter: chapter ?? saved });
    if (tab !== "Đọc") setFrom(tab);
    go("Đọc");
  };
  const play = (id) => {
    setPlaying(id);
    go("Nhập vai");
  };

  return (
    <div className={tab === "Đọc" && store.state.night ? "app night" : "app"}>
      <main>
        {tab === "Khám phá" && <Discover store={store} read={read} />}
        {/* Giữ Xào nấu luôn tồn tại để không mất form đang điền */}
        <div hidden={tab !== "Xào nấu"}><Mixer store={store} read={read} play={play} /></div>
        {tab === "Đọc" && <Reader store={store} at={at} read={read} back={() => go(from)} />}
        {tab === "Nhập vai" && <Rpg store={store} id={playing} open={setPlaying} />}
        {tab === "Tủ truyện" && <Shelf store={store} read={read} />}
      </main>
      <nav className="bottom">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? "on" : ""} aria-current={t === tab ? "page" : undefined} onClick={() => go(t)}>{t}</button>
        ))}
      </nav>
    </div>
  );
}
