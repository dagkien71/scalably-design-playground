# Scalably Canonical Reuse Rules (Hệ thống Giữ Chuẩn vs Làm Mới)

> [!IMPORTANT]
> **STEP 0 — BẮT BUỘC ĐỌC UI ROOT TRƯỚC KHI CODE (Áp dụng ngầm cho MỌI yêu cầu thiết kế/sửa UI, kể cả khi user không chọn Reference hay không nhắc trong prompt)**:
> Tuyệt đối không thiết kế "mù" trong chân không. **TRƯỚC KHI viết bất kỳ `.tsx` nào**, AI BẮT BUỘC dùng `read_file` mở xem tối thiểu 1–2 ảnh chụp **Live UI Root** trong `src/cloned-pages/*.png` cùng phân hệ để neo đúng cấu trúc, bố cục thẻ, bảng, form, sidebar và mật độ hiển thị của sản phẩm thật:
> - **Workspace / Community Root**: `src/cloned-pages/auth-community-147.png`, `src/cloned-pages/auth-home.png`
> - **Passes / Create / Detail / Store**: `src/cloned-pages/auth-access-limited-cards.png`, `src/cloned-pages/auth-community-project.png`, `src/cloned-pages/auth-community-project-create-pass.png`, `src/cloned-pages/auth-community-project-pass-detail.png`
> - **Settings / Profile**: `src/cloned-pages/auth-community-settings.png`, `src/cloned-pages/auth-settings.png`, `src/cloned-pages/auth-profile.png`
> - **Dashboard / Orders / Members / Campaigns**: `src/cloned-pages/auth-dashboard-147.png`, `src/cloned-pages/auth-dashboard-orders.png`, `src/cloned-pages/auth-community-147-members.png`, `src/cloned-pages/auth-community-campaigns.png`
> - **Auth / Checkout**: `src/cloned-pages/login.png`, `src/cloned-pages/auth-community-checkout.png`
>
> **NGUYÊN TẮC TỰ ĐỘNG (Keep vs New)**:
> AI luôn phải phân tách rõ **"Khung xương & Gạch chuẩn của dự án" (PHẢI GIỮ & TÁI SỬ DỤNG)** với **"Nghiệp vụ & Trải nghiệm mới" (ĐƯỢC SÁNG TẠO)**.
> Nguyên tắc vàng: **Sáng tạo flow & bố cục nghiệp vụ mới bằng những viên gạch `@scalably/ui` và shell `ScalablyProjectShell.tsx` sẵn có — TUYỆT ĐỐI KHÔNG tự nung gạch mới.**

---

## 1. Bảng Phân Loại "Cái nào GIỮ" vs "Cái nào LÀM MỚI"

### A. PHẢI GIỮ & TÁI SỬ DỤNG 100% (Product Shell & `@scalably/ui` Ecosystem)

Trước khi viết bất kỳ component UI nào, kiểm tra trong danh mục bên dưới (`@scalably/ui` + `ScalablyProjectShell.tsx` + `LabModal`). Hễ dự án đã có **BẮT BUỘC import dùng lại**:

| Nhóm Component | Thành phần có sẵn BẮT BUỘC dùng lại | Cấm tự chế |
|---|---|---|
| **1. Shell & Điều hướng** | `ScalablyProjectSidebarShell` (`../ScalablyProjectShell`), `E2eFlowShell`, `@scalably/ui`: `Sidebar` (`SidebarRail`, `SidebarPanel`, `SidebarFooter`, `WorkspaceList`), `Breadcrumb` (`BreadcrumbList`), `BottomNavigation` / `BottomNavigationV2`, `Drawer`, `DropdownMenu`, `MultiLevelDropdown` | Cấm tự dựng `<aside>` / `*Sidebar` mới hoặc header nav lệch hệ thống |
| **2. Tabs & Chuyển view** | `ScalablyProjectTabs` (`../ScalablyProjectShell`), `@scalably/ui`: `TabItem`, `Tabs` (`TabsList`, `TabsTrigger`, `TabsContent`), `ViewToggle` (Grid/List), `Pagination` | Cấm tạo tab bar hoặc pagination bằng `<button>` / `<div>` thủ công |
| **3. Cards, Bảng & Hiển thị dữ liệu** | `ScalablyProjectCard` (`../ScalablyProjectShell`), `@scalably/ui`: `Card` (`Header`, `Title`, `Description`, `Content`, `Footer`, `Media`, `Action`), `GalleryCard`, `Table` (`TableRoot`, `TableHeader`, `TableRow`, `TableHead`, `TableCell`, `TableEmpty`), `List` (`ListItem`, `ListItemAvatar`, `ListItemText`), `Accordion`, `Collapsible`, `Divider`, `Carousel`, `ImageGallery`, `MediaGallery`, `RichTextViewer` | Cấm tạo card `rounded-2xl` bóng đổ dày, cấm card-in-card lồng nhau trên mobile, cấm dùng `<table>` thô khi cần Data Table chuẩn |
| **4. Search, Input & Forms** | `ScalablyProjectSearch` (`../ScalablyProjectShell`), `@scalably/ui`: `SearchInput`, `Input`, `PasswordInput`, `TextField`, `Textarea`, `Select`, `TagInput`, `DateInput`, `DatePicker`, `MonthInput`, `YearInput`, `TimePicker`, `QuantityInput`, `CheckBox`, `CheckBoxGroup`, `Radio`, `RadioGroup`, `Switch`, `MultipleSelectionButton`, `OtpInput`, `CodeInput`, `PinInput`, `Slider`, `RangeSlider`, `FileUpload`, `DragableList`, `ImageCrop`, `RichTextEditor`, `Form`, `FormField`, `FormLabel`, `FormHelperText`, `FormErrorSummary` | Cấm 100% `<button>`, `<input>`, `<select>`, `<textarea>` HTML thô |
| **5. Trạng thái, Huy hiệu & Feedback** | `@scalably/ui`: `Badge`, `StatusBadge`, `Tag`, `VerifiedBadge`, `StatusCheckmark`, `Avatar` (`AvatarImage`, `AvatarFallback`, `AvatarGroup`, `ProfileAvatar`, `GroupAvatar`), `Alert`, `EmptyState`, `Skeleton`, `SkeletonText`, `LoadingSpinner`, `LoadingScreen`, `ProgressBar`, `CircularProgress`, `MiniProgressRing`, `Countdown`, `Rating`, `Toast`, `Tooltip`, `Popover`, `BackToTop` | Cấm badge cầu vồng nhiều màu, cấm chế empty state/toast thủ công khi `@scalably/ui` đã có sẵn |
| **6. Nút bấm & Modal** | `@scalably/ui`: `Button`, `IconButton`, `ConfirmDialog`, `PromptDialog`, `CelebrationModal` · **Riêng Modal/Drawer trong Lab BẮT BUỘC bọc `LabModal`** (`../labPortal`) | Cấm bare `Modal` (bị portal thoát khỏi artboard), cấm `<button>` thô |
| **7. Brand & 120+ Icons SVG** | `AppLogo`, `Logo`, `IconLogo`, `CampaignLogo`, `ScalablyIcon`, và toàn bộ SVG icons trong `@scalably/ui` (`HomeIcon`, `DigitalCardIcon`, `StoreIcon`, `UsersIcon`, `ShoppingBagIcon`, `LinkIcon`, `SocialCampaignIcon`, `GlobeIcon`, `SearchIcon`, `FilterIcon`, `PlusIcon`, `SettingsIcon`, `BellIcon`, `ArrowLeftIcon`, `LineIcon`, `GoogleIcon`…) — tra [`SCALABLY_UI_CATALOG.md`](SCALABLY_UI_CATALOG.md) | Cấm 100% `import ... from 'lucide-react'` trong `src/design-lab/frames/*` |
| **8. Ngôn ngữ & Responsive Artboard** | `useLabLocale()` (`../labLocale`) để đọc `locale` (`en`/`ja`), `useArtboardDevice()` (`../useArtboardDevice`) cho responsive `390 / 768 / 1280` | Cấm gắn nút switch `[EN | JA]` bên trong màn hình con; cấm `md:`/`lg:` breakpoint theo trình duyệt; Mobile `390px` cấm scroll ngang & cấm content outbox |

---

### B. ĐƯỢC PHÉP SÁNG TẠO MỚI (Business Flow & Screen Composition)

Khi thiết kế tính năng mới / luồng mới / cải tiến UX:
1. **Kiến trúc thông tin riêng của tính năng mới (Domain IA)**: Sắp xếp các section, banner/hero nghiệp vụ, filter toolbar, grid thẻ sản phẩm, bảng thống kê, form tạo/chỉnh sửa, drawer xem trước… phục vụ đúng bài toán mới.
2. **Luồng đa màn hình & tương tác trạng thái (Flows & States)**: Thiết kế trải nghiệm chuyển bước, empty/loading/error/success state, lọc dữ liệu thật, preview chi tiết, xác nhận hành động.
3. **Nền & điểm nhấn nội dung**: Giữ DNA màu Enterprise Nhật Bản (`#36499B` primary, `#F8FAFF` nền, `#FFFFFF` card, `#E6E8EC` hairline, `#232323` chữ chính, `#777E90` phụ, radius `rounded-lg` / `rounded-md` / `rounded`).

---

## 2. Quy trình tự kiểm trước khi viết 1 dòng code UI

1. **Hỏi trước khi code**: Màn hình này cần thành phần nào? (Sidebar? Tabs? Search? Filter? Table? DatePicker? Upload? QuantityInput? EmptyState? Switch? Select? Pagination? Card? Modal?)
2. **Ánh xạ 1:1** sang `@scalably/ui` + `ScalablyProjectShell.tsx` + `LabModal`.
3. **Chỉ viết layout wrapper** (`div`, flex/grid Tailwind với token chuẩn) để **ghép** các component đó lại thành màn hình mới.
4. **Kiểm chứng bắt buộc sau khi code**:
   ```bash
   npx tsc -p . --noEmit
   npm run check:ui-compliance
   ```
