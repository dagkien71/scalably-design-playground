# Scalably Design Playground

AI-native interactive design studio and component playground for Scalably product interfaces.

---

## 🚀 Quick Start (1 Lệnh Duy Nhất)

Sau khi kéo source về (`git clone` hoặc `git pull`), bạn chỉ cần chạy **DUY NHẤT 1 LỆNH**:

```bash
npm install
npm start
```

### ⚙️ Cơ chế khởi động hợp nhất (`scripts/start.mjs`):
Lệnh `npm start` (hoặc `npm run dev`) tự động điều phối song song 2 dịch vụ ngầm:
1. **Vite Dev Server**: Khởi chạy tại `http://localhost:5173/` với Hot Module Replacement (HMR).
2. **AI Hook Daemon thường trực** (`scripts/watch-brief.mjs`): Thường trực quét file `brief-active/PROMPT_LATEST.json` mỗi 600ms, tự động chuyển tiếp prompt vào Antigravity IDE CLI ngay khi designer bấm **Run AI** trên Canvas.

> Không cần mở thêm bất kỳ cửa sổ hay tab terminal nào khác!

---

## 🎨 Quy chuẩn Thiết kế Bắt buộc (Core Rules)

1. **Font Weight (Không dùng 700)**:
   - Tuyệt đối **KHÔNG DÙNG `font-bold` (700)** hoặc đậm hơn trên toàn bộ giao diện Scalably.
   - Tiêu đề: `font-medium` (500) hoặc nhẹ nhất là `font-semibold` (600 max).
   - Nội dung, nhãn form: `font-normal` (400) hoặc `font-medium` (500).
   - Nút hành động: `font-medium` (500).
2. **Bảng màu hệ thống (Strict Scalably Tokens)**:
   - Primary: `#36499B` (hover `#2E3E84`, soft `#E1EAF8`)
   - Secondary / Info: `#2772F0`
   - Success: `#22BC4D`
   - Danger: `#EA3540`
   - Text Ink: `#232323` (tiêu đề/body), `#777E90` (mô tả phụ)
   - Surface / Border: `#FFFFFF` (nền card), `#E6E8EC` (viền/phân cách)
   - Canvas: `#F8FAFF` / `#F2F6FC`
3. **Thư viện `@scalably/ui`**:
   - Tuyệt đối cấm dùng thẻ HTML thô (`<button>`, `<input>`, `<select>`, `<textarea>`).
   - Sử dụng 100% components và icon có sẵn từ thư viện `@scalably/ui`.
   - Kiểm tra tuân thủ bằng: `npm run check:ui-compliance`.
