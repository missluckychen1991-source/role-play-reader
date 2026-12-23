import { useCallback, useEffect, useRef, useState } from "react";
import { SYSTEM_STORIES } from "./library.js";
import { call } from "./api.js";

const KEY = "role-play-reader:v2";
const LOGIN = "role-play-reader:login";
const EMPTY = { owner: "", mine: [], following: [], last: null, night: false, adult: false, rpg: {}, taste: { genres: [], note: "" } };

function load(key, fallback) {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key)) };
  } catch {
    return fallback;
  }
}
function keep(key, value) {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
  } catch {
    /* bộ nhớ đầy hoặc bị chặn: app vẫn chạy, chỉ không lưu trên máy */
  }
}

const metaOf = (s) => ({ following: s.following, last: s.last, night: s.night, rpg: s.rpg, taste: s.taste });

// Gộp dữ liệu trên máy với dữ liệu trên tài khoản, không bỏ truyện nào.
function merge(local, meta, stories) {
  const mine = new Map(local.mine.map((s) => [s.id, s]));
  for (const s of stories) {
    const here = mine.get(s.id);
    if (!here || (s.updated || 0) >= (here.updated || 0)) mine.set(s.id, s);
  }
  const rpg = { ...local.rpg };
  for (const [id, save] of Object.entries(meta?.rpg || {})) if (!rpg[id] || save.turn > rpg[id].turn) rpg[id] = save;
  const tasted = local.taste.genres.length || local.taste.note;
  return {
    ...local,
    mine: [...mine.values()].sort((a, b) => (b.updated || 0) - (a.updated || 0)),
    following: [...new Set([...local.following, ...(meta?.following || [])])],
    last: local.last || meta?.last || null,
    rpg,
    taste: tasted ? local.taste : meta?.taste || local.taste,
  };
}

const NOTHING = { stories: [], mine: { pending: [], live: [] }, review: [] };

export function useStore() {
  const [state, setState] = useState(() => load(KEY, EMPTY));
  const [account, setAccount] = useState(() => load(LOGIN, { name: "", token: "", admin: false }));
  const [community, setCommunity] = useState(NOTHING);
  const [sync, setSync] = useState("");
  const [readyFor, setReadyFor] = useState("");
  const sent = useRef({ meta: "", stories: new Map() });
  const queue = useRef(Promise.resolve());
  const token = account.token;
  const ready = !!token && readyFor === token;

  useEffect(() => keep(KEY, state), [state]);
  useEffect(() => keep(LOGIN, account.token ? account : null), [account]);

  const set = useCallback((patch) => setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) })), []);

  const expired = useCallback((e) => {
    if (e.status === 401) setAccount({ name: "", token: "", admin: false });
    setSync(e.message);
  }, []);

  // Tải dữ liệu tài khoản về trước, xong mới được ghi đè lên server.
  useEffect(() => {
    sent.current = { meta: "", stories: new Map() };
    if (!token) return;
    let live = true;
    call("sync/get", { token }).then((data) => {
      if (!live) return;
      for (const s of data.stories) sent.current.stories.set(s.id, JSON.stringify(s));
      setState((s) => merge(s, data.meta, data.stories));
      setAccount((a) => ({ ...a, admin: data.admin }));
      setReadyFor(token);
    }, expired);
    return () => { live = false; };
  }, [token, expired]);

  // Gửi phần đã đổi lên server, lần lượt từng việc.
  const push = useCallback((s) => {
    const job = queue.current.then(async () => {
      for (const story of s.mine) {
        const text = JSON.stringify(story);
        if (sent.current.stories.get(story.id) === text) continue;
        await call("sync/put", { token, story });
        sent.current.stories.set(story.id, text);
      }
      const meta = metaOf(s);
      const text = JSON.stringify(meta);
      if (sent.current.meta !== text) {
        await call("sync/put", { token, meta });
        sent.current.meta = text;
      }
    });
    queue.current = job.catch(() => {});
    return job;
  }, [token]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => push(state).then(() => setSync("Đã lưu lên tài khoản."), expired), 1500);
    return () => clearTimeout(timer);
  }, [state, ready, push, expired]);

  const refresh = useCallback(() => call("community/list", { token }).then(setCommunity, () => {}), [token]);
  useEffect(() => { refresh(); }, [refresh]);

  const signIn = async (kind, name, password) => {
    const data = await call("account/" + kind, { name, password, adult: state.adult });
    // Máy đang giữ truyện của tài khoản khác thì không trộn vào tài khoản này.
    setState((s) => (s.owner && s.owner !== data.name ? { ...EMPTY, adult: s.adult, owner: data.name } : { ...s, owner: data.name }));
    setSync("");
    setAccount(data);
  };

  // Đăng xuất: lưu nốt lên tài khoản rồi mới xoá khỏi máy.
  const signOut = async () => {
    if (!ready) throw new Error("Chưa đồng bộ xong. Tải lại trang rồi đăng xuất, để không mất truyện.");
    await push(state);
    await call("account/logout", { token }).catch(() => {});
    setAccount({ name: "", token: "", admin: false });
    setState((s) => ({ ...EMPTY, adult: s.adult }));
    setSync("");
  };

  const post = async (path, payload) => {
    const data = await call("community/" + path, { token, ...payload }).catch((e) => { expired(e); throw e; });
    await refresh();
    return data;
  };

  const shared = [...community.stories, ...community.review.map((s) => ({ ...s, id: "wait-" + s.id }))];
  const stories = [...state.mine, ...SYSTEM_STORIES, ...shared];
  const saveStory = (story) =>
    set((s) => ({
      mine: [{ ...story, updated: Date.now() }, ...s.mine.filter((x) => x.id !== story.id)],
      following: s.following.includes(story.id) ? s.following : [story.id, ...s.following],
    }));
  return { state, set, stories, saveStory, find: (id) => stories.find((s) => s.id === id), account, sync, signIn, signOut, community, post };
}

export const newId = () => "mine-" + Date.now().toString(36);
