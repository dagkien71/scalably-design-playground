# Máy công ty — chạy Studio cho designer

Designer **không cần mở IDE**. Chỉ cần 1 máy PC bật Studio, mọi người vào bằng trình duyệt.

## Chỉ làm 1 lần (cài đặt)

### 1. Cài Node.js 20+

- Tải: https://nodejs.org (bản LTS)
- Cài xong mở terminal, kiểm tra:

```bash
node -v
npm -v
```

### 2. Clone / copy source vào máy

```bash
cd Desktop
git clone <URL_REPO_>.git
cd /scalably-design-playground
```

(Hoặc copy sẵn folder `scalably-design-playground` vào máy.)

### 3. Cài package

```bash
npm install
```

---

## Mỗi ngày làm việc (chạy Studio)

**Cách A — một lệnh (khuyên dùng)**

macOS / Linux:

```bash
cd /scalably-design-playground
chmod +x company-pc.sh
./company-pc.sh
```

Windows (PowerShell / CMD):

```bat
cd \scalably-design-playground
company-pc.bat
```

**Cách B — tay**

```bash
cd /scalably-design-playground
npm install
npm run dev
```

Terminal sẽ hiện dạng:

```text
Local:   http://localhost:5173/
Network: http://192.168.x.x:5173/
```

- Người ngồi **cùng máy**: mở `http://localhost:5173`
- Designer **máy khác cùng Wi‑Fi**: mở dòng **Network** (`http://192.168.x.x:5173`)

Giữ cửa sổ terminal **mở** — tắt terminal là Studio tắt.

---

## Designer làm gì

1. Mở link Network trên Chrome
2. Vào **Studio** → Brief / Lab
3. **Không** cần mở Cursor / VS Code / source

**Presence (nhiều người cùng máy PC):** góc phải trên hiện số người online + avatar; con trỏ người khác hiện tên. Đổi tên trong Lab profile (avatar) để dễ nhận. Chỉ hoạt động khi Studio chạy bằng `npm run dev` / `company-pc.sh` (có WebSocket).

**Run AI tự động:** Đã gắn nút **Run AI** trong Brief Tray. Khi designer bấm **Run AI**, server sẽ tự kích hoạt CLI `antigravity-ide chat` gửi prompt thẳng vào Antigravity IDE, đồng thời mở skeleton trên Lab board. Vẫn giữ nút **Copy AI prompt** để copy thủ công khi cần.

---

## Lỗi thường gặp

| Triệu chứng               | Cách xử lý                                                           |
| ------------------------- | -------------------------------------------------------------------- |
| `node: command not found` | Cài lại Node LTS, mở terminal mới                                    |
| Port đang dùng            | Đóng Studio cũ, hoặc đợi Vite báo port khác (5174…)                  |
| Máy khác không vào được   | Cùng Wi‑Fi; tắt firewall chặn Node nếu cần; dùng đúng IP **Network** |
| `npm install` lỗi         | Xóa `node_modules` rồi `npm install` lại                             |

---

## Tóm tắt

```text
Cài Node → vào folder scalably-design-playground → ./company-pc.sh (hoặc .bat) → gửi link Network cho designer
```
