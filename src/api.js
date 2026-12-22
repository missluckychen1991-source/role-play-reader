import { AI_URL } from "./config.js";

export async function ai(route, payload) {
  let res;
  try {
    res = await fetch(`${AI_URL}/${route}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, adult: true }),
    });
  } catch {
    throw new Error("Không kết nối được server AI. Kiểm tra mạng rồi thử lại.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Server AI lỗi (${res.status}).`);
  return data;
}
