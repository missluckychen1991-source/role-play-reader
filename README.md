# Role-play reader (bản thử web)

Ứng dụng web để thử luồng đọc nhập vai:
1. Tạo nhân vật (tên, tối đa 3 tính cách, thể loại, tông giọng, quá khứ, độ dài chương).
2. Hệ thống sinh thế giới cho nhân vật. Có thể sửa phần bối cảnh.
3. Đọc chương, chọn hướng đi, sang chương tiếp theo.

## Lưu ý
- Bản này KHÔNG dùng AI. Chương được ghép từ mẫu có sẵn trong `src/story.js`, nên chất lượng văn còn thô.
- Khi có khoá API mô hình, thay hàm `generateChapter` bằng lời gọi mô hình.
- Dữ liệu lưu trong trình duyệt (localStorage), không đồng bộ giữa thiết bị.

## Chạy thử
```bash
npm install
npm run dev     # chạy local
npm run build   # build production
```

## AI (Gemini) qua Cloudflare Worker
1. Cloudflare → Workers & Pages → Create application → GitHub → chọn repo này. Tên Worker: `role-play-reader-ai`. Root directory: `worker`.
2. Worker → Settings → Variables and Secrets → thêm Secret `GEMINI_API_KEY`.
3. Ghi địa chỉ workers.dev vào `src/config.js`.

Giới hạn mặc định: 20 lượt mỗi IP và 200 lượt tổng mỗi ngày (sửa trong `worker/wrangler.jsonc`).
