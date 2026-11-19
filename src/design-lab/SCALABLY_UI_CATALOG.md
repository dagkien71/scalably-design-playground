# Scalably UI Component & Icon Catalog (`@scalably/ui`)

> **QUY TẮC BẮT BUỘC (MANDATORY RULE FOR ALL AI AGENTS & DEVELOPERS)**:
> 1. **TUYỆT ĐỐI CẤM** dùng các thẻ HTML thô: `<button>`, `<input>`, `<select>`, `<textarea>`, `<input type="checkbox">`, `<input type="radio">`.
> 2. **TUYỆT ĐỐI CẤM** cài đặt hay import từ thư viện icon bên ngoài (như `lucide-react`, `heroicons`, `react-icons`) cho các icon đã có sẵn trong `@scalably/ui`.
> 3. **BẮT BUỘC 100%** sử dụng các component và icon chuẩn từ `@scalably/ui` theo bảng đối chiếu dưới đây.

---

## 1. Bảng đối chiếu bắt buộc (HTML Tag → `@scalably/ui`)

| Thẻ HTML bị cấm | Component `@scalably/ui` bắt buộc dùng | Ví dụ cách dùng |
|------------------|----------------------------------------|-----------------|
| `<button>` | `Button`, `IconButton`, `MultipleSelectionButton` | `<Button variant="default">Verify Email</Button>` |
| `<input type="text/email/etc">` | `Input`, `SearchInput`, `PasswordInput` | `<Input type="email" placeholder="alice@gmail.com" />` |
| `<input>` OTP (từng ô) | `OtpInput`, `CodeInput`, `PinInput` | `<OtpInput value={otp} onChange={setOtp} length={6} />` |
| `<input type="checkbox">` | `CheckBox`, `CheckBoxGroup` | `<CheckBox checked={agree} onChange={setAgree} label="I agree" />` |
| `<input type="radio">` | `Radio`, `RadioGroup` | `<RadioGroup value={val} onChange={setVal}><Radio value="1" /></RadioGroup>` |
| `<input type="date">` | `DateInput`, `DatePicker`, `MonthInput` | `<DateInput value={date} onChange={setDate} />` |
| `<input type="number">` | `QuantityInput` | `<QuantityInput value={qty} onChange={setQty} />` |
| `<select>` | `Select`, `DropdownMenu` | `<Select options={items} value={val} onChange={setVal} />` |
| `<textarea>` | `Textarea`, `TextField` | `<Textarea rows={4} placeholder="..." />` |
| Bảng `<table>` thô | `Table`, `TableHeader`, `TableHead`, `TableRow`, `TableCell`, `TableBody` | `<Table><TableHeader><TableRow><TableHead>Col</TableHead></TableRow></TableHeader>...</Table>` |
| Tab Navigation | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `TabItem` | `<Tabs value={tab}><TabsList><TabsTrigger value="1">Tab 1</TabsTrigger></TabsList></Tabs>` |
| Phân trang | `Pagination` | `<Pagination page={1} totalPages={10} onPageChange={...} />` |
| Thông báo lỗi/thành công | `Alert`, `AlertTitle`, `AlertDescription` | `<Alert variant="destructive"><AlertTitle>Error</AlertTitle></Alert>` |
| Badge / Tag / Status | `Badge`, `StatusBadge`, `Tag`, `VerifiedBadge` | `<Badge variant="primary">New</Badge>` |
| Hộp Avatar người dùng | `Avatar`, `AvatarImage`, `AvatarFallback`, `AvatarGroup` | `<Avatar><AvatarFallback>SC</AvatarFallback></Avatar>` |
| Logo Scalably | `Logo`, `AppLogo`, `IconLogo`, `CampaignLogo`, `ScalablyIcon` | `<Logo variant="dark" />` hoặc `<ScalablyIcon />` |
| Loading spinner | `LoadingSpinner`, `CircularProgress`, `ProgressBar` | `<LoadingSpinner size="md" />` |
| Modal Popup (trong Lab) | `LabModal` (`src/design-lab/labPortal.tsx`) | `<LabModal isOpen={isOpen} onClose={() => setIsOpen(false)} title="...">...</LabModal>` |

---

## 2. Kho Icon SVG nội bộ có sẵn trong `@scalably/ui`

`@scalably/ui` có sẵn hơn **120+ icon chuẩn**, đồng bộ hoàn hảo với độ dày stroke và tỷ lệ của Scalably. Không dùng icon từ nguồn khác khi đã có ở đây:

### A. Mạng xã hội & Nền tảng (Brand Icons)
`LineIcon`, `GoogleIcon`, `DiscordIcon`, `TelegramIcon`, `TelegramIconClip`, `TelegramForumIcon`, `XIcon`, `YoutubeIcon`, `FacebookIcon`, `InstagramIcon`, `SlackIcon`, `TiktokIcon`, `TwitchIcon`, `LinkedInIcon`, `KakaoTalkIcon`, `LarkIcon`, `GmailIcon`, `RedditIcon`, `DeepLIcon`

### B. Điều hướng & Mũi tên (Navigation & Arrows)
`ArrowLeftIcon`, `ArrowRightIcon`, `ArrowUpIcon`, `ArrowDownIcon`, `ArrowUpRightIcon`, `ChevronRightIcon`, `BackIcon`, `ForwardIcon`, `DownwardArrow`, `ToFirstIcon`, `ToLastIcon`, `ToNextIcon`, `ToPreviousIcon`

### C. Trạng thái & Quốc kỳ (Status & Flags)
`CheckIcon`, `CloseIcon`, `StatusCheckmark`, `BlueTick`, `ErrorIcon`, `WarnIcon`, `SuccessIcon`, `InfoIcon`, `InfoCircleIcon`, `HelpCircleIcon`, `QuestionIcon`, `FlagEnIcon`, `FlagJaIcon`, `FlagGbIcon`, `FlagUsIcon`, `JapanFlagIcon`, `UnitedKingdomFlagIcon`, `UnitedStatesFlagIcon`

### D. Thao tác & Công cụ (Actions & Tools)
`SearchIcon`, `SettingsIcon`, `SettingIcon`, `CopyIcon`, `CopyPlusIcon`, `DeleteIcon`, `EditIcon`, `PencilEdit`, `DuplicateIcon`, `CloneIcon`, `DownloadIcon`, `CloudUploadIcon`, `FileUploadIcon`, `VideoUploadIcon`, `ImageUploadIcon`, `ExportIcon`, `ImportIcon`, `FilterIcon`, `ResetIcon`, `RedoIcon`, `UndoIcon`, `RotateLeftIcon`, `RotateRightIcon`, `OpenInNewIcon`, `ExternalLinkIcon`, `LinkIcon`, `UnlinkIcon`, `ShareIcon`

### E. Tài chính, Ví & Mua sắm (Commerce & Wallet)
`WalletIcon`, `WalletFilledIcon`, `CartIcon`, `ShoppingBagIcon`, `ShoppingBagFilledIcon`, `DeliveryIcon`, `ShippingIcon`, `TruckIcon`, `DigitalCardIcon`, `PercentIcon`

### F. Giao diện người dùng phổ biến (Common UI Icons)
`BellIcon`, `BellFilledIcon`, `UserIcon`, `UserFilledIcon`, `UsersIcon`, `UsersFilledIcon`, `UsersPlusIcon`, `UserJoinIcon`, `UserLeaveIcon`, `HomeIcon`, `HomeFilledIcon`, `LockIcon`, `LockKeyholeIcon`, `UnlockIcon`, `GreyUnlockIcon`, `BlueLockIcon`, `ShieldIcon`, `ShieldLockIcon`, `EyeIcon`, `EyeSlashIcon`, `CalendarIcon`, `CalendarStarIcon`, `FolderIcon`, `FileIcon`, `FileTextIcon`, `DocumentIcon`, `StoreIcon`, `StoreFilledIcon`, `DashboardIcon`, `GridIcon`, `LayoutGridIcon`, `ListIcon`, `ListBulletIcon`, `ListNumberIcon`, `MessageIcon`, `ChatBubbleIcon`, `HeadphoneIcon`, `HeadsetIcon`, `CameraIcon`, `ImageIcon`, `VideoIcon`, `PlayIcon`, `PauseCircleIcon`, `StarIcon`, `LikeIcon`, `LikeFilledIcon`, `SparklesIcon`, `MagicIcon`, `AiIcon`, `GenerateIcon`, `PlusIcon`, `MinusIcon`

---

## 3. Cấu trúc Component mẫu chuẩn (Golden Standard Example)

```tsx
import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Input,
  OtpInput,
  CheckBox,
  Logo,
  ArrowLeftIcon,
  CheckIcon,
  LineIcon,
  FlagEnIcon,
  FlagJaIcon
} from '@scalably/ui'

export function SampleScalablyFrame() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [agree, setAgree] = useState(false)

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[600px] bg-[#F8FAFF] p-6 flex flex-col items-center justify-center">
        <div className="w-full max-w-[420px] bg-white border border-[#E6E8EC] rounded-lg p-6 shadow-xs">
          {/* Logo nội bộ */}
          <div className="flex justify-center mb-4">
            <Logo variant="dark" />
          </div>

          {/* Input chuẩn */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-normal text-[#6B7280] mb-1.5">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alice@gmail.com"
              />
            </div>

            {/* OTP component chuẩn */}
            <div>
              <label className="block text-xs font-normal text-[#6B7280] mb-1.5">Verify Code</label>
              <OtpInput length={6} value={otp} onChange={setOtp} />
            </div>

            {/* CheckBox chuẩn */}
            <CheckBox
              checked={agree}
              onChange={setAgree}
              label="I agree to Terms & Privacy Policy"
            />

            {/* Button chuẩn */}
            <Button variant="default" className="w-full">
              Submit
            </Button>

            {/* Social Button với icon nội bộ */}
            <Button variant="outline" className="w-full gap-2">
              <LineIcon className="w-4 h-4 text-[#06C755]" />
              Continue with LINE
            </Button>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
```
