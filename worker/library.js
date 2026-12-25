// Tài khoản, lưu truyện và truyện cộng đồng. Tất cả nằm trong một Durable Object (cơ sở dữ liệu của Cloudflare).
const NAME = /^[a-z0-9_.]{3,24}$/;
const DAY = 86400000;
const MAX_STORY = 1_500_000;
const ARTS = ["", "co-cung", "gia-dau", "giang-ho", "tien-hiep", "thanh-xuan"];

const clip = (v, n) => String(v ?? "").slice(0, n);
const words = (v, n) => (Array.isArray(v) ? v : []).slice(0, n).map((x) => clip(x, 40));
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const sha = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const random = () => hex(crypto.getRandomValues(new Uint8Array(24)));
const today = () => new Date().toISOString().slice(0, 10);

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256));
}

// Chỉ giữ những trường app cần trước khi cho người khác đọc.
export function publicStory(s) {
  const chapters = (Array.isArray(s?.chapters) ? s.chapters : []).slice(0, 300).map((c) => ({
    title: clip(c?.title, 200),
    paragraphs: (Array.isArray(c?.paragraphs) ? c.paragraphs : []).slice(0, 500).map((p) => clip(p, 5000)),
  }));
  if (!clip(s?.title, 1) || !chapters.length || !chapters[0].paragraphs.length) return null;
  return {
    title: clip(s.title, 120), summary: clip(s.summary, 1500), memo: clip(s.memo, 1500), style: clip(s.style, 200),
    setting: ["Cổ đại", "Hiện đại"].includes(s.setting) ? s.setting : "Giả tưởng",
    art: ARTS.includes(s.art) ? s.art : "", gender: clip(s.gender, 20),
    tags: words(s.tags, 2), genres: words(s.genres, 13), chapterLength: Number(s.chapterLength) || 1500,
    characters: (Array.isArray(s.characters) ? s.characters : []).slice(0, 12).map((c) => ({ name: clip(c?.name, 60), role: clip(c?.role, 80), origin: clip(c?.origin, 150), bio: clip(c?.bio, 500) })),
    chapters,
  };
}

export class Library {
  constructor(ctx, env) {
    this.db = ctx.storage;
    this.env = env;
  }

  async fetch(request) {
    const { path, body, ip } = await request.json();
    const [status, data] = await this.handle(path, body, ip);
    return Response.json(data, { status });
  }

  isAdmin(name) {
    return !!this.env.ADMIN_USER && name === this.env.ADMIN_USER.trim().toLowerCase();
  }

  // Đếm số lần trong ngày để chặn dò mật khẩu và tạo tài khoản hàng loạt.
  async count(key) {
    const v = await this.db.get("limit:" + key);
    return v?.day === today() ? v.n : 0;
  }
  async bump(key) {
    await this.db.put("limit:" + key, { day: today(), n: (await this.count(key)) + 1 });
  }

  async session(name) {
    const token = random();
    await this.db.put("session:" + (await sha(token)), { name, until: Date.now() + 90 * DAY });
    return [200, { name, token, admin: this.isAdmin(name) }];
  }

  async who(token) {
    const s = token && (await this.db.get("session:" + (await sha(String(token)))));
    return s && s.until > Date.now() ? s.name : null;
  }

  async handle(path, body, ip) {
    const fail = (status, error) => [status, { error }];
    const name = String(body.name || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (path === "account/register") {
      if (body.adult !== true) return fail(403, "Cần xác nhận đủ 18 tuổi.");
      if (!NAME.test(name)) return fail(400, "Tên đăng nhập gồm 3 đến 24 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới.");
      if (password.length < 8 || password.length > 100) return fail(400, "Mật khẩu cần ít nhất 8 ký tự.");
      if ((await this.count("new:" + ip)) >= 5) return fail(429, "Hôm nay tạo quá nhiều tài khoản, mai thử lại.");
      const salt = random();
      const hash = await hashPassword(password, salt);
      if (await this.db.get("user:" + name)) return fail(409, "Tên này đã có người dùng.");
      await this.db.put("user:" + name, { salt, hash });
      await this.bump("new:" + ip);
      return this.session(name);
    }

    if (path === "account/login") {
      const tries = `login:${name}:${ip}`;
      if ((await this.count(tries)) >= 10) return fail(429, "Sai quá nhiều lần, mai thử lại.");
      const user = NAME.test(name) && (await this.db.get("user:" + name));
      if (!user || (await hashPassword(password, user.salt)) !== user.hash) {
        await this.bump(tries);
        return fail(401, "Sai tên đăng nhập hoặc mật khẩu.");
      }
      return this.session(name);
    }

    const me = await this.who(body.token);

    if (path === "community/list") {
      const pick = async (prefix) => [...(await this.db.list({ prefix })).values()].sort((a, b) => b.at - a.at).slice(0, 50);
      const every = [...(await this.db.list({ prefix: "pub:" })).values()];
      const all = await pick("pub:");
      const waiting = await this.db.list({ prefix: "pend:" });
      const mine = me ? { pending: [...waiting.values()].filter((s) => s.author === me).map((s) => s.ref), live: every.filter((s) => s.author === me).map((s) => s.ref) } : { pending: [], live: [] };
      return [200, { stories: all, mine, review: me && this.isAdmin(me) ? await pick("pend:") : [] }];
    }

    if (!me) return fail(401, "Phiên đăng nhập đã hết, bạn đăng nhập lại nhé.");

    if (path === "account/logout") {
      await this.db.delete("session:" + (await sha(String(body.token))));
      return [200, {}];
    }

    if (path === "sync/get") {
      const stories = [...(await this.db.list({ prefix: `story:${me}:` })).values()];
      return [200, { meta: (await this.db.get("meta:" + me)) || null, stories, admin: this.isAdmin(me) }];
    }

    if (path === "sync/put") {
      if (body.meta) {
        if (JSON.stringify(body.meta).length > MAX_STORY) return fail(413, "Dữ liệu quá lớn để lưu.");
        await this.db.put("meta:" + me, body.meta);
      }
      if (body.story) {
        const key = `story:${me}:${clip(body.story.id, 60)}`;
        if (JSON.stringify(body.story).length > MAX_STORY) return fail(413, "Truyện này quá dài để lưu.");
        if (!(await this.db.get(key)) && (await this.db.list({ prefix: `story:${me}:` })).size >= 200) return fail(413, "Tủ truyện đã đầy (200 truyện).");
        await this.db.put(key, body.story);
      }
      return [200, {}];
    }

    // Đăng truyện: nằm chờ cho đến khi chủ app duyệt.
    if (path === "community/publish") {
      const story = publicStory(body.story);
      const ref = clip(body.story?.id, 60);
      if (!story || !ref) return fail(400, "Truyện chưa đủ nội dung để đăng.");
      if (JSON.stringify(story).length > MAX_STORY) return fail(413, "Truyện này quá dài để đăng.");
      if ((await this.count("pub:" + me)) >= 10) return fail(429, "Hôm nay đăng quá nhiều, mai thử lại.");
      await this.bump("pub:" + me);
      const post = { ...story, id: `pub-${me}-${ref}`, ref, author: me, source: "community", at: Date.now() };
      // Chủ app đăng thì hiện ngay.
      await this.db.put(`${this.isAdmin(me) ? "pub" : "pend"}:${me}:${ref}`, post);
      return [200, { live: this.isAdmin(me) }];
    }

    if (path === "community/remove") {
      const key = `${me}:${clip(body.ref, 60)}`;
      await this.db.delete("pend:" + key);
      await this.db.delete("pub:" + key);
      return [200, {}];
    }

    if (path === "community/review") {
      if (!this.isAdmin(me)) return fail(403, "Chỉ chủ app được duyệt truyện.");
      const key = `${clip(body.author, 24)}:${clip(body.ref, 60)}`;
      const post = await this.db.get("pend:" + key);
      if (body.approve) {
        if (!post) return fail(404, "Không còn truyện này trong hàng chờ.");
        // Duyệt đúng bản đã đọc: tác giả gửi bản mới thì phải xem lại.
        if (post.at !== body.at) return fail(409, "Tác giả vừa gửi bản mới, hãy đọc lại rồi duyệt.");
        await this.db.put("pub:" + key, post);
      } else await this.db.delete("pub:" + key);
      await this.db.delete("pend:" + key);
      return [200, {}];
    }

    return fail(404, "Không có đường dẫn này.");
  }
}
