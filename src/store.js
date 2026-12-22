import { useEffect, useState } from "react";
import { SYSTEM_STORIES } from "./library.js";

const KEY = "role-play-reader:v2";
const EMPTY = { mine: [], following: [], last: null, night: false, adult: false, rpg: {}, taste: { genres: [], note: "" } };

function load() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return EMPTY;
  }
}

export function useStore() {
  const [state, setState] = useState(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* bộ nhớ đầy hoặc bị chặn: app vẫn chạy, chỉ không lưu */
    }
  }, [state]);

  const stories = [...state.mine, ...SYSTEM_STORIES];
  const set = (patch) => setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  const saveStory = (story) =>
    set((s) => ({
      mine: [story, ...s.mine.filter((x) => x.id !== story.id)],
      following: s.following.includes(story.id) ? s.following : [story.id, ...s.following],
    }));
  return { state, set, stories, saveStory, find: (id) => stories.find((s) => s.id === id) };
}

export const newId = () => "mine-" + Date.now().toString(36);
