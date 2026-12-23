import { AI_URL } from "./config.js";

export async function call(path, payload) {
  let res;
  try {
    res = await fetch(`${AI_URL}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Không kết nối được server. Kiểm tra mạng rồi thử lại.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Server lỗi (${res.status}).`), { status: res.status });
  return data;
}

export const ai = (route, payload) => call(route, { ...payload, adult: true });
