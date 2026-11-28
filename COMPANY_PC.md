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

(Phần “bấm Run AI → Gemini tự chạy” sẽ gắn hook sau; hiện tại vẫn Copy prompt nếu cần.)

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

---

## Chế độ Host 24/7 trên Windows (Tự bật lại khi mất điện / mất mạng)

Dùng cho **máy PC host Windows chạy 24/7** mở sẵn Studio + Figma Desktop + Plugin `Import` cho cả team dùng chung:

### 1. Cấu hình Windows tự bật khi có điện (chỉ làm 1 lần)

1. **Trong BIOS/UEFI**: Bật **Restore on AC Power Loss → `Power On`** (có điện lại là PC tự khởi động).
2. **Tự đăng nhập Windows (Auto-Login)**: Nhấn `Win + R` → gõ `netplwiz` → bỏ chọn *"Users must enter a user name and password to use this computer"* để Windows tự vào thẳng Desktop.
3. **Tắt chế độ ngủ**: *Settings → System → Power & Sleep → Sleep = Never*.
4. **Ghim plugin `Import` làm Last Plugin trên Figma**: Mở Figma Desktop, chạy thử `Plugins → Development → Import` **1 lần** để Figma ghi nhớ phím tắt `Ctrl + Alt + P` (*Run Last Plugin*) là plugin `Import`.

### 2. Gắn script tự khởi chạy khi Windows mở

Trong repo đã có sẵn bộ script cho Windows:
- [`scripts/windows/start-host.bat`](scripts/windows/start-host.bat): Tự chạy `npm start` (có vòng lặp tự restart nếu crash), tự mở Figma Desktop, và gọi PowerShell mở lại plugin `Import`.
- [`scripts/windows/open-figma-plugin.ps1`](scripts/windows/open-figma-plugin.ps1): Đợi cửa sổ Figma load xong rồi tự gửi `Ctrl + Alt + P` để bật thanh mini plugin.

**Cách cài tự chạy:**
1. Nhấn `Win + R` → gõ `shell:startup` → Enter.
2. Tạo **Shortcut** trỏ tới file `scripts\windows\start-host.bat` và bỏ vào thư mục Startup vừa mở (hoặc tạo Task trong **Task Scheduler** với Trigger *At log on*).

### 3. Khi mất mạng vs mất điện

- **Mất mạng rồi có lại (máy vẫn bật)**: Vite `:5173` chạy local không chết; plugin Figma tự thử kết nối lại mỗi 1.2s–1.8s nên có mạng là tự sync tiếp bình thường.
- **Mất điện (máy sập nguồn → có điện lại)**: PC tự boot → tự vào Windows → `start-host.bat` tự bật `npm start` + mở Figma + tự nhấn `Ctrl + Alt + P` mở lại plugin `Import` (**phần Sync 2 chiều Tokens / Figma Components tự sống lại 100%**). Riêng phần AI tự code (`watch-and-wake.mjs`), nếu máy tắt hẳn cần mở lại **Antigravity IDE** và resume phiên chat để AI nhận job tiếp.
