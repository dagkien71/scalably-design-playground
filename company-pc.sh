#!/usr/bin/env bash
# Máy công ty: cài deps (nếu thiếu) + chạy Studio.
# Cách dùng: ./company-pc.sh
set -euo pipefail
cd "$(dirname "$0")"

echo ""
echo "══════════════════════════════════════════"
echo "  Scalably Design Playground — COMPANY PC"
echo "══════════════════════════════════════════"
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "❌ Chưa có Node.js. Cài LTS tại https://nodejs.org rồi mở terminal mới."
  exit 1
fi
if ! command -v npm >/dev/null 2>&1; then
  echo "❌ Chưa có npm (đi kèm Node). Cài lại Node LTS."
  exit 1
fi

echo "✓ Node $(node -v) · npm $(npm -v)"
echo ""

if [ ! -d node_modules ] || [ ! -f node_modules/.package-lock.json ]; then
  echo "→ npm install (lần đầu hoặc thiếu node_modules)…"
  npm install
  echo ""
else
  echo "✓ node_modules đã có — bỏ qua install"
  echo ""
fi

# Gợi ý IP LAN để designer máy khác vào
echo "──────────────────────────────────────────"
echo " Sau khi Vite chạy, designer mở:"
echo "   • Cùng máy:  http://localhost:5173"
echo "   • Máy khác:  dùng dòng Network Vite in ra"
if command -v ipconfig >/dev/null 2>&1; then
  # macOS
  LAN="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)"
  if [ -n "${LAN:-}" ]; then
    echo "   • Gợi ý LAN: http://${LAN}:5173"
  fi
elif command -v hostname >/dev/null 2>&1; then
  LAN="$(hostname -I 2>/dev/null | awk '{print $1}' || true)"
  if [ -n "${LAN:-}" ]; then
    echo "   • Gợi ý LAN: http://${LAN}:5173"
  fi
fi
echo " Giữ cửa sổ này MỞ khi team đang dùng."
echo " Đọc chi tiết: COMPANY_PC.md"
echo "──────────────────────────────────────────"
echo ""

# --host để máy khác trong LAN vào được
npm run dev -- --host
