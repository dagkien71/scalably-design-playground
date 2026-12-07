# Agent notes — Scalably Design Playground

## Startup Rule & Architecture (Quy tắc khởi động source — Tự động chạy đủ cả 2 tiến trình)

Khi người dùng yêu cầu "start", "start source", "start đi" hoặc khi bắt đầu làm việc:
Agent **BẮT BUỘC TỰ ĐỘNG KHỞI ĐỘNG ĐỦ CẢ 2 TIẾN TRÌNH NGẦM**:

1. **Tiến trình 1 — Studio Dev Server**:
   ```bash
   npm start
   # (Khởi chạy Vite dev server http://localhost:5173/ + Continuous AI Hook Daemon)
   ```
2. **Tiến trình 2 — Reactive Wakeup Daemon**:
   ```bash
   node scripts/watch-and-wake.mjs
   # (Tiến trình ngầm lắng nghe PROMPT_LATEST.json mỗi 300ms, tự động exit khi có prompt mới để kích hoạt Reactive Wakeup đánh thức Agent ngay lập tức)
   ```

> [!IMPORTANT]
> **Quy tắc sinh tử**: Tuyệt đối không được chỉ bật mỗi `npm start` mà quên tiến trình 2. Mỗi khi người dùng bảo start source, Agent phải chạy cả 2 tiến trình này song song. Cuối mỗi turn làm việc, Agent luôn duy trì tiến trình `watch-and-wake.mjs` chạy ngầm.

## API Wiring & Business Logic (Scalably Real Rules)

Khi nhận bất kỳ yêu cầu nào liên quan đến **gắn API Swagger, xử lý nghiệp vụ (Auth, Community, ProductOffer, Cart Preview, Order, Checkout, Subscription, NFT/Voucher)**:
1. **Bắt buộc đọc [`SCALABLY_BUSINESS_LOGIC.md`](SCALABLY_BUSINESS_LOGIC.md)** trước khi viết code để tuân thủ đúng endpoint, trường dữ liệu, state machine và edge cases từ `scalably-membership-web`.
2. **Dùng Typed Swagger SDK + Tách Hook dữ liệu**:
   - Mọi lệnh gọi API phải dùng `callTypedApi(...)` từ `src/design-lab/api/generated.ts` (tự sinh từ Swagger qua `scripts/gen-swagger-sdk.mjs`) để `tsc` bắt lỗi sai enum/param ngay lúc compile.
   - Tách logic gọi API + Mock fallback ra file hook riêng `src/design-lab/data/use<Screen>Data.ts`, **KHÔNG** nhét `useEffect` gọi API trực tiếp vào file UI `*Frame.tsx`.
   - Trước khi viết mapper, chạy `curl` thử qua `/__api-proxy` để xem đúng cấu trúc JSON thật trả về.
3. Luôn giữ **Mock Data làm mặc định** trên Board; chỉ gọi API thật khi `useScreenDataMode(frameId).isRealData === true` (chế độ Focus + icon `Database`).
4. **CẤM thêm dòng/nhãn `Mock Demo` lên giao diện UI**: Khi code màn hình hoặc shell (`*Frame.tsx`, `*Shell.tsx`), tuyệt đối **KHÔNG** render text/badge/banner `Mock Demo` (hoặc `Demo Mode`, `Mock Data`, `Use Mock` / `Live Swagger`) lên trong layout sản phẩm. Dữ liệu mặc định vẫn chạy ngầm bình thường nhưng giao diện phải sạch như sản phẩm thật.

## Design Brief (core handoff)

Designers collect intent into a **Design Brief** (not a shopping cart): colors, `@scalably/ui` components, page/frame roots, images, and a flow recipe.

**Brief flows:** `redesign-page` (restyle existing, full parity — usually **1** screen) · `new-screen` (new Lab work, pattern-anchored — use for **new flows**, often **3–4 screens** in one pack) · `ui-component` (isolated UI component / popup / modal / card / widget showcase).

When the user says things like:

- “làm theo Brief”
- “đọc Brief rồi làm UI”
- “theo intent pack”

**Always read** [`brief-active/ACTIVE_BRIEF.md`](brief-active/ACTIVE_BRIEF.md) first (and optionally `brief-active/ACTIVE_BRIEF.json`).

That file is written by the Studio Brief tray via Vite `POST /__brief` while `npm run dev` is running. It lives **outside** `src/` on purpose so sync does not trigger Vite reload loops.

### Pasted Reference Images from Web (`brief-active/images/` & `imagePaths`)

- **Universal Web-to-Disk Image Sync**: Bất kỳ ảnh nào designer paste/upload trên web (trong **Brief Tray**, **Element Inspect Popover**, hoặc **Inspector Sidebar**) đều được tự động lưu thành file thật vào `brief-active/images/` (`brief-*.png` hoặc `inspect-*.png`), và đường dẫn file được ghi vào `PROMPT_LATEST.json` (`imagePaths`), `PROMPT_HISTORY.json`, `ACTIVE_BRIEF.json` (`workspacePath`) và `ACTIVE_BRIEF.md`.
- **Bắt buộc đọc ảnh & code theo ảnh người dùng gửi**: Khi nhận prompt có `imagePaths` trong `PROMPT_LATEST.json` hoặc link ảnh `brief-active/images/...` trong Brief/Prompt, Agent **BẮT BUỘC dùng `read_file` mở trực tiếp file ảnh đó lên xem trước**, rồi thiết kế đúng bố cục, màu sắc/theme, cấu trúc thẻ, thanh điều hướng và nội dung hiển thị trong chính bức ảnh được gửi (áp dụng chung cho **mọi loại màn hình / sản phẩm / component** mà designer gửi, giữ tương tác `@scalably/ui` và chuẩn Mobile 390px 0 scroll ngang / 0 outbox).

### Rules when executing a Brief

0. **Chế độ AI Thinking vs Fast (`[AI_MODE: FAST / NO_THINKING]` vs `[AI_MODE: THINKING / DEEP_ARCHITECT]`)**:
   - **`[AI_MODE: FAST / NO_THINKING]`** *(Sửa nhanh lỗi UI nhỏ/gấp)*: KHÔNG suy nghĩ dài dòng, **BỎ QUA** bước mở nhiều ảnh UI Root `src/cloned-pages/*.png` và **BỎ QUA** vòng chạy Puppeteer/headless `visual-qa-audit.mjs` tốn thời gian. Đọc đúng file mục tiêu → sửa gọn bằng `@scalably/ui` & tokens (`#36499B`, `#E6E8EC`, `#232323`, không raw `<button>/<input>/<select>/<textarea>`, không `lucide-react`) → chạy nhanh `npx tsc -p . --noEmit` → cập nhật `LAB_STATUS` xong ngay.
   - **`[AI_MODE: THINKING / DEEP_ARCHITECT]`** *(Mặc định cho New flow / Logic phức tạp)*: Thực hiện đầy đủ **STEP 0** (mở xem ảnh UI Root `src/cloned-pages/*.png`), đọc kỹ `SCALABLY_REUSE_RULES.md` + `SCALABLY_UI_CATALOG.md`, đọc & phân rã toàn bộ link task/spec, hoàn thiện đầy đủ state (Loading/Empty/Error/Success) + Responsive `390/768/1280` + Visual QA screenshot audit.
1. Follow whatever the Brief actually lists (Intent / Base / Items / Options). Skip missing sections — do not invent an Intent or ask about empty fields unless Base/Items are also empty.
2. Prefer listed `@scalably/ui` (`ui \`Name\`` lines).
3. Put new UI in **Lab** (`src/design-lab/frames` / Lab forks). Never edit frozen `src/cloned-pages`. For overlays in Lab frames use **`LabModal`** (`src/design-lab/labPortal.tsx`) — not bare `@scalably/ui` `Modal` (bare Modal portals to the whole Studio).
4. **Base `ref \`pageId\`` / Lab frame & Artboard Slots (Quy tắc giữ bản gốc khi dùng Slot):**
   - **Mặc định khi KHÔNG có Slot**: Redesign thay thế in-place trên chính frame đó (na ná bản gốc).
   - **KHI CÓ TARGET SLOT (người dùng tạo `+ Add Slot` trên Canvas hoặc Brief có Target Slot)**:
     - **BẢN GỐC PHẢI GIỮ NGUYÊN 100%**: Tuyệt đối **KHÔNG ĐƯỢC PHÉP SỬA ĐÈ** lên file component cũ của Base screen. Base screen chỉ đóng vai trò làm bản mẫu/tham chiếu (pattern/inspiration).
     - **BẮT BUỘC TẠO FILE COMPONENT MỚI ĐỘC LẬP**: Ví dụ `<Name>V3Frame.tsx` hoặc `<Name>MobileFrame.tsx`, đăng ký vào `src/design-lab/registry.ts` với id mới (ví dụ: `<baseId>-alt` hoặc `<baseId>-mobile`).
     - **Ghi `LAB_STATUS.json` với `frameId` mới đó**: Studio sẽ tự động crossfade skeleton tại vị trí Slot thành frame mới này, trong khi bản gốc vẫn nằm nguyên vẹn 100% ở vị trí cũ song song trên Canvas.
   - Khi redesign clone Reference (Studio **Fork to Lab** / `createFork`), fork vào Lab trước rồi redesign fork — không sửa clone đóng băng. **Trước khi redesign, mở/đọc clone Reference** và liệt kê thành phần màn hình.
5. **`new-screen` / new flows (often 3–4 screens):** designer lists **Screens** in the Brief tray (not Reference). Studio spawns **one skeleton per Screen** when `LAB_STATUS=generating`. Create **one Lab frame per Screen**, shared tokens/components. **Base/Reference is optional** — pattern only. Never wait for clones that do not exist. Do not collapse N screens into one artboard. Register each frame in `registry.ts` with `group: 'flow:<flow-name>'` (so the Board automatically groups and isolates them into a dedicated Flow Lane/Section below standalone screens).
   - **Input giống ≠ được clone output**: Intent/Brief trùng lần trước vẫn được, nhưng Agent **BẮT BUỘC tự viết JSX mới**. CẤM copy-paste / rename file Lab cũ (`Flow*Frame`, `*Shared.tsx`, shell kit) rồi chỉ đổi `frameId`. Pattern anchoring = tokens/`@scalably/ui`/IA quen thuộc — không phải nhân bản markup.
6. **`ui-component` / isolated widgets & popups (e.g. popup claim thẻ pass, modal, toast, card):**
   - **TẬP TRUNG DUY NHẤT VÀO COMPONENT (Component-only)**: Tuyệt đối **KHÔNG code cả trang web**, **KHÔNG dựng mock dashboard, mock app header hay fake page content** xung quanh.
   - Chỉ code đúng thành phần UI được yêu cầu (popup modal, card, widget, toast...).
   - **BẮT BUỘC bọc bằng `LabComponentStage`** (`src/design-lab/LabComponentStage.tsx`):
     1. **Stage = Desktop canvas**: artboard/`frame` width giữ **Desktop (~1280)** — stage chỉ là nền `#F8FAFF` căn giữa. Không đổi cả stage thành layout mobile page.
     2. **Mobile / Tablet / Desktop chỉ apply lên shell component**: truyền `width={{ mobile, tablet, desktop }}` (vd toast 360–380, card 400–420, modal 480–560, split 620). Device preset **không** làm component `w-full` dãn theo artboard.
     3. **Width chuẩn, không stretch**: CẤM `w-full` / `max-w-none` / `min-h-screen` trên chính component. Component giữ intrinsic width trong shell.
     4. **Không scroll thừa**: component ngắn vừa artboard → không tạo page scroll giả (`min-h-screen` + nội dung ngắn). Stage dùng `h-full` + center; chỉ cuộn khi component cao hơn artboard.
     5. **Padding vừa**: stage gutter `px-3…px-5` / `py-4…py-5`; trong component `px-3 py-3` (mobile) hoặc tương đương — CẤM `p-6`/`p-8` làm component teo.
   - Hỗ trợ interactive controls gọn (Open/Close, variants VIP/Standard, loading/success) nếu cần.
   - Đăng ký `registry.ts` với `group: 'components'` (lane `🧩 UI Components & Modals`).
7. **Đa dạng hóa cấu trúc khi thiết kế nhiều kiểu/phiên bản ("nhiều kiểu / nhiều bản / variants / options khác nhau"):**
   - **THAY ĐỔI CẤU TRÚC & LAYOUT THỰC SỰ**: Tuyệt đối **KHÔNG dùng cùng một layout rồi chỉ đổi màu hay đổi chữ**. Các phiên bản phải khác nhau rõ rệt về:
     - **Wrapper & Form Factor**: Thay đổi kích thước và hình thái container (ví dụ: Bản Card dọc cổ điển [480px] vs Bản 2 cột ngang chia đôi [620px] vs Bản Ticket cuống vé có khuyết viền [500px] vs Bản Drawer bottom sheet).
     - **Vị trí Button & CTA**: Thay đổi cách bố trí nút hành động (Full-width stacked ở đáy vs Cặp nút side-by-side vs Cụm nút căn phải vs Action Dock gắn đáy phân chia tỷ lệ 65/35).
     - **Cấu trúc phân cấp thông tin**: Bản ưu tiên thị giác thẻ VIP (Visual-first), bản ưu tiên bảng dữ liệu on-chain (Data-first specs table), bản ưu tiên mở quà & chia sẻ mạng xã hội (Gamification & Social share).
8. **Wire controls (`interactive`):** default **yes** — wire working controls (modal/form/pagination/search). Only if Brief says interactive is off, visual mock is enough.
9. **Viewports & Responsive (1 Single Responsive Component per Screen — Mặc định chọn đủ 3 Device):**
   - **Mặc định Brief**: Brief luôn mặc định chọn đủ 3 viewports: `desktop` (~1280), `tablet` (~768), `mobile` (~390).
   - **QUY TẮC CỨNG (1 COMPONENT RESPONSIVE - KHÔNG TÁCH NHIỀU FILE)**:
     - Khi thiết kế một màn hình (hoặc redesign), AI **BẮT BUỘC CHỈ TẠO 1 COMPONENT/FILE DUY NHẤT** (`<frameId>.tsx`), trong đó tích hợp sẵn tính năng Responsive 100% cho cả 3 thiết bị.
     - **BẪY CHẾT NGƯỜI VỀ CSS BREAKPOINTS (CRITICAL ARTBOARD BREAKPOINT PITFALL)**:
       - Trong Studio Canvas / Design Lab, các màn hình được đặt trong các artboard có kích thước độc lập (390px cho mobile, 768px cho tablet, 1280px cho desktop). Trong khi đó, cửa sổ trình duyệt (browser window) của designer luôn là desktop (>= 1920px)!
       - Các media query CSS thông thường (`@media` hay Tailwind `sm:`, `md:`, `lg:`) luôn kiểm tra kích thước của **cửa sổ trình duyệt**, KHÔNG kiểm tra kích thước của artboard! Do đó, nếu viết `md:flex-row` hay `md:w-80`, khi xem ở preset Mobile 390px trên Canvas, trình duyệt vẫn kích hoạt `md:flex-row`, làm layout 2 cột bị đè bẹp, cột phải bị đẩy văng ra ngoài màn hình (overflow/bị cắt cụt)!
       - **GIẢI PHÁP BẮT BUỘC 100% CHO MỌI FRAME MỚI**:
         1. **Import và sử dụng hook `useArtboardDevice`** (`src/design-lab/useArtboardDevice.ts`):
            Gắn `ref={containerRef}` vào thẻ bọc root của frame:
            ```tsx
            import { useArtboardDevice } from '../useArtboardDevice'

            export default function MyScreenFrame() {
              const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice()
              return (
                <div ref={containerRef} className="w-full min-h-screen ...">
                  {/* Dùng isMobile, isTablet, isDesktop để điều khiển bố cục */}
                </div>
              )
            }
            ```
         2. **Nguyên tắc bố cục chuẩn theo từng Device**:
            - **Mobile (~390px, `isMobile === true`)**:
              - **TRÁNH SAI WRAPPER & PADDING 2 BÊN QUÁ NHIỀU (CHỐNG HAO PHÍ PADDING 2 BÊN & BẪY DOUBLE-GUTTER TRÊN MOBILE)**:
                - *Bẫy Double-Gutter (Hao hụt 50px–64px chiều ngang làm teo tóp UI)*:
                  Màn hình Mobile chỉ có chiều rộng `360px–390px`. Nếu thẻ root bọc ngoài padding `px-3` hay `px-4` (24px–32px), rồi thẻ Card con bên trong lại padding `p-3.5` hoặc `p-4` (28px–32px), tổng khoảng cách 2 bên bị "gặm mất" lên tới `52px–64px`! Chiều rộng hữu dụng của nội dung bị bóp nghẹt chỉ còn ~310px–325px, làm tiêu đề gãy dòng liên tục, ô input bị teo nhỏ và giao diện bị ngột ngạt.
                - *Quy tắc Single Gutter (Tổng lề 2 bên tối đa 16px–20px mỗi bên)*:
                  1. **Root Wrapper trên Mobile (`isMobile === true`)**:
                     - Dùng `px-2 py-2.5` (8px lề ngoài) hoặc tối đa `px-2.5 py-3` (10px lề ngoài). Tuyệt đối **CẤM DÙNG `px-4`, `px-6`, `px-8` hay `p-3`, `p-4`, `p-5` ở root thẻ Mobile**!
                     - Thẻ bọc nội dung LUÔN LUÔN dùng `w-full max-w-none` (hoặc `w-full`). Tuyệt đối KHÔNG giữ các class cố định như `max-w-6xl`, `max-w-4xl`, `w-[500px]` hay `min-w-[...]` làm hỏng tỷ lệ khung hình.
                  2. **Card / Panel trên Mobile**:
                     - Padding ngang bên trong Card chỉ dùng `px-2.5` đến `px-3` (10px–12px), padding dọc `py-2.5` đến `py-3`.
                     - Tuyệt đối **CẤM DÙNG `p-4`, `p-5`, `p-6` bên trong Card trên Mobile**!
                  3. **Bảo tồn chiều rộng thực tế (Preserved Content Width >= 350px)**:
                     - Root `px-2` (8px) + Card `px-2.5` (10px) = **18px mỗi bên** (tổng 2 bên chỉ mất 36px).
                     - Đảm bảo màn hình Mobile (390px) luôn giữ được **350px–354px diện tích thực tế** cho nội dung thở thoải mái, inputs thoáng đãng, các cột metrics hiển thị tròn trịa không bị đè gãy chữ.
                  4. **CẤM LỒNG CARD NHIỀU TẦNG (No Nested Card-in-Card)**:
                     - Không đặt Card trong Card trên Mobile vì mỗi tầng lại gặm thêm 10px–14px mỗi bên, bóp nghẹt diện tích lõi.
                  5. **Gaps & Khoảng cách dọc**:
                     - Giảm `gap-6`/`space-y-6` xuống `gap-2.5`–`gap-3`, `space-y-2.5`–`space-y-3` trên Mobile để nội dung vừa vặn màn hình mà không phải cuộn quá dài.
              - Với màn hình dạng 2 cột / Master-Detail (như Settings, Admin, Dashboard, File Explorer): Ở mobile, chuyển sang cấu trúc **Drill-down chuẩn Mobile** (Trang danh mục -> Chọn mục thì mở màn hình chi tiết kèm thanh điều hướng `← Quay lại` ở trên đầu) hoặc thanh Tabs tự xuống dòng (`flex-wrap`) / Select dropdown — **TUYỆT ĐỐI KHÔNG dùng thanh Tabs cuộn ngang hay bất kỳ UI nào phải scroll ngang trên Mobile**. Tuyệt đối không ép 2 cột nằm ngang làm đè bẹp nội dung!
              - Header tinh gọn (thu nhỏ nút, ẩn bớt text phụ, nút Log Out chuyển thành icon button), các nút CTA dài chuyển thành full-width hoặc Sticky Action Dock ở đáy màn hình, form inputs giãn 100% chiều rộng.
              - **QUY TẮC CỐT TỬ: KHÔNG SCROLL NGANG, KHÔNG CHE CẮT & CHỐNG CONTENT OUTBOX TRÊN MOBILE (ZERO HORIZONTAL SCROLL, ZERO CLIPPING & ZERO OUTBOX)**:
                - *Chỉ cuộn dọc trên Mobile (`390px`)*: Ở viewport Mobile, UI **CHỈ ĐƯỢC PHÉP SCROLL DỌC**. Tuyệt đối **CẤM dùng `overflow-x-auto` / `overflow-x-scroll`** trên Mobile cho bảng biểu, danh sách, tabs, hay card để né lỗi tràn — người dùng mobile không được phép phải cuộn ngang.
                - *Cấm che/giấu lỗi tràn bằng `overflow-hidden`*: Không dùng `overflow-hidden` / `overflow-x-hidden` để cắt cụt phần chữ, badge, nút bấm bị lòi ra khỏi khung 390px. Phải xử lý cấu trúc thực sự để **100% nội dung nhìn thấy đầy đủ trong `390px`** (`scrollWidth <= clientWidth` và `child.right <= root.right`).
                - *Khái niệm Content Outbox*: Là hiện tượng phần tử con (text dài, địa chỉ ví, mã ID, hình ảnh, cụm button, icon) bị chồi/văng vượt ra ngoài khung viền (`bounding box`) của Card/Panel hoặc văng ra ngoài mép màn hình Mobile, khiến giao diện bị rách nát hoặc bị cắt mất thông tin.
                - *Nguyên tắc chống Outbox & Chống Scroll Ngang*:
                  1. Mọi thẻ cha dạng `flex` chứa text bắt buộc phải có `min-w-0` ở thẻ con để trình duyệt kích hoạt tính năng co giãn (`flex-shrink`). Thiếu `min-w-0` là nguyên nhân hàng đầu gây Content Outbox trong CSS Flexbox!
                  2. Mọi đoạn text có nguy cơ tràn (tiêu đề, địa chỉ ví, email, ID, URL) BẮT BUỘC phải có `truncate` hoặc `break-all` / `break-words`.
                  3. Không đặt `min-w-[...]` hay `w-[...]` cố định lớn hơn 300px trên Mobile (phải dùng `w-full max-w-[...]`).
                  4. Mọi hàng nút CTA / badge / tabs trên Mobile bắt buộc dùng `flex-col` hoặc `flex-wrap` để tự xuống dòng thay vì chòi ra ngoài hoặc cuộn ngang.
                - *Nguyên tắc chống Vỡ Layout (Zero Squished Layout)*:
                  1. Cấm xếp hàng ngang nhiều nút CTA dài trên Mobile mà không có `flex-wrap` hoặc chuyển sang `flex-col` / full-width.
                  2. Bảng dữ liệu từ 3 cột trở lên BẮT BUỘC phải chuyển sang dạng thẻ dọc Mobile Card (`divide-y divide-[#E6E8EC]`), tuyệt đối không cố ép nguyên bảng `<table>` gây scroll ngang hoặc vỡ chữ thành 1-2 ký tự/dòng.
            - **Tablet (~768px, `isTablet === true`)**:
              - Bố cục 2 cột gọn gàng (sidebar thu hẹp 220px–260px, padding vừa phải `p-4` đến `p-5`).
            - **Desktop (~1280px, `isDesktop === true`)**:
              - Đầy đủ 2–4 cột (sidebar chuẩn 300px–320px, nội dung rộng rãi thoáng đãng `max-w-6xl` hoặc full-bleed).
     - **TUYỆT ĐỐI KHÔNG TÁCH THÀNH NHIỀU FILE RIÊNG LẺ** (không tạo `<frameId>-mobile.tsx` hay `<frameId>-tablet.tsx`). Mỗi màn hình là một đơn vị mã nguồn thống nhất, duy nhất và đáp ứng trọn vẹn cả 3 thiết bị.
10. If Brief is empty, ask the designer to fill Intent / items instead of guessing.
11. **Scalably look & Canonical Reuse:** read [`src/design-lab/SCALABLY_REUSE_RULES.md`](src/design-lab/SCALABLY_REUSE_RULES.md) + [`src/design-lab/SCALABLY_DESIGN_HABITS.md`](src/design-lab/SCALABLY_DESIGN_HABITS.md) + [`tokens.css`](src/design-lab/tokens.css) before painting. Product screens ≠ marketing landings. **Khi làm UI mới (`new-screen`), BẮT BUỘC tái sử dụng shell & primitives quy chuẩn** (`ScalablyProjectSidebarShell`, `ScalablyProjectTabs` / `TabItem`, `ScalablyProjectSearch` / `SearchInput`, `ScalablyProjectCard` / `Card` từ [`src/design-lab/ScalablyProjectShell.tsx`](src/design-lab/ScalablyProjectShell.tsx) và `@scalably/ui`) — tuyệt đối **KHÔNG** tự code lại Sidebar, SearchInput, Tab hay Card từ đầu.
12. Always obey **Product UI parity**, **Pattern anchoring**, and the **Scalably Style Rules** below — they override “make it look new” instincts.
13. **Visual QA & Screenshot Evaluation (QUY TẮC CHỤP ẢNH & THẨM ĐỊNH LAYOUT BẮT BUỘC)**:
    - **Bắt buộc chụp ảnh thực tế sau khi design**: Trước khi đánh dấu `ready` hoặc phản hồi xong, Agent **BẮT BUỘC 100%** phải chạy script chụp ảnh màn hình (Puppeteer) frame vừa tạo/sửa ở các kích thước chuẩn (Mobile 390px và Desktop 1280px), lưu ảnh tạm để kiểm tra.
    - **Tự thẩm định trực quan (Visual Self-Audit Checklist)**:
      1. *Không scroll ngang & Không che cắt trên Mobile (`scrollWidth <= clientWidth`)*: Giao diện Mobile (`390px`) **CHỈ cuộn dọc**, tuyệt đối KHÔNG có thanh scroll ngang (cấm dùng `overflow-x-auto`/`overflow-x-scroll` cho bảng, tabs hay card trên Mobile) và KHÔNG được dùng `overflow-hidden` để cắt cụt/giấu chữ tràn.
      2. *Chống Content Outbox*: Tuyệt đối không có phần tử con, text dài, địa chỉ ví hay button chồi ra ngoài mép màn hình Mobile hoặc thẻ Card/Panel bao bọc (`child.right <= root.right`, không bị cắt mất nội dung).
      3. *Chống Vỡ Layout (Zero Squished Layout)*: Tiêu đề, badges, nút bấm, metrics không bị đè chồng, không bị ép co rúm 1-2 từ trên dòng ngắn, các nhóm nút trên mobile phải xếp dọc hoặc wrap hợp lý.
      4. *Chống lạm dụng Box & Wrapper (Zero Container Fatigue / Single Unified Sheet)*:
         - **CẤM CHIA CẮT MÀN HÌNH THÀNH 4-5 KHỐI HỘP TRÔI NỔI**: Trên Mobile (390px), tuyệt đối không bọc từng trường nhập/từng section nhỏ thành một thẻ Card riêng biệt (`bg-white border rounded-xl shadow`). Việc xếp chồng 4-5 khối hộp trôi nổi làm giao diện bị đứt gãy, ngột ngạt và lãng phí diện tích viền.
         - **QUY TẮC BẢNG LIỀN MẠCH (SINGLE UNIFIED SHEET)**: Toàn bộ form và nội dung trên Mobile BẮT BUỘC gom chung vào một bề mặt duy nhất (`bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]`), các phần phân tách bằng đường kẻ hairline thanh mảnh (`divide-y divide-[#E6E8EC]`).
         - **CẤM TRIỆT ĐỂ CARD-IN-CARD**: Tuyệt đối không nhét thêm hộp xám con (`bg-[#F8FAFF] border rounded`) bên trong thẻ cha. Mọi thông tin sản phẩm, thumbnail, stepper đều đặt phẳng trực tiếp trên bề mặt.
      5. *Chống lạm dụng Bo góc (Anti Over-rounded / No Bubble Pills)*:
         - Bo góc phải dứt khoát, thanh lịch theo chuẩn Enterprise Nhật Bản:
           - Khung container / Card lớn: `rounded-lg` (8px).
           - Nút bấm, ô nhập input, thumbnail: `rounded-md` (6px).
           - Badge trạng thái, tag đếm số: `rounded` (4px), không dùng `rounded-full` bong bóng.
         - **CẤM HOÀN TOÀN `rounded-xl`, `rounded-2xl`** và cấm bo tròn bong bóng `rounded-full` bừa bãi trên Mobile.
    - **TỰ ĐỘNG XOÁ SẠCH MEDIA SAU KHI VERIFY XONG (CLEANUP RULE - BẮT BUỘC 100%)**:
      - Ảnh screenshot và video test CHỈ dùng phục vụ kiểm định trực quan tạm thời.
      - **Ngay sau khi thẩm định xong (Passed)**: Agent **BẮT BUỘC PHẢI TỰ ĐỘNG XOÁ SẠCH** toàn bộ các file ảnh (`.png`), video (`.mp4`, `.gif`) tạm, tuyệt đối **CẤM COMMIT HAY LƯU LẠI TRONG REPO** làm nặng source code. Chỉ báo kết quả bằng text/checklist sạch sẽ cho designer.
14. **Quy tắc Giữ Loading & Đồng bộ Thời điểm Dừng của AI (Strict Synchronous Loading & Reveal Lifecycle)**:
    - **Vấn đề cốt tử**: Designer trên Studio Canvas cần biết chính xác khi nào AI đang chạy và khi nào AI đã dừng hẳn. Nếu tắt loading sớm (khi agent mới chạy được 20s–30s và vẫn đang tiếp tục audit/chạy lệnh), designer sẽ nhìn thấy giao diện dở dang hoặc tưởng nhầm AI đã xong.
    - **Quy tắc sinh tử cho Agent**:
      1. Trong suốt toàn bộ quá trình Agent đang làm việc (đọc brief, viết code, sửa component, chạy script test responsive, chụp ảnh thẩm định layout, dọn dẹp file tạm, git commit): **SKELETON LOADING TRÊN CANVAS BẮT BUỘC PHẢI TIẾP TỤC CHẠY**.
      2. **TUYỆT ĐỐI CẤM** Agent ghi `status: "ready"` vào `LAB_STATUS.json` hay `status: "done"` vào `PROMPT_LATEST.json` ở giữa chừng turn!
      3. **CHỈ GHI READY Ở BƯỚC CUỐI CÙNG**: Chỉ khi nào Agent đã hoàn thành 100% mọi công việc, đã verify layout đạt 0 lỗi, đã tự động dọn sạch media tạm và chuẩn bị trả lời người dùng:
         - Agent mới chạy lệnh cập nhật `brief-active/LAB_STATUS.json` (`status: "ready"`, `frameId: "<id>"`) và `brief-active/PROMPT_LATEST.json` (`status: "done"`).
      4. Ngay thời điểm này, Studio Canvas mới nhận được tín hiệu `ready` và thực hiện crossfade skeleton mượt mà sang UI mới hoàn thiện, đồng bộ chính xác 100% với thời điểm Agent dừng chạy.

## Scalably Style Rules (Universal for ALL Flows: Redesign, New Screen, UI Component)

All Lab designs must strictly conform to Scalably's visual system:
1. **Palette (Strict Core System Palette)**:
   - **Quy tắc màu mặc định**: Khi prompt và options **không chỉ định chọn màu cụ thể**, TUYỆT ĐỐI CHỈ ĐƯỢC DÙNG CÁC MÀU CƠ BẢN CỦA HỆ THỐNG SCALABLY dưới đây. Tuyệt đối KHÔNG tự ý đưa thêm những màu lạ, màu neon hay các gam màu ngoại lai mà hệ thống không dùng (như tím/indigo AI gradient, cam chói, teal/cyan lạ, vàng đất terracotta, gradient đa sắc).
   - Primary: `#36499B` (hover `#2E3E84`, soft `#E1EAF8`) — primary CTA, active navigation, brand headers.
   - Secondary / Info: `#2772F0` — links, info accents, badges.
   - Success: `#22BC4D` — active status, confirmation.
   - Danger: `#EA3540` — destructive actions, cancellation.
   - Text: `#232323` (titles & body), `#777E90` (muted secondary text).
   - Surface / Border: `#FFFFFF` (panels/cards), `#E6E8EC` (dividers/borders).
   - Page background: `#F8FAFF` / `#F2F6FC`.
2. **Typography (Refined Scalably Scale & Weight — Không làm quá to hoặc quá đậm)**:
   - Families: `Poppins` & `Noto Sans JP` (tuyệt đối không dùng Inter, Roboto, Arial).
   - **Font Weight (Thanh mảnh, tinh tế theo phong cách Nhật — Tuyệt đối KHÔNG dùng 700)**:
     - Tuyệt đối **KHÔNG DÙNG `font-bold` (700)** hay bất kỳ font weight nào từ 700 trở lên trong toàn bộ thiết kế giao diện Scalably (chữ 700 làm kanji/kana và tiếng Anh bị thô, gắt và mất đi tính thẩm mỹ tối giản của Nhật).
     - Tiêu đề chính (H1, H2, modal title, card header): dùng `font-medium` (500) hoặc `font-semibold` nhẹ (600 max).
     - Nhãn form (labels), text nội dung, mô tả: dùng `font-normal` (400) hoặc `font-medium` (500).
     - Nút hành động (buttons): `font-medium` (500), 13px–14px.
   - **Font Size (Kích thước vừa phải, thanh lịch, tránh phóng to thô kệch)**:
     - Tiêu đề chính trang / H1: `18px–22px` (`text-lg` đến `text-xl`), không làm `28px–36px` kiểu landing marketing.
     - Tiêu đề modal / card / section: `15px–17px` (`text-[15px]` đến `text-base`).
     - Body text & form input: `13px–14px` (`text-[13px]` / `text-sm`), line-height 150%.
     - Subtitle, helper text, chú thích: `12px–13px` (`text-xs`), màu `#777E90`.
     - Badges, status pills, meta counters: `11px–12px` (`text-[11px]`).
3. **Geometry & Shadows**:
   - Corner radius: `8px` (`--lab-radius-sm`), `12px` (`--lab-radius`), `16px` (`--lab-radius-lg`). Avoid full pill-shaped primary buttons.
   - Shadows: Soft elevation `0 4px 16px rgba(3,7,18,0.06)`. No harsh dropshadows or neon glows.
4. **Components & Asset Reuse (BẮT BUỘC DÙNG `@scalably/ui` & TRA CỨU `src/design-lab/SCALABLY_UI_CATALOG.md`)**:
   - **QUY TẮC CẤM CHỈ TUYỆT ĐỐI (ZERO-TOLERANCE HARD RULE)**:
     - **CẤM HOÀN TOÀN** viết các thẻ HTML thô: `<button>`, `<input>`, `<select>`, `<textarea>`. Khi cần controls, **BẮT BUỘC** import từ `@scalably/ui`.
     - **CẤM HOÀN TOÀN** import icon từ thư viện ngoài (`lucide-react`, `heroicons`...) cho các icon đã có trong `@scalably/ui` (xem danh mục trong `SCALABLY_UI_CATALOG.md`).
   - **STEP 0 — BẮT BUỘC MỞ XEM UI ROOT (`src/cloned-pages/*.png`) TRƯỚC KHI CODE**: Kể cả khi người dùng chỉ gửi link spec hoặc mô tả ngắn mà không chọn Reference base, **TUYỆT ĐỐI KHÔNG ĐƯỢC THIẾT KẾ MÙ**. Trước khi code `.tsx`, BẮT BUỘC mở xem ít nhất 1–2 ảnh **Live UI Root** cùng phân hệ bằng `read_file` trong `src/cloned-pages/` (`auth-community-147.png`, `auth-access-limited-cards.png`, `auth-community-project-create-pass.png`, `auth-community-project-pass-detail.png`, `auth-community-settings.png`, `auth-dashboard-147.png`, `auth-community-147-members.png`…) để bám chuẩn bố cục, tỷ lệ thẻ/bảng, nút bấm và sidebar của sản phẩm thật.
   - **Quy chuẩn Dự án Bắt buộc Giữ Lại — Áp dụng NGẦM ngay cả khi user không nhắc trong prompt ([`SCALABLY_REUSE_RULES.md`](src/design-lab/SCALABLY_REUSE_RULES.md))**:
     - **Nguyên tắc phân biệt "GIỮ" vs "LÀM MỚI"**: Trước khi viết bất kỳ khối UI nào, AI tự kiểm tra xem trong `@scalably/ui` hoặc `ScalablyProjectShell.tsx` đã có sẵn chưa. **Có sẵn = BẮT BUỘC GIỮ & IMPORT DÙNG LẠI; chỉ sáng tạo phần flow, cấu trúc nghiệp vụ & nội dung mới ghép từ các viên gạch chuẩn này**:
       - **Shell & Điều hướng**: `ScalablyProjectSidebarShell` (`src/design-lab/ScalablyProjectShell.tsx`) / `E2eFlowShell` / `@scalably/ui` `Sidebar` (`SidebarRail`, `SidebarPanel`, `SidebarFooter`, `WorkspaceList`), `Breadcrumb`, `BottomNavigation`, `Drawer`, `DropdownMenu`. Cấm tự dựng `*Sidebar` mới.
       - **Tabs, Search & Phân trang**: `ScalablyProjectTabs` (`TabItem`, `Tabs`), `ScalablyProjectSearch` (`SearchInput`), `ViewToggle`, `Pagination`.
       - **Cards, Bảng & Data Display**: `ScalablyProjectCard` (`Card`), `GalleryCard`, `Table` (`TableRoot`, `TableHeader`, `TableRow`, `TableHead`, `TableCell`, `TableEmpty`), `List`/`ListItem`, `Accordion`, `Collapsible`, `EmptyState`, `Skeleton`, `Avatar`/`AvatarGroup`, `Badge`, `StatusBadge`, `Tag`, `VerifiedBadge`, `Countdown`, `Rating`, `Carousel`, `Divider`.
       - **Inputs, Forms & Pickers**: `Button`, `IconButton`, `Input`, `PasswordInput`, `TextField`, `Textarea`, `Select`, `TagInput`, `DateInput`, `DatePicker`, `TimePicker`, `QuantityInput`, `CheckBox`, `CheckBoxGroup`, `Radio`, `RadioGroup`, `Switch`, `OtpInput`, `CodeInput`, `PinInput`, `Slider`, `FileUpload`, `DragableList`, `ImageCrop`, `RichTextEditor`.
       - **Feedback & Brand**: `LabModal` (`src/design-lab/labPortal.tsx`), `Alert`, `Toast`, `Tooltip`, `Popover`, `ConfirmDialog`, `LoadingSpinner`, `ProgressBar`, `Logo`, `AppLogo`, `CampaignLogo`, `ScalablyIcon`.
       - **120+ Icons nội bộ**: Dùng 100% icon SVG của `@scalably/ui` (`HomeIcon`, `DigitalCardIcon`, `StoreIcon`, `UsersIcon`, `ShoppingBagIcon`, `LinkIcon`, `SocialCampaignIcon`, `GlobeIcon`, `SearchIcon`, `FilterIcon`, `PlusIcon`, `SettingsIcon`, `BellIcon`, `UserIcon`, `LineIcon`, `GoogleIcon`, `DiscordIcon`, `TelegramIcon`, `XIcon`, `FlagEnIcon`, `FlagJaIcon`, `ArrowLeftIcon`, `ArrowRightIcon`, `CopyIcon`, `LockIcon`, `WalletIcon`…). Cấm `lucide-react`.
   - Overlays: ALWAYS use `LabModal` (`src/design-lab/labPortal.tsx`) so dialogs stay contained within the artboard.
   - **Trước khi code bất kỳ frame nào**, BẮT BUỘC đọc [`src/design-lab/SCALABLY_REUSE_RULES.md`](src/design-lab/SCALABLY_REUSE_RULES.md) + [`src/design-lab/SCALABLY_UI_CATALOG.md`](src/design-lab/SCALABLY_UI_CATALOG.md) để lấy đúng component quy chuẩn và icon.
   - **Kiểm tra tuân thủ**: Chạy `npm run check:ui-compliance` để đảm bảo không sót thẻ HTML thô nào.
5. **Multilingual (EN & JA / Bilingual UI) & Global Placement Rule**:
   - Scalably serves both Japanese and global English communities.
   - All Lab screens and components should support bilingual copy (English and Japanese) based on global locale (`useLabLocale()`):
     - English: `Poppins` font, concise Title Case for action buttons, clear product tone.
     - Japanese: `Noto Sans JP` font, natural phrasing (`です/ます` or concise UI nouns).
   - **QUY TẮC VỊ TRÍ CÀI ĐẶT NGÔN NGỮ (GLOBAL PROFILE ONLY - ZERO HEADER CLUTTER)**:
     - Ngôn ngữ (Language Switcher) là một thiết lập toàn cục của người dùng (Global User Preference), **CHỈ ĐẶT TRONG PROFILE / SETTINGS HOẶC GLOBAL NAVBAR**.
     - **TUYỆT ĐỐI CẤM đưa cụm nút toggle `[EN | JA]` vào Header của từng màn hình con lẻ**. Việc lặp lại nút đổi ngôn ngữ trên mọi màn hình vừa làm rác header, vừa chiếm dụng diện tích quý giá trên Mobile, vừa phản trực giác với quy chuẩn sản phẩm thực tế.
     - Action cluster trong **content** (không sticky top bar) chỉ dành cho hành động ngữ cảnh trang (Back, Export CSV, Primary Action). Toàn bộ nội dung trang tự động phản hồi theo locale toàn cục.
6. **Forbidden (Common AI Drift)**:
   - NO generic purple/indigo AI gradients or terracotta themes. Tuyệt đối không dùng các màu lạ ngoài bảng màu hệ thống trừ khi Brief chỉ định rõ.
   - NO marketing landing heroes on product/settings/admin screens.
   - NO decorative emoji or floating sticker badges.
   - **Ít dùng Stepper / wizard chrome**: Sản phẩm Scalably gần như không dùng thanh `STEP 1 / 2 / 3`, progress dots hay numbered step rail. Mặc định chỉ H1 + subtitle ngắn. Chỉ gắn stepper khi Intent/Brief **yêu cầu rõ** wizard.
   - **Sidebar-first, ít dùng sticky page header (xem UI root)**: Web/desktop product dùng **sidebar** (rail ~72–80px + menu panel) làm chrome chính; logo ở đáy sidebar. Title / actions nằm **trong content** (H1 + subtitle + action cluster). **CẤM** mặc định gắn sticky top bar `h-[56–64] border-b` + Logo lên mọi màn Lab. Sticky/mobile thin bar chỉ khi Base clone thật sự có. **CẤM** bịa strip Logo / desk badge thay navigation.

## Design Consistency Standards (Quy tắc Tính Đồng Nhất Toàn Diện trong Thiết Kế)

Là một Senior Mobile/Product Designer, **Tính đồng nhất (Consistency - Heuristic #4 của Jakob Nielsen)** là linh hồn quyết định ứng dụng có đạt đẳng cấp chuyên nghiệp hay chỉ là tập hợp chắp vá của các màn hình rời rạc. Khi đặt 5–10 màn hình cạnh nhau trên Canvas, người dùng phải cảm nhận được **ngay lập tức đây là cùng MỘT sản phẩm**.

Mọi thiết kế Lab bắt buộc phải tuân thủ 4 trụ cột đồng nhất sau:

### 1. Visual Consistency (Đồng nhất Thị giác)
- **Hệ thống Bo góc (Unified Radius)**:
  - Nút bấm, Ô input, Badges, Search bar: Đồng nhất `rounded-md` hoặc `rounded-lg` (6px–8px).
  - Thẻ Card, Panel, Modal Dialog: Đồng nhất `rounded-xl` (12px–16px).
  - Tuyệt đối cấm tình trạng màn hình này nút bo vuông chét `rounded-xs`, màn kia lại bo tròn bong bóng `rounded-full` (trừ avatar tròn hoặc status dot).
- **Hệ thống Typography Scale & Line-height**:
  - Tiêu đề trang (H1): Đồng nhất `text-lg` đến `text-xl` (18px–20px), `font-medium` hoặc `font-semibold`.
  - Tiêu đề Card / Section (H2): Đồng nhất `text-[14px]` đến `text-base` (15px–16px), `font-medium`.
  - Body text & Form input: Đồng nhất `text-xs` đến `text-sm` (13px–14px), line-height 150%.
  - Caption / Subtitle / Helper: Đồng nhất `text-[11px]` đến `text-xs` (11px–12px), màu `#777E90`.
  - Tuyệt đối không để mỗi màn hình tự phát minh ra kích thước chữ riêng lẻ.
- **Thang đo khoảng cách (8pt Spacing Grid)**:
  - Luôn sử dụng bước nhảy không gian chuẩn: 4px (`gap-1`), 8px (`gap-2`), 12px (`gap-3` / `p-3`), 16px (`gap-4` / `p-4`), 24px (`gap-6`).

### 2. Structural & Layout Consistency (Đồng nhất Cấu trúc & Bố cục)
- **Shell Sidebar trước, Title block trong content (Standard App Shell — khớp UI root)**:
  - **Desktop / tablet app screens** (Dashboard, Settings, Admin, lists): bố cục `sidebar | content`. Sidebar = community rail + nav menu; **không** thêm sticky top page header chồng lên shell.
  - **Vùng content title (không phải sticky chrome)** — 4 tầng nằm trong main:
    1. *Tag phân hệ / Breadcrumbs* (tuỳ chọn): `[CATEGORY BADGE]` in hoa + `/ Section Name` màu `#777E90`.
    2. *Tiêu đề H1*: Tên màn hình rõ ràng kèm Status Badge (nếu có).
    3. *Mô tả phụ (Subtitle)*: 1-2 dòng tóm tắt mục đích trang (`line-clamp-2`, text `#777E90`).
    4. *Cụm công cụ (Action Cluster)*: Bên phải hàng title (Desktop) hoặc full-width (Mobile): Secondary/Export → Primary Action. **Không** đặt Language switcher ở đây.
  - **Flow / checkout / focused journeys** (không có sidebar full app): ghost Back + H1 trong content; tránh sticky bar + Logo trừ khi clone gốc có.
- **Cấu trúc Dải Thống kê (Unified Metric / Stats Bar)**:
  - Khi hiển thị chỉ số, luôn tuân thủ phân cấp: Nhãn nhỏ phía trên (`text-[10px]–text-[11px]` font-medium `#777E90`) -> Con số lớn trung tâm (`text-lg`–`text-2xl` font-semibold/bold) -> Dấu hiệu xu hướng/delta ở chân (`text-[10px]` xanh/đỏ/thứ cấp).
- **Quy chuẩn chuyển đổi Bảng biểu sang Mobile Card**:
  - Khi xem trên Desktop: Dạng bảng `<table>` với header phẳng `#F8FAFF`.
  - Khi chuyển sang Mobile: 100% đồng nhất chuyển sang dạng danh sách phẳng kẻ vạch (`divide-y divide-[#E6E8EC]`) bên trong khung bo góc, tuyệt đối không màn thì làm thẻ rời lơ lửng, màn thì làm cuộn ngang gây rách trang.

### 3. Functional & Interaction Consistency (Đồng nhất Hành vi & Tương tác)
- **Hệ thống phân cấp nút bấm (Action Hierarchy)**:
  - *Primary Button* (`#36499B` solid): Mỗi màn hình/khung nhìn CHỈ CÓ TỐI ĐA 1 nút hành động chính (Deploy, Create, Back Tier, Claim).
  - *Secondary / Outline Button*: Dùng cho hành động bổ trợ (Export CSV, Draft, Edit, Filter, Back).
  - *Destructive Button* (`#EA3540`): Dùng riêng cho hành động huỷ, xoá, từ chối quyền.
- **Vị trí Controls có tính phản xạ (Predictable Control Placements)**:
  - Nút quay lại (`← Back`): **Luôn ở đầu content / góc trái sát mép ngoài**. `ArrowLeftIcon` + chữ ngắn (`Back` / `戻る`). **CỨNG: không border + màu đen** — chữ và icon `#232323` (không primary blue); class `!border-0 !bg-transparent !text-[#232323]` + icon `text-[#232323]`. **CẤM** ghép Back cạnh Primary ở đáy. Flow Lab: `navigateLabFlow` về màn trước.
  - Nút đóng Dialog (`CloseIcon`): Luôn nằm góc trên cùng bên phải của modal.
  - Vùng chạm ngón cái trên Mobile (Thumb Zone): Các nút CTA dài hoặc hành động quan trọng phải trải full-width hoặc đặt ở Action Dock chân màn hình để dễ chạm một tay.

### 4. Cognitive & Semantic Consistency (Đồng nhất Nhận thức & Ngữ nghĩa)
- **Tính nhất quán của Biểu tượng (Semantic Icons)**:
  - Cùng một icon phải mang cùng một ý nghĩa trên toàn hệ thống: `CopyIcon` luôn là chép mã/ví, `WalletIcon` luôn là tài chính/ví Web3, `CheckIcon` màu xanh `#22BC4D` luôn là trạng thái hoàn thành/bảo đảm.
- **Phong thái Song ngữ (Bilingual Tone & Voice)**:
  - Tiếng Anh: Dùng Title Case ngắn gọn, dứt khoát cho CTA (`Create Pass`, `Export CSV`, `Assign Role`).
  - Tiếng Nhật: Tự nhiên, chuẩn mực UI của Nhật, tránh dịch máy thô cứng (`デプロイ`, `エクスポート`, `下書き`, `ロール変更`).

---

## Product UI parity (critical)

Scalably features are **already complete**. Redesign / reskin changes **presentation**, not product scope.

1. **Do not drop anything** that exists on the base screen: titles, section headings, helper/description copy, labels, placeholders, buttons, links, inputs, toggles, selects, tabs, badges, icons-with-meaning, empty/error/success states, footnotes, etc.
2. Every control and every string has a product purpose. You may restyle, regroup, or reorder — you may **not** omit, merge-away, or “simplify out” a feature surface just to make the layout cleaner.
3. If Brief Items only list some components/colors, that means **prefer those for the restyle** — it does **not** mean rebuild a smaller subset of the page.
4. Before marking `ready`, mentally diff against the base: missing CTA, field, or copy = **not done**.
5. Default posture for `redesign-page` / base-listed Briefs: **stay close to the original** (na ná bản gốc). Change what Brief asks (tokens, listed UI, density tweaks) — do **not** invent a wholly different IA unless Intent explicitly says so.

## Pattern anchoring (critical)

You cannot enumerate every Scalably habit. When something is ambiguous, **anchor to existing product UI** — Reference clones, nearby pages of the same family, `@scalably/ui` defaults, and `src/design-lab/tokens.css` (and `DESIGN_SYSTEM.md` when present).

1. **Same building block → same family language.** Example: if the product (or this page family) already uses **cards** for that kind of content, the new/redesigned screen must feel like **those** cards (radius, border, padding, title/body scale, action placement) — not a generic AI card.
2. Same idea for **tables**, **tabs**, **modals**, **forms**, **list rows**, **toolbars**, **empty states**, **primary/secondary buttons**, etc.: match how Scalably already places and styles them (button order, outline vs solid, denseness, typography steps).
3. **New screen with related traits:** if the Brief is a new frame but the problem is the same class as an existing surface (settings rows, member cards, project table, shop detail…), design by extending that existing pattern — do not introduce a parallel visual system.
4. Prefer product fonts/sizes/colors already in use (Poppins / Noto Sans JP, brand `#36499B`, link `#2772F0`, tokens in `tokens.css`) over invented scales.
5. When Brief colors/components conflict with clone habits, apply Brief Items **on top of** the anchored pattern — restyle the known structure; don’t discard the structure.
6. **Fill the artboard like the base.** Do not default to a narrow `max-w-[960px]` (or similar) column that leaves a large empty right band on desktop Lab sizes. Match the base’s width system (e.g. aside + `flex-1`, full-bleed content).

### Prompt history = Brief was copied (not “start” yet)

Copy AI from the Brief tray writes:

- [`brief-active/PROMPT_HISTORY.json`](brief-active/PROMPT_HISTORY.json) — rolling log
- [`brief-active/PROMPT_LATEST.json`](brief-active/PROMPT_LATEST.json) — head signal (`queued` → `active` → `done`)

`queued` = designer only copied — **do not** treat Studio skeleton as already running.

If the paste contains `BRIEF_SIGNAL` / `PROMPT_ID: ph-…`, or `PROMPT_LATEST` is `queued`/`active`, treat this turn as a Brief UI job.

### Continuous Prompt Polling & Auto-Pickup (Zero-Waiting Rule)
- **Tự động nhận diện Prompt mới**: Ở đầu và cuối mỗi lượt thực thi, Agent LUÔN LUÔN đọc `brief-active/PROMPT_LATEST.json` (và `brief-active/PROMPT_JOBS.json` nếu có).
- Nếu phát hiện `status === "active"` hoặc `signal === "active"` (do người dùng vừa ấn **Run AI** trên Studio từ Brief Tray hoặc Element Popover):
  Agent **BẮT TAY VÀO LÀM NGAY LẬP TỨC** trong cùng lượt đó, không được dừng lại hoặc để người dùng phải chat nhắc nhở.
- **Parallel Run AI = Lab multitask (bắt buộc)**: Khi đã có job screen `active` mà designer bấm Run AI tiếp, Studio ghi job `dispatchMode: "parallel"` vào `PROMPT_JOBS.json` và `watch-brief` mở **Antigravity chat mới** (không `-r`). Multitask **PHẢI** đi qua Design Lab — mỗi job một skeleton trên Board + một (hoặc pack) Lab frame thật (`#lab/<frameId>`). Cấm coi “chỉ dispatch CLI / noop” là xong. Prompt có `[PARALLEL_JOB]` / `PROMPT_ID`. Agent song song **BẮT BUỘC**:
  1. Dùng `generatingFrameId` / frameId **riêng** — không sửa đè frame của job khác; đăng ký `registry.ts` + file trong `src/design-lab/frames/`.
  2. Khi xong ghi `LAB_STATUS.json` kèm `"promptId":"<PROMPT_ID>"`, `"status":"ready"`, `"frameId"` / `"frameIds"` Lab thật để Studio reveal đúng pack.
  3. Element Inspect lúc **đang có screen job busy** cũng đi **parallel chat** (không `-r`); vẫn `scope: element` — không spawn skeleton màn mới, chỉ sửa element/frame đích. Lúc idle thì element vẫn primary.
- **Quy tắc duy trì Reactive Wakeup ngầm VĨNH CỬU**:
  Vì ứng dụng Scalably Design Playground hoạt động chủ yếu thông qua tương tác AI trực tiếp từ trình duyệt (Run AI trên Brief Tray, Element Chat Popover), Agent **BẮT BUỘC LUÔN LUÔN DUY TRÌ TIẾN TRÌNH NGẦM `node scripts/watch-and-wake.mjs`** ở cuối mỗi turn. Khi người dùng click Run AI trên web, tiến trình này sẽ kích hoạt Reactive Wakeup đánh thức Agent ngay lập tức mà không cần người dùng phải gõ tin nhắn nhắc nhở trong IDE.
- **Quy tắc giải phóng Skeleton (Watchdog Prevention)**:
  Không bao giờ để `brief-active/LAB_STATUS.json` ở trạng thái `"status": "generating"` kéo dài mà không có cập nhật. Khi hoàn tất code frame, lập tức ghi `"status": "ready"` để Studio gỡ bỏ skeleton và hiển thị UI thực tế. Studio có tích hợp cơ chế tự động Watchdog 45 giây để tự huỷ skeleton nếu AI không phản hồi kịp, tránh treo màn hình của designer.

### Live Design Lab (no F5)

1. **When you start:** write [`brief-active/LAB_STATUS.json`](brief-active/LAB_STATUS.json) `{ "status":"generating", "frameId":"gen-…" }` (use `generatingFrameId` from PROMPT_LATEST if present). Studio then shows the % skeleton and opens Design.
2. **First paint fast:** create/register Lab frame(s) under `src/design-lab/frames/` + `registry.ts` (HMR — no F5). For a multi-screen pack, register every screen early.
3. **When ready (single screen):**

```json
{ "status": "ready", "frameId": "your-lab-frame-id", "message": "Done" }
```

4. **When ready (multi-screen pack):** `frameId` = primary (first / entry screen); `frameIds` = all frames in the pack:

```json
{
  "status": "ready",
  "frameId": "flow-step-1",
  "frameIds": ["flow-step-1", "flow-step-2", "flow-step-3"],
  "connectors": [],
  "message": "New flow · 3 screens"
}
```

Studio fades UI in at the skeleton slot (primary `frameId`) and marks the prompt history entry `done`. Other frames stay on the Lab board.

**Board flow arrows (KHÔNG TỰ Ý GẮN MŨI TÊN — ĐỂ DESIGNER NỐI THỦ CÔNG MANUAL):**
- **QUY TẮC BẮT BUỘC**: Khi tạo mới bất kỳ Flow hay màn hình nào, TUYỆT ĐỐI **KHÔNG** tự ý sinh sẵn các mũi tên liên kết (luôn để `"connectors": []` trong `LAB_STATUS.json`).
- Việc nối luồng giữa các UI elements hoàn toàn do **Designer tự thao tác thủ công (manual)** bằng công cụ **Connect** trên thanh Board toolbar dưới đáy (click UI element trên frame A rồi click UI element trên frame B).
- Không bao giờ tự động chèn connector vào status file hay tự xâu chuỗi màn hình. Mọi mũi tên phải do người dùng tự vẽ.

**Position & Skeleton Loading Slot (Vị trí Loading & Thay thế In-place):**
- **Redesign 1 screen ĐÃ CÓ SẴN trong Lab**: Skeleton loading sẽ hiển thị **ngay tại vị trí của screen đó** (thay thế in-place màn hình đang redesign trong suốt thời gian generating). Khi AI hoàn thành (`ready`), sản phẩm mới sẽ thay thế loading **ngay tại chính vị trí đó**, giữ nguyên tọa độ và thứ tự hiển thị.
- **Tạo mới screen (`new-screen`), Component mới (`ui-component`), hoặc Redesign screen CHƯA CÓ trong Lab**: Skeleton loading sẽ hiển thị ở **1 group mới và luôn nằm ở hàng/lane DƯỚI CÙNG** của Board canvas. Khi AI hoàn thành (`ready`), các màn hình sản phẩm sẽ thay thế loading **ngay tại đúng group và vị trí dưới cùng đó**, không nhảy lên các hàng trên.
- Ready frames are pinned to the same canvas X/Y as their skeletons (`frameIds[i]` ↔ skeleton `i`). Do not expect the result to jump to another board slot.
