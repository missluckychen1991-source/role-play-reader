// Tranh thuỷ mặc lấy từ app Mực & Mộng của chủ dự án. Muốn thêm tranh: bỏ file vào src/assets/art/ rồi thêm vào đây.
import coCung from "./assets/art/co-cung.jpg";
import giaDau from "./assets/art/gia-dau.jpg";
import giangHo from "./assets/art/giang-ho.jpg";
import tienHiep from "./assets/art/tien-hiep.jpg";
import thanhXuan from "./assets/art/thanh-xuan.jpg";
import lady from "./assets/art/lady.jpg";
import young from "./assets/art/young.jpg";
import wuxia from "./assets/art/wuxia.jpg";

// Chọn cố định theo tên, để mỗi truyện luôn giữ một bức tranh.
const pick = (list, key) => list[[...key].reduce((n, c) => n + c.codePointAt(0), 0) % list.length];

const COVERS = { "Cổ đại": [coCung, giaDau, giangHo], "Hiện đại": [thanhXuan] };

const BY_NAME = { "co-cung": coCung, "gia-dau": giaDau, "giang-ho": giangHo, "tien-hiep": tienHiep, "thanh-xuan": thanhXuan };

export const coverArt = (story) => BY_NAME[story.art] || pick(COVERS[story.setting] || [tienHiep, giangHo], story.title);

// Chân dung hiện chỉ có nữ, cổ trang. Truyện hiện đại hoặc có nhân vật nam thì dùng tranh cảnh.
export function portraitArt(story, who) {
  if (story.setting === "Hiện đại" || (story.gender && story.gender !== "Nữ")) return coverArt(story);
  if (/kiếm|giang hồ|hiệp|hoa tiêu/i.test(who.origin)) return wuxia;
  return pick([lady, young], who.name);
}
