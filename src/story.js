// Sinh thế giới và chương truyện từ mẫu có sẵn.
// Đây là bản không cần AI: chỉ ghép các mẫu theo lựa chọn của người đọc.
// Khi có khoá API, thay hàm generateChapter bằng lời gọi mô hình.

export const TRAITS = ["Kiên định", "Ít nói", "Tinh tế", "Bướng bỉnh", "Hài hước", "Mưu lược", "Nhân hậu", "Cẩn trọng"];
export const GENRES = ["Cung đấu", "Mưu kế", "Học đường", "Huyền huyễn"];

const PLACES = {
  "Cung đấu": ["Hoàng cung phía Bắc", "Ngự hoa viên", "Tẩm điện của Thái hậu"],
  "Mưu kế": ["Kinh thành đang chia rẽ", "Phủ Thừa tướng", "Quán trà ven sông"],
  "Học đường": ["Học viện ven hồ", "Thư viện cổ", "Sân tập đêm"],
  "Huyền huyễn": ["Thành linh khí", "Rừng tiên đã cạn", "Đền thờ bên vực"],
};

const CONFLICTS = [
  "một bức thư bị giấu đi đã lộ ra âm mưu của gia tộc",
  "người thân tin cậy nhất bất ngờ đứng về phía đối lập",
  "một lần thất bại khiến cả kế hoạch đổ vỡ",
  "một lời hứa cũ buộc nhân vật phải chọn giữa tình và nghĩa",
];

const TONES = {
  "Hài hước": "Nàng cười khẽ, tự nhủ rằng chuyện này chẳng khó hơn việc dỗ một con mèo giận.",
  "Ngọt ngào": "Trong lòng nàng dâng lên một cảm giác ấm áp mà nàng chưa dám gọi tên.",
  "U ám": "Gió lạnh lùa qua khe cửa, và nàng biết mọi thứ sắp thay đổi.",
};

export function buildWorld({ name, traits, genre, backstory }) {
  const places = PLACES[genre] || PLACES["Mưu kế"];
  return {
    setting: `${places[0]}. Nơi ${name} đặt chân đến với ${traits.join(", ").toLowerCase() || "một tính cách riêng"}.`,
    places,
    factions: ["Gia tộc đang nắm quyền", "Phe thân cận với nhân vật chính", "Một thế lực đứng ngoài quan sát"],
    past: backstory || `${name} từng thất bại một lần lớn và học được rằng kế hoạch đẹp chưa chắc thành công.`,
  };
}

export function generateChapter({ character, world, index, tone, length }) {
  const place = world.places[index % world.places.length];
  const conflict = CONFLICTS[index % CONFLICTS.length];
  const toneLine = TONES[tone] || "";
  const paras = [
    `Chương ${index + 1}. ${place}. ${character.name} bước vào, mang theo bài học từ ${world.past.toLowerCase()}`,
    `Hôm ấy, ${conflict}. ${character.name} không vội hành động. Nàng quan sát, ghi nhớ từng chi tiết nhỏ.`,
    toneLine,
    `Nàng quyết định thử một nước đi mới. Có thể sẽ sai, nhưng lần này nàng đã chuẩn bị để học từ kết quả.`,
    `Khi màn đêm buông xuống, ${character.name} nhận ra điều quan trọng nhất: sức mạnh không nằm ở việc không bao giờ thua, mà ở việc đứng dậy sau mỗi lần thua.`,
  ].filter(Boolean);
  const choices = [
    "Theo đuổi manh mối trong thư viện",
    "Gặp người thân cận để hỏi thẳng",
    "Im lặng chờ thời cơ",
  ];
  return { title: `Chương ${index + 1}`, length, paragraphs: paras, choices };
}
