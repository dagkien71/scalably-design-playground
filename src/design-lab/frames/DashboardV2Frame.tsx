import React, { useMemo, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  BellIcon,
  Button,
  CalendarIcon,
  Card,
  CartIcon,
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  DashboardIcon,
  DigitalCardIcon,
  DownloadIcon,
  ExportIcon,
  FileTextIcon,
  FilterIcon,
  IconButton,
  InfoCircleIcon,
  Input,
  OpenInNewIcon,
  ResetIcon,
  ScalablyUIProvider,
  SearchInput,
  Select,
  StatusBadge,
  StoreIcon,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  UsersIcon,
} from "@scalably/ui";
import { useLabLocale } from "../labLocale";
import { LabModal } from "../labPortal";
import { useArtboardDevice } from "../useArtboardDevice";

const PRIMARY = "#36499B";
const INFO = "#2772F0";
const SUCCESS = "#22BC4D";
const DANGER = "#EA3540";
const WARNING = "#F59E0B";
const INK = "#232323";
const MUTED = "#777E90";
const BORDER = "#E6E8EC";
const PAGE = "#F8FAFF";
const WHITE = "#FFFFFF";

type DashTab = "members" | "tracking" | "marketing" | "reviews";
type ChartGranularity = "day" | "month";
type NavSection = "shop" | "campaign" | "review";

type OrderRow = {
  id: string;
  buyer: string;
  item: string;
  amount: string;
  status: "delivered" | "paid" | "delivering" | "refund";
};

const ORDER_ROWS: OrderRow[] = [
  {
    id: "ORD-88421",
    buyer: "Kenji T.",
    item: "VIP Season Pass",
    amount: "¥12,800",
    status: "delivered",
  },
  {
    id: "ORD-88402",
    buyer: "Aoi Tanaka",
    item: "Arena Tee · Black",
    amount: "¥4,200",
    status: "paid",
  },
  {
    id: "ORD-88391",
    buyer: "Alex Vance",
    item: "Member Card Bundle",
    amount: "¥8,600",
    status: "delivering",
  },
  {
    id: "ORD-88370",
    buyer: "Yuki Mori",
    item: "Guest Invite Pack",
    amount: "¥2,100",
    status: "refund",
  },
  {
    id: "ORD-88355",
    buyer: "Chloe D.",
    item: "Digital Sticker Set",
    amount: "¥980",
    status: "delivered",
  },
  {
    id: "ORD-88340",
    buyer: "Daiki Sato",
    item: "VIP Season Pass",
    amount: "¥12,800",
    status: "paid",
  },
];

const CHART_DAY = [
  42, 58, 36, 72, 64, 88, 76, 95, 68, 110, 98, 124, 86, 118, 132,
];
const CHART_MONTH = [180, 220, 195, 260, 310, 278, 340];

const NAV_SHOP = [
  {
    id: "products",
    en: "Product List",
    ja: "商品一覧",
    icon: FileTextIcon,
    badge: "18",
  },
  {
    id: "orders",
    en: "Orders History",
    ja: "注文履歴",
    icon: CartIcon,
    badge: "12",
  },
  {
    id: "about",
    en: "About Us",
    ja: "About Us",
    icon: InfoCircleIcon,
  },
  {
    id: "member-store",
    en: "Member Card Store",
    ja: "メンバーカードストア",
    icon: DigitalCardIcon,
    badge: "VIP",
  },
] as const;

function copy(isJa: boolean, en: string, ja: string) {
  return isJa ? ja : en;
}

const PROFIT_RATIO = 0.9;
const X_LABELS_DAY = ["Oct 18", "Oct 25", "Nov 1", "Nov 8", "Nov 16"];
const X_LABELS_MONTH = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

function pointLabels(count: number): string[] {
  if (count === CHART_MONTH.length) return X_LABELS_MONTH;
  const start = new Date(2024, 9, 18).getTime();
  const span = 29 * 86400000;
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });
  return Array.from({ length: count }, (_, i) =>
    fmt.format(new Date(start + (span * i) / Math.max(count - 1, 1))),
  );
}

function SalesChart({
  values,
  height,
  revenueLabel,
  profitLabel,
}: {
  values: number[];
  height: number;
  revenueLabel: string;
  profitLabel: string;
}) {
  const profit = values.map((v) => Math.round(v * PROFIT_RATIO));
  const max = Math.ceil(Math.max(...values, 1) / 50) * 50;
  const w = 600;
  const h = 100;
  const n = values.length;
  const [hover, setHover] = useState<number | null>(null);
  const active = hover ?? n - 1;
  const xPct = (i: number) => (i / Math.max(n - 1, 1)) * 100;
  const yPct = (v: number) => 100 - ((v / max) * (h - 6) + 3);
  const toPts = (arr: number[]) =>
    arr
      .map((v, i) => `${(i / Math.max(n - 1, 1)) * w},${h - (v / max) * (h - 6) - 3}`)
      .join(" ");
  const revPts = toPts(values);
  const proPts = toPts(profit);
  const ticks = [max, Math.round(max / 2), 0];
  const labels = pointLabels(n);
  const axis = n > 8 ? X_LABELS_DAY : X_LABELS_MONTH;
  const tipLeft = xPct(active);
  const tipShift = tipLeft > 70 ? "-100%" : tipLeft < 30 ? "0%" : "-50%";

  return (
    <div className="flex gap-2 min-w-0">
      <div
        className="flex flex-col justify-between text-[10px] tabular-nums text-[#777E90] shrink-0 text-right"
        style={{ height }}
      >
        {ticks.map((t) => (
          <span key={t}>¥{t}k</span>
        ))}
      </div>
      <div className="flex-1 min-w-0">
        <div
          className="relative"
          style={{ height }}
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const ratio = (e.clientX - r.left) / Math.max(r.width, 1);
            setHover(
              Math.min(n - 1, Math.max(0, Math.round(ratio * (n - 1)))),
            );
          }}
        >
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="absolute inset-0 w-full h-full block"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <linearGradient id="dv2-rev-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={PRIMARY} stopOpacity="0.14" />
                <stop offset="100%" stopColor={PRIMARY} stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 0.5, 1].map((r) => (
              <line
                key={r}
                x1="0"
                x2={w}
                y1={r * (h - 1) + 0.5}
                y2={r * (h - 1) + 0.5}
                stroke={BORDER}
                strokeWidth="1"
                strokeDasharray={r === 1 ? undefined : "3 3"}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <polyline
              fill="url(#dv2-rev-fill)"
              stroke="none"
              points={`0,${h} ${revPts} ${w},${h}`}
            />
            <polyline
              fill="none"
              stroke={SUCCESS}
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray="4 3"
              points={proPts}
              vectorEffect="non-scaling-stroke"
            />
            <polyline
              fill="none"
              stroke={PRIMARY}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={revPts}
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={(xPct(active) / 100) * w}
              x2={(xPct(active) / 100) * w}
              y1="0"
              y2={h}
              stroke={PRIMARY}
              strokeOpacity="0.35"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* focus dots (HTML so they stay round under stretched SVG) */}
          <span
            className="absolute w-2.5 h-2.5 rounded-full border-2 border-white -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: `${xPct(active)}%`,
              top: `${yPct(values[active])}%`,
              background: PRIMARY,
            }}
          />
          <span
            className="absolute w-2.5 h-2.5 rounded-full border-2 border-white -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: `${xPct(active)}%`,
              top: `${yPct(profit[active])}%`,
              background: SUCCESS,
            }}
          />

          {/* tooltip */}
          <div
            className="absolute top-0 z-10 pointer-events-none rounded-md border border-[#E6E8EC] bg-white px-2.5 py-1.5 shadow-[0_4px_16px_rgba(3,7,18,0.06)] min-w-[112px]"
            style={{ left: `${tipLeft}%`, transform: `translateX(${tipShift})` }}
          >
            <p className="text-[10px] font-medium text-[#777E90]">
              {labels[active]}
            </p>
            <p className="flex items-center justify-between gap-3 text-[11px] text-[#232323]">
              <span className="inline-flex items-center gap-1 min-w-0">
                <span
                  className="w-1.5 h-1.5 rounded-sm shrink-0"
                  style={{ background: PRIMARY }}
                />
                <span className="truncate">{revenueLabel}</span>
              </span>
              <span className="tabular-nums font-medium">
                ¥{values[active]}k
              </span>
            </p>
            <p className="flex items-center justify-between gap-3 text-[11px] text-[#232323]">
              <span className="inline-flex items-center gap-1 min-w-0">
                <span
                  className="w-1.5 h-1.5 rounded-sm shrink-0"
                  style={{ background: SUCCESS }}
                />
                <span className="truncate">{profitLabel}</span>
              </span>
              <span className="tabular-nums font-medium">
                ¥{profit[active]}k
              </span>
            </p>
          </div>
        </div>
        <div className="flex justify-between mt-1.5 text-[10px] text-[#777E90]">
          {axis.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
function MetricPill({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: number | string;
  tone?: "success" | "warning" | "danger" | "neutral" | "info";
}) {
  const colors =
    tone === "success"
      ? "bg-[#ECF9F0] text-[#167A33]"
      : tone === "warning"
        ? "bg-[#FFF7E8] text-[#9A6700]"
        : tone === "danger"
          ? "bg-[#FDECEE] text-[#B42318]"
          : tone === "info"
            ? "bg-[#EAF1FE] text-[#1B4FD8]"
            : "bg-[#F2F4F7] text-[#475467]";
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium ${colors}`}
    >
      <span className="opacity-80">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

function IssuanceBlock({
  title,
  total,
  history,
  subs,
  isMobile,
}: {
  title: string;
  total: number;
  history: { label: string; value: number }[];
  subs: {
    label: string;
    value: number;
    tone: "success" | "danger" | "warning" | "neutral";
  }[];
  isMobile: boolean;
}) {
  return (
    <div className={`min-w-0 ${isMobile ? "px-2.5 py-3" : "p-4"} space-y-3`}>
      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#777E90] uppercase tracking-wide">
            {title}
          </p>
          <p className="text-xl font-semibold tabular-nums text-[#232323] tracking-tight">
            {total.toLocaleString()}
          </p>
        </div>
      </div>
      <div
        className={`grid ${isMobile ? "grid-cols-1 gap-3" : "grid-cols-2 gap-4"}`}
      >
        <div className="min-w-0 space-y-2">
          <p className="text-[12px] font-medium text-[#232323]">
            {title.includes("Pass") || title.includes("パス")
              ? title.includes("パス")
                ? "パス発行履歴"
                : "Pass Issuance History"
              : title.includes("商品")
                ? "商品発行履歴"
                : "Product Issuance History"}
          </p>
          <ul className="space-y-1.5">
            {history.map((h) => (
              <li
                key={h.label}
                className="flex items-center justify-between gap-2 text-[12px]"
              >
                <span className="text-[#777E90] truncate min-w-0">
                  {h.label}
                </span>
                <span className="tabular-nums font-medium text-[#232323] shrink-0">
                  {h.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 space-y-2">
          <p className="text-[12px] font-medium text-[#232323]">
            {title.includes("パス") || title.includes("商品")
              ? "サブスクリプション管理"
              : "Subscription Management"}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {subs.map((s) => (
              <MetricPill
                key={s.label}
                label={s.label}
                value={s.value}
                tone={s.tone}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Creator Dashboard v2 — Lab redesign of auth-dashboard (Group Dashboard).
 * Full product parity: sidebar, tabs, sales summary, chart, order management,
 * issuance/subscription overview. Interactive filters + export modal.
 */
export default function DashboardV2Frame() {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice();
  const { locale } = useLabLocale();
  const isJa = locale === "ja";

  const [tab, setTab] = useState<DashTab>("members");
  const [nav, setNav] = useState<NavSection>("shop");
  const [shopExpanded, setShopExpanded] = useState(true);
  const [granularity, setGranularity] = useState<ChartGranularity>("day");
  const [dateRange, setDateRange] = useState("30");
  const [project, setProject] = useState("all");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState(() => new Date());
  const [navOpen, setNavOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportEmail, setExportEmail] = useState("");
  const [exportDone, setExportDone] = useState(false);
  const [activeShopItem, setActiveShopItem] = useState("products");

  const chartValues = granularity === "day" ? CHART_DAY : CHART_MONTH;

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ORDER_ROWS;
    return ORDER_ROWS.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.buyer.toLowerCase().includes(q) ||
        o.item.toLowerCase().includes(q),
    );
  }, [query]);

  function handleRefresh() {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshedAt(new Date());
      setRefreshing(false);
    }, 650);
  }

  function handleExport() {
    if (!exportEmail.trim()) return;
    setExportDone(true);
    window.setTimeout(() => {
      setExportOpen(false);
      setExportDone(false);
      setExportEmail("");
    }, 900);
  }

  const timeLabel = refreshedAt.toLocaleTimeString(isJa ? "ja-JP" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const sidebar = (
    <aside
      className={`shrink-0 bg-white border-[#E6E8EC] flex flex-col ${
        isMobile
          ? "w-full border-0"
          : isTablet
            ? "w-[220px] border-r"
            : "w-[260px] border-r"
      }`}
    >
      <div
        className={`${isMobile ? "px-2.5 py-3" : "px-3 py-4"} border-b border-[#E6E8EC]`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar className="h-9 w-9 shrink-0">
            <AvatarFallback className="bg-[#E1EAF8] text-[#36499B] text-[12px] font-medium">
              LU
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-[#232323] truncate">
              Lumaris
            </p>
            <p className="text-[11px] text-[#777E90] truncate">
              {copy(isJa, "Creator workspace", "クリエイターワークスペース")}
            </p>
          </div>
        </div>
      </div>

      <div
        className={`flex-1 overflow-y-auto ${isMobile ? "px-2 py-2 space-y-2" : "px-2.5 py-3 space-y-2.5"}`}
      >
        {/* COMMERCE SECTION */}
        <div className="space-y-1">
          <div className="px-2 pt-0.5 pb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#777E90]">
            <span>{copy(isJa, "Commerce", "コマース管理")}</span>
            <span className="text-[9px] font-mono font-normal opacity-70">4</span>
          </div>

          {/* Shop Item (Expandable) */}
          <div className="space-y-1">
            <Button
              variant="ghost"
              className={`w-full justify-between h-9 px-2.5 text-[13px] font-medium rounded-md transition-all ${
                nav === "shop"
                  ? "bg-[#E1EAF8] text-[#36499B] border border-[#36499B]/15 shadow-2xs"
                  : "text-[#232323] hover:bg-[#F2F6FC] hover:text-[#36499B]"
              }`}
              onClick={() => {
                setNav("shop");
                setShopExpanded((prev) => (nav === "shop" ? !prev : true));
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <StoreIcon
                  className={`w-4 h-4 shrink-0 ${nav === "shop" ? "text-[#36499B]" : "text-[#777E90]"}`}
                />
                <span className="truncate">{copy(isJa, "Shop", "ショップ")}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Badge className="rounded text-[10px] font-mono bg-white/80 dark:bg-black/20 text-[#36499B] border border-[#36499B]/20 px-1 py-0 font-normal">
                  Live
                </Badge>
                <ChevronRightIcon
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    nav === "shop" && shopExpanded
                      ? "rotate-90 text-[#36499B]"
                      : "text-[#777E90]"
                  }`}
                />
              </div>
            </Button>

            {/* Sub-menu tree for Shop */}
            {nav === "shop" && shopExpanded && (
              <div className="ml-3 pl-2.5 border-l-2 border-[#E1EAF8] space-y-0.5 animate-in fade-in duration-150">
                {NAV_SHOP.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = activeShopItem === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant="ghost"
                      className={`w-full justify-between h-8 px-2 text-[12px] rounded-md transition-all ${
                        isActive
                          ? "text-[#36499B] bg-white font-medium shadow-xs border border-[#E6E8EC]"
                          : "text-[#777E90] hover:text-[#232323] hover:bg-[#F2F6FC]"
                      }`}
                      onClick={() => setActiveShopItem(item.id)}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <IconComponent
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive ? "text-[#36499B]" : "text-[#777E90]"
                          }`}
                        />
                        <span className="truncate">
                          {isJa ? item.ja : item.en}
                        </span>
                      </div>
                      {"badge" in item && item.badge && (
                        <span
                          className={`ml-1 px-1.5 py-0.2 rounded text-[10px] font-mono font-medium shrink-0 ${
                            item.badge === "VIP"
                              ? "bg-[#F59E0B]/15 text-[#B45309]"
                              : isActive
                                ? "bg-[#E1EAF8] text-[#36499B]"
                                : "bg-[#F2F6FC] text-[#777E90]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* MARKETING SECTION */}
        <div className="space-y-1">
          <div className="px-2 pt-1 pb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#777E90]">
            <span>{copy(isJa, "Growth & Reviews", "プロモーション & レビュー")}</span>
          </div>

          {/* Campaign Item */}
          <Button
            variant="ghost"
            className={`w-full justify-between h-9 px-2.5 text-[13px] font-medium rounded-md transition-all ${
              nav === "campaign"
                ? "bg-[#E1EAF8] text-[#36499B] border border-[#36499B]/15 shadow-2xs"
                : "text-[#232323] hover:bg-[#F2F6FC] hover:text-[#36499B]"
            }`}
            onClick={() => setNav("campaign")}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <FilterIcon
                className={`w-4 h-4 shrink-0 ${nav === "campaign" ? "text-[#36499B]" : "text-[#777E90]"}`}
              />
              <span className="truncate">
                {copy(isJa, "Campaign", "キャンペーン")}
              </span>
            </div>
            <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-[#22BC4D]/15 text-[#15803D] shrink-0">
              {copy(isJa, "3 Active", "3件")}
            </span>
          </Button>

          {/* Review Item */}
          <Button
            variant="ghost"
            className={`w-full justify-between h-9 px-2.5 text-[13px] font-medium rounded-md transition-all ${
              nav === "review"
                ? "bg-[#E1EAF8] text-[#36499B] border border-[#36499B]/15 shadow-2xs"
                : "text-[#232323] hover:bg-[#F2F6FC] hover:text-[#36499B]"
            }`}
            onClick={() => setNav("review")}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckIcon
                className={`w-4 h-4 shrink-0 ${nav === "review" ? "text-[#36499B]" : "text-[#777E90]"}`}
              />
              <span className="truncate">{copy(isJa, "Review", "レビュー")}</span>
            </div>
            <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-[#F59E0B]/15 text-[#B45309] shrink-0">
              {copy(isJa, "1 Pending", "1件保留")}
            </span>
          </Button>
        </div>
      </div>

      <div
        className={`${isMobile ? "px-2.5 py-3" : "px-3 py-3"} border-t border-[#E6E8EC] space-y-2`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-[#36499B] text-white text-[11px]">
              AD
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium text-[#232323] truncate">
              Admin Mode
            </p>
            <p className="text-[11px] text-[#777E90] truncate">
              {copy(isJa, "Switch Mode", "モード切替")}
            </p>
          </div>
          <Badge className="shrink-0 rounded text-[10px] bg-[#EA3540] text-white border-0">
            99+
          </Badge>
        </div>
        <p className="text-[10px] text-[#777E90]">
          {copy(isJa, "Scalably · Global CMS", "Scalably · グローバルCMS")}
        </p>
      </div>
    </aside>
  );

  const membersPanel = (
    <div className={`space-y-${isMobile ? "2.5" : "4"}`}>
      {/* Filters */}
      <div
        className={`flex ${isMobile ? "flex-col gap-2" : "flex-row flex-wrap items-center gap-2.5"} justify-between`}
      >
        <div
          className={`flex ${isMobile ? "flex-col w-full" : "flex-row flex-nowrap items-center"} gap-2`}
        >
          <div className={isMobile ? "w-full" : "w-[160px] shrink-0"}>
            <Select
              size="sm"
              className="w-full"
              value={dateRange}
              onChange={(v) => setDateRange(String(v))}
              options={[
                { value: "7", label: copy(isJa, "Last 7 days", "過去7日") },
                { value: "30", label: copy(isJa, "Last 30 days", "過去30日") },
                { value: "90", label: copy(isJa, "Last 90 days", "過去90日") },
              ]}
            />
          </div>
          <div className={isMobile ? "w-full" : "w-[200px] shrink-0"}>
            <Select
              size="sm"
              className="w-full"
              value={project}
              onChange={(v) => setProject(String(v))}
              options={[
                {
                  value: "all",
                  label: copy(
                    isJa,
                    "Show: All Projects",
                    "表示: 全プロジェクト",
                  ),
                },
                { value: "lumaris", label: "Lumaris Arena" },
                { value: "ascension", label: "Ascension 2026" },
              ]}
            />
          </div>
        </div>
        <div className={`flex gap-2 ${isMobile ? "w-full" : ""}`}>
          <Button
            variant="outline"
            className={`gap-1.5 h-8 rounded-md text-[13px] font-medium ${isMobile ? "flex-1" : ""}`}
            onClick={() => setExportOpen(true)}
          >
            <ExportIcon className="w-4 h-4" />
            {copy(isJa, "Export CSV", "CSV出力")}
          </Button>
          <Button
            variant="outline"
            className={`gap-1.5 h-8 rounded-md text-[13px] font-medium ${isMobile ? "flex-1" : ""}`}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <ResetIcon
              className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
            />
            {copy(isJa, "Refresh", "更新")}
          </Button>
        </div>
      </div>

      {/* Sales Summary — single sheet, hairline divider */}
      <section>
        <p className="text-[12px] font-medium text-[#777E90] mb-1.5">
          {copy(isJa, "Sales Summary", "売上サマリー")}
        </p>
        <Card
          className="border shadow-none rounded-lg overflow-hidden p-0 gap-0"
          style={{ borderColor: BORDER, background: WHITE }}
        >
          <div
            className={
              isMobile
                ? "divide-y divide-[#E6E8EC]"
                : "grid grid-cols-2 divide-x divide-[#E6E8EC]"
            }
          >
            <div
              className={`flex items-start justify-between gap-2 ${isMobile ? "px-2.5 py-2.5" : "px-4 py-3"}`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#777E90]">
                  {copy(isJa, "Total Revenue", "総売上")}
                </p>
                <p className="text-xl font-semibold tabular-nums tracking-tight text-[#232323] mt-0.5">
                  ¥273,725
                </p>
              </div>
              <DashboardIcon className="w-4 h-4 text-[#777E90] shrink-0 mt-0.5" />
            </div>
            <div
              className={`flex items-start justify-between gap-2 ${isMobile ? "px-2.5 py-2.5" : "px-4 py-3"}`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#777E90]">
                  {copy(isJa, "Total Profit", "総利益")}
                </p>
                <p
                  className="text-xl font-semibold tabular-nums tracking-tight mt-0.5"
                  style={{ color: SUCCESS }}
                >
                  ¥246,352
                </p>
              </div>
              <StatusBadge status="success" size="sm">
                {copy(isJa, "Healthy", "良好")}
              </StatusBadge>
            </div>
          </div>
        </Card>
      </section>

      {/* Sales Statistic */}
      <Card
        className="border shadow-none rounded-lg overflow-hidden p-0 gap-0"
        style={{ borderColor: BORDER, background: WHITE }}
      >
        {/* 1 · header: title + helper (left) · period + granularity (right) */}
        <div
          className={`flex ${isMobile ? "flex-col gap-2.5 px-2.5 py-2.5" : "items-start justify-between gap-4 px-4 py-3"} border-b border-[#E6E8EC]`}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <h2 className="text-[15px] font-medium text-[#232323] truncate">
                {copy(isJa, "Sales Statistic", "売上統計")}
              </h2>
              <IconButton
                aria-label="Open stats"
                className="h-6 w-6 rounded-md shrink-0"
                onClick={() => setExportOpen(true)}
              >
                <OpenInNewIcon className="w-3.5 h-3.5 text-[#777E90]" />
              </IconButton>
            </div>
            <p className="mt-0.5 text-[12px] leading-[1.5] text-[#777E90] line-clamp-2">
              {copy(
                isJa,
                "Shows sales performance for store orders in this group only. Marketplace sales are excluded.",
                "このグループのストア注文のみの売上を表示します。マーケットプレイス販売は含まれません。",
              )}
            </p>
          </div>
          <div
            className={`flex items-center gap-2 ${isMobile ? "justify-between" : "shrink-0"}`}
          >
            <span className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] text-[11px] text-[#777E90] whitespace-nowrap">
              <CalendarIcon className="w-3.5 h-3.5" />
              Oct 18 – Nov 16, 2024
            </span>
            <div className="inline-flex items-center gap-0.5 rounded-md bg-[#F2F6FC] p-0.5">
              <Button
                variant="ghost"
                className={`h-6 px-3 rounded text-[12px] font-medium ${
                  granularity === "day"
                    ? "bg-white text-[#36499B] shadow-[0_1px_2px_rgba(3,7,18,0.08)]"
                    : "text-[#777E90]"
                }`}
                onClick={() => setGranularity("day")}
              >
                {copy(isJa, "Day", "日")}
              </Button>
              <Button
                variant="ghost"
                className={`h-6 px-3 rounded text-[12px] font-medium ${
                  granularity === "month"
                    ? "bg-white text-[#36499B] shadow-[0_1px_2px_rgba(3,7,18,0.08)]"
                    : "text-[#777E90]"
                }`}
                onClick={() => setGranularity("month")}
              >
                {copy(isJa, "Month", "月")}
              </Button>
            </div>
          </div>
        </div>

        {/* 2 · KPI strip (legend doubles as label) */}
        <div className="grid grid-cols-3 divide-x divide-[#E6E8EC] border-b border-[#E6E8EC]">
          <div className={isMobile ? "px-2.5 py-2" : "px-4 py-3"}>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#777E90]">
              <span
                className="w-2 h-2 rounded-sm shrink-0"
                style={{ background: PRIMARY }}
              />
              {copy(isJa, "Revenue", "売上")}
            </p>
            <p
              className={`${isMobile ? "text-[14px]" : "text-[20px]"} font-semibold tabular-nums tracking-tight text-[#232323] mt-0.5 truncate`}
            >
              ¥273,725
            </p>
          </div>
          <div className={isMobile ? "px-2.5 py-2" : "px-4 py-3"}>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#777E90]">
              <span
                className="w-2 h-2 rounded-sm shrink-0"
                style={{ background: SUCCESS }}
              />
              {copy(isJa, "Profit", "利益")}
            </p>
            <p
              className={`${isMobile ? "text-[14px]" : "text-[20px]"} font-semibold tabular-nums tracking-tight text-[#232323] mt-0.5 truncate`}
            >
              ¥246,352
            </p>
          </div>
          <div className={isMobile ? "px-2.5 py-2" : "px-4 py-3"}>
            <p className="text-[11px] font-medium text-[#777E90] truncate">
              {copy(isJa, "Profit Margin", "利益率")}
            </p>
            <p
              className={`${isMobile ? "text-[14px]" : "text-[20px]"} font-semibold tabular-nums tracking-tight mt-0.5`}
              style={{ color: SUCCESS }}
            >
              {(PROFIT_RATIO * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        {/* 3 · chart */}
        <div className={isMobile ? "px-2.5 pt-3 pb-2.5" : "px-4 pt-4 pb-3.5"}>
          <SalesChart
            values={chartValues}
            height={isMobile ? 128 : 168}
            revenueLabel={copy(isJa, "Revenue", "売上")}
            profitLabel={copy(isJa, "Profit", "利益")}
          />
        </div>
      </Card>
      {/* Order Management */}
      <Card
        className="border shadow-none rounded-lg overflow-hidden p-0 gap-0"
        style={{ borderColor: BORDER, background: WHITE }}
      >
        <div
          className={`flex ${isMobile ? "flex-col gap-2 px-2.5 py-2.5" : "items-center justify-between px-4 py-3"} border-b border-[#E6E8EC]`}
        >
          <div className="min-w-0">
            <h2 className="text-[15px] font-medium text-[#232323]">
              {copy(isJa, "Order Management", "注文管理")}
            </h2>
            <p className="text-[12px] text-[#777E90]">
              {copy(isJa, "Total Orders", "合計注文数")}{" "}
              <span className="font-semibold text-[#232323] tabular-nums">
                399
              </span>
            </p>
          </div>
          <div className={isMobile ? "w-full" : "w-[220px]"}>
            <SearchInput
              value={query}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setQuery(e.target.value)
              }
              placeholder={copy(isJa, "Search orders…", "注文を検索…")}
              className="w-full"
            />
          </div>
        </div>

        <div
          className={`${isMobile ? "divide-y divide-[#E6E8EC]" : "grid grid-cols-3 divide-x divide-[#E6E8EC]"}`}
        >
          <div className={isMobile ? "px-2.5 py-3 space-y-2" : "p-4 space-y-2"}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-[#232323]">
                {copy(isJa, "Completed", "完了")}
              </p>
              <StatusBadge status="success" size="sm">
                102
              </StatusBadge>
            </div>
            <MetricPill
              label={copy(isJa, "Delivered", "配達済み")}
              value={102}
              tone="success"
            />
          </div>
          <div className={isMobile ? "px-2.5 py-3 space-y-2" : "p-4 space-y-2"}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-[#232323]">
                {copy(isJa, "In Progress", "進行中")}
              </p>
              <StatusBadge status="warning" size="sm">
                225
              </StatusBadge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <MetricPill
                label={copy(isJa, "Paid", "支払済")}
                value={223}
                tone="info"
              />
              <MetricPill
                label={copy(isJa, "Delivering", "配送中")}
                value={2}
                tone="warning"
              />
              <MetricPill
                label={copy(isJa, "Issue Detected", "問題検出")}
                value={0}
                tone="danger"
              />
            </div>
          </div>
          <div className={isMobile ? "px-2.5 py-3 space-y-2" : "p-4 space-y-2"}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-[#232323]">
                {copy(isJa, "Canceled", "キャンセル")}
              </p>
              <StatusBadge status="inactive" size="sm">
                72
              </StatusBadge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <MetricPill
                label={copy(isJa, "Refund in Progress", "返金処理中")}
                value={0}
                tone="warning"
              />
              <MetricPill
                label={copy(isJa, "Refund Completed", "返金完了")}
                value={72}
                tone="neutral"
              />
            </div>
          </div>
        </div>

        {/* Recent orders table / mobile cards */}
        <div className="border-t border-[#E6E8EC]">
          {isMobile ? (
            <ul className="divide-y divide-[#E6E8EC]">
              {filteredOrders.map((o) => (
                <li key={o.id} className="px-2.5 py-2.5 space-y-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-[#232323] truncate">
                      {o.id}
                    </span>
                    <span className="text-[12px] font-medium tabular-nums shrink-0">
                      {o.amount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="text-[11px] text-[#777E90] truncate">
                      {o.buyer} · {o.item}
                    </span>
                    <StatusBadge
                      size="sm"
                      status={
                        o.status === "delivered"
                          ? "success"
                          : o.status === "refund"
                            ? "error"
                            : o.status === "delivering"
                              ? "warning"
                              : "info"
                      }
                    >
                      {o.status}
                    </StatusBadge>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Table className="[&_thead]:bg-[#F8FAFF] [&_th]:!bg-[#F8FAFF] [&_th]:h-9 [&_td]:py-2">
              <TableHeader>
                <TableRow className="bg-[#F8FAFF] hover:bg-[#F8FAFF]">
                  <TableHead className="text-[11px] font-medium text-[#777E90]">
                    {copy(isJa, "Order ID", "注文ID")}
                  </TableHead>
                  <TableHead className="text-[11px] font-medium text-[#777E90]">
                    {copy(isJa, "Buyer", "購入者")}
                  </TableHead>
                  <TableHead className="text-[11px] font-medium text-[#777E90]">
                    {copy(isJa, "Item", "商品")}
                  </TableHead>
                  <TableHead className="text-[11px] font-medium text-[#777E90]">
                    {copy(isJa, "Amount", "金額")}
                  </TableHead>
                  <TableHead className="text-[11px] font-medium text-[#777E90]">
                    {copy(isJa, "Status", "ステータス")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="text-[13px] font-medium">
                      {o.id}
                    </TableCell>
                    <TableCell className="text-[13px]">{o.buyer}</TableCell>
                    <TableCell className="text-[13px] text-[#777E90]">
                      {o.item}
                    </TableCell>
                    <TableCell className="text-[13px] tabular-nums">
                      {o.amount}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        size="sm"
                        status={
                          o.status === "delivered"
                            ? "success"
                            : o.status === "refund"
                              ? "error"
                              : o.status === "delivering"
                                ? "warning"
                                : "info"
                        }
                      >
                        {o.status}
                      </StatusBadge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>

      {/* Issuance & Subscription */}
      <section>
        <h2
          className={`text-[15px] font-medium text-[#232323] ${isMobile ? "mb-2 px-0.5" : "mb-2"}`}
        >
          {copy(
            isJa,
            "Issuance & Subscription Overview",
            "発行・サブスクリプション概要",
          )}
        </h2>
        <Card
          className="border shadow-none rounded-lg overflow-hidden p-0 gap-0"
          style={{ borderColor: BORDER, background: WHITE }}
        >
          <div
            className={`${isMobile ? "divide-y divide-[#E6E8EC]" : "grid grid-cols-2 divide-x divide-[#E6E8EC]"}`}
          >
            <IssuanceBlock
              isMobile={isMobile}
              title={copy(isJa, "Total Passes Issued", "発行パス合計")}
              total={192}
              history={[
                {
                  label: copy(isJa, "Bought from Store", "ストア購入"),
                  value: 34,
                },
                {
                  label: copy(
                    isJa,
                    "Bought via Invitation Link",
                    "招待リンク購入",
                  ),
                  value: 0,
                },
                {
                  label: copy(isJa, "Claimed from Store", "ストアクレーム"),
                  value: 17,
                },
                {
                  label: copy(
                    isJa,
                    "Claimed via Invitation Link",
                    "招待リンククレーム",
                  ),
                  value: 141,
                },
              ]}
              subs={[
                {
                  label: copy(isJa, "Active", "有効"),
                  value: 10,
                  tone: "success",
                },
                {
                  label: copy(isJa, "Past Due", "延滞"),
                  value: 0,
                  tone: "danger",
                },
                {
                  label: copy(isJa, "Scheduled to Cancel", "解約予定"),
                  value: 0,
                  tone: "warning",
                },
                {
                  label: copy(isJa, "Canceled", "解約済"),
                  value: 0,
                  tone: "neutral",
                },
              ]}
            />
            <IssuanceBlock
              isMobile={isMobile}
              title={copy(isJa, "Total Products Issued", "発行商品合計")}
              total={415}
              history={[
                {
                  label: copy(
                    isJa,
                    "Bought from Marketplace",
                    "マーケット購入",
                  ),
                  value: 59,
                },
                {
                  label: copy(
                    isJa,
                    "Bought via Invitation Link",
                    "招待リンク購入",
                  ),
                  value: 0,
                },
                {
                  label: copy(isJa, "Claimed from Store", "ストアクレーム"),
                  value: 0,
                },
                {
                  label: copy(
                    isJa,
                    "Claimed via Invitation Link",
                    "招待リンククレーム",
                  ),
                  value: 0,
                },
              ]}
              subs={[
                {
                  label: copy(isJa, "Active", "有効"),
                  value: 59,
                  tone: "success",
                },
                {
                  label: copy(isJa, "Past Due", "延滞"),
                  value: 0,
                  tone: "danger",
                },
                {
                  label: copy(isJa, "Scheduled to Cancel", "解約予定"),
                  value: 2,
                  tone: "warning",
                },
                {
                  label: copy(isJa, "Expired", "期限切れ"),
                  value: 0,
                  tone: "neutral",
                },
              ]}
            />
          </div>
        </Card>
      </section>
    </div>
  );

  const placeholderPanel = (title: string, body: string) => (
    <Card
      className={`border shadow-none rounded-lg ${isMobile ? "px-2.5 py-4" : "p-6"} space-y-3`}
      style={{ borderColor: BORDER, background: WHITE }}
    >
      <div className="flex items-center gap-2">
        <UsersIcon className="w-5 h-5 text-[#36499B]" />
        <h2 className="text-[15px] font-medium text-[#232323]">{title}</h2>
      </div>
      <p className="text-[13px] text-[#777E90] leading-relaxed">{body}</p>
      <div className={`flex ${isMobile ? "flex-col" : "flex-row"} gap-2`}>
        <Button
          variant="default"
          className="rounded-md font-medium text-[13px]"
          style={{ background: PRIMARY }}
        >
          {copy(isJa, "Open Module", "モジュールを開く")}
        </Button>
        <Button
          variant="outline"
          className="rounded-md font-medium text-[13px]"
          onClick={() => setTab("members")}
        >
          {copy(isJa, "Back to Members", "メンバーに戻る")}
        </Button>
      </div>
    </Card>
  );

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className="w-full min-h-screen flex bg-[#F8FAFF] text-[#232323] overflow-hidden"
        style={{ fontFamily: 'Poppins, "Noto Sans JP", sans-serif' }}
      >
        {!isMobile && sidebar}

        <div className="flex-1 min-w-0 flex flex-col">
          {/* Page header */}
          <header
            className={`sticky top-0 z-10 bg-white border-b border-[#E6E8EC] ${
              isMobile ? "px-2 py-2.5" : isTablet ? "px-4 py-3" : "px-6 py-3.5"
            }`}
          >
            <div
              className={`flex ${isMobile ? "flex-col gap-2" : "items-start justify-between gap-3"}`}
            >
              <div className="min-w-0 flex items-start gap-2">
                {isMobile && (
                  <IconButton
                    aria-label="Menu"
                    className="h-9 w-9 rounded-md shrink-0 border border-[#E6E8EC]"
                    onClick={() => setNavOpen(true)}
                  >
                    <StoreIcon className="w-4 h-4 text-[#36499B]" />
                  </IconButton>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className="rounded text-[10px] font-medium uppercase bg-[#E1EAF8] text-[#36499B] border-0">
                      Creator
                    </Badge>
                    <span className="text-[12px] text-[#777E90]">
                      / Lumaris
                    </span>
                  </div>
                  <h1 className="text-lg font-medium tracking-tight text-[#232323] mt-0.5">
                    {copy(isJa, "Group Dashboard", "グループダッシュボード")}
                  </h1>
                  <p className="text-[12px] text-[#777E90] line-clamp-2 mt-0.5">
                    {copy(
                      isJa,
                      `Refreshed time: ${timeLabel}`,
                      `更新時刻: ${timeLabel}`,
                    )}
                  </p>
                </div>
              </div>
              <div
                className={`flex items-center gap-2 ${isMobile ? "w-full" : ""}`}
              >
                <IconButton
                  aria-label="Notifications"
                  className="h-9 w-9 rounded-md border border-[#E6E8EC] relative"
                >
                  <BellIcon className="w-4 h-4 text-[#777E90]" />
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-0.5 rounded text-[9px] font-medium bg-[#EA3540] text-white flex items-center justify-center">
                    99+
                  </span>
                </IconButton>
                <Button
                  variant="outline"
                  className={`gap-1.5 h-9 rounded-md text-[13px] font-medium ${isMobile ? "flex-1" : ""}`}
                  onClick={handleRefresh}
                  disabled={refreshing}
                >
                  <ResetIcon
                    className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                  />
                  {copy(isJa, "Refresh", "更新")}
                </Button>
                <Button
                  variant="default"
                  className={`gap-1.5 h-9 rounded-md text-[13px] font-medium ${isMobile ? "flex-1" : ""}`}
                  style={{ background: PRIMARY }}
                  onClick={() => setExportOpen(true)}
                >
                  <DownloadIcon className="w-4 h-4" />
                  {copy(isJa, "Export", "出力")}
                </Button>
              </div>
            </div>
          </header>

          <main
            className={`flex-1 min-w-0 overflow-y-auto ${
              isMobile ? "px-2 py-2.5" : isTablet ? "px-4 py-4" : "px-6 py-5"
            }`}
          >
            <div className={isMobile ? "w-full max-w-none" : "w-full"}>
              <Tabs value={tab} onValueChange={(v) => setTab(v as DashTab)}>
                <div
                  className={`${isMobile ? "overflow-x-auto -mx-0.5 px-0.5 mb-2.5" : "mb-4"}`}
                >
                  <TabsList
                    className={`${isMobile ? "inline-flex min-w-max" : "w-full justify-start"}`}
                  >
                    <TabsTrigger
                      value="members"
                      className="text-[13px] font-medium"
                    >
                      {copy(isJa, "Members", "メンバー")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="tracking"
                      className="text-[13px] font-medium"
                    >
                      {copy(isJa, "Tracking Links", "トラッキングリンク")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="marketing"
                      className="text-[13px] font-medium"
                    >
                      {copy(isJa, "Direct Marketing", "ダイレクトマーケ")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="reviews"
                      className="text-[13px] font-medium"
                    >
                      {copy(isJa, "Reviews", "レビュー")}
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="members" className="mt-0 outline-none">
                  {membersPanel}
                </TabsContent>
                <TabsContent value="tracking" className="mt-0 outline-none">
                  {placeholderPanel(
                    copy(isJa, "Tracking Links", "トラッキングリンク"),
                    copy(
                      isJa,
                      "Monitor invite and campaign URLs with click-through and conversion metrics for this group.",
                      "このグループの招待・キャンペーンURLのクリックとコンバージョンを監視します。",
                    ),
                  )}
                </TabsContent>
                <TabsContent value="marketing" className="mt-0 outline-none">
                  {placeholderPanel(
                    copy(isJa, "Direct Marketing", "ダイレクトマーケティング"),
                    copy(
                      isJa,
                      "Compose and schedule direct outreach to members. Keep parity surface ready for campaigns.",
                      "メンバーへの直接アプローチを作成・スケジュールします。",
                    ),
                  )}
                </TabsContent>
                <TabsContent value="reviews" className="mt-0 outline-none">
                  {placeholderPanel(
                    copy(isJa, "Reviews", "レビュー"),
                    copy(
                      isJa,
                      "Aggregate member reviews across shops, items, campaigns, and digital cards.",
                      "ショップ・商品・キャンペーン・デジタルカードのレビューを集約します。",
                    ),
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>

        {/* Mobile nav drawer */}
        <LabModal
          open={navOpen}
          onClose={() => setNavOpen(false)}
          title={copy(isJa, "Workspace", "ワークスペース")}
        >
          <div className="max-h-[70vh] overflow-y-auto">{sidebar}</div>
          <div className="mt-3 flex justify-end">
            <Button
              variant="outline"
              className="rounded-md gap-1.5"
              onClick={() => setNavOpen(false)}
            >
              <CloseIcon className="w-4 h-4" />
              {copy(isJa, "Close", "閉じる")}
            </Button>
          </div>
        </LabModal>

        {/* Export modal */}
        <LabModal
          open={exportOpen}
          onClose={() => {
            if (!exportDone) setExportOpen(false);
          }}
          title={copy(isJa, "Export Dashboard CSV", "ダッシュボードCSV出力")}
        >
          <div className="space-y-3">
            <p className="text-[13px] text-[#777E90]">
              {copy(
                isJa,
                "Send a CSV snapshot of sales, orders, and issuance for the selected date range.",
                "選択した期間の売上・注文・発行データのCSVスナップショットを送信します。",
              )}
            </p>
            <Input
              type="email"
              label={copy(isJa, "Email", "メール")}
              placeholder="creator@scalably.com"
              value={exportEmail}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setExportEmail(e.target.value)
              }
            />
            <div className="flex flex-wrap gap-1.5">
              <Badge className="rounded text-[11px] bg-[#F2F4F7] text-[#475467] border-0">
                {copy(isJa, `Range: ${dateRange}d`, `期間: ${dateRange}日`)}
              </Badge>
              <Badge className="rounded text-[11px] bg-[#E1EAF8] text-[#36499B] border-0">
                {project === "all"
                  ? copy(isJa, "All Projects", "全プロジェクト")
                  : project}
              </Badge>
            </div>
            {exportDone ? (
              <div className="flex items-center gap-2 text-[13px] text-[#22BC4D] font-medium">
                <CheckIcon className="w-4 h-4" />
                {copy(isJa, "Export queued", "出力をキューに追加しました")}
              </div>
            ) : (
              <div
                className={`flex ${isMobile ? "flex-col" : "justify-end"} gap-2 pt-1`}
              >
                <Button
                  variant="outline"
                  className="rounded-md"
                  onClick={() => setExportOpen(false)}
                >
                  {copy(isJa, "Cancel", "キャンセル")}
                </Button>
                <Button
                  variant="default"
                  className="rounded-md font-medium"
                  style={{ background: PRIMARY }}
                  onClick={handleExport}
                  disabled={!exportEmail.trim()}
                >
                  {copy(isJa, "Send Export", "出力を送信")}
                </Button>
              </div>
            )}
          </div>
        </LabModal>
      </div>
    </ScalablyUIProvider>
  );
}
