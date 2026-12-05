import React, { useState } from 'react'
import {
  Check,
  Layers,
  Palette,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Zap
} from 'lucide-react'
import { useArtboardDevice } from '../useArtboardDevice'
import { pushFigmaLibrarySetupToPlugin, findLabFrameRootElement, pushFigmaScreenToPlugin } from '../exportToFigma'
import { showPlaygroundToast } from '../../utils/toast'

interface DemoPreset {
  id: string
  label: string
  swatch: string
  tokens: Record<string, unknown>
}

const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'oceanic',
    label: 'Oceanic Pro',
    swatch: '#2563EB',
    tokens: {
      primaryBg: '#2563EB',
      primaryText: '#FFFFFF',
      btnRadius: 10,
      styles: {
        'btn-primary': {
          bg: '#2563EB',
          border: '#1D4ED8',
          borderWidth: 1,
          borderStyle: 'solid',
          radius: 10,
          height: 40,
          padding: '8px 18px',
          gap: 8,
          shadow: '0px 6px 16px -2px rgba(37,99,235,0.28)',
          textColor: '#FFFFFF',
          fontSize: 13,
          fontWeight: 600
        },
        'btn-secondary': {
          bg: '#EFF6FF',
          border: '#93C5FD',
          borderWidth: 1,
          borderStyle: 'solid',
          radius: 10,
          height: 40,
          padding: '8px 16px',
          textColor: '#1D4ED8',
          fontSize: 13,
          fontWeight: 600
        },
        input: {
          bg: '#FFFFFF',
          border: '#93C5FD',
          borderWidth: 1.5,
          radius: 10,
          height: 40,
          padding: '8px 12px',
          textColor: '#0F172A',
          fontSize: 13
        },
        search: {
          bg: '#F8FAFC',
          border: '#BFDBFE',
          borderWidth: 1.5,
          radius: 10,
          height: 40,
          textColor: '#0F172A',
          fontSize: 13
        },
        badge: {
          bg: '#DBEAFE',
          border: '#93C5FD',
          borderWidth: 1,
          radius: 999,
          height: 24,
          padding: '2px 10px',
          textColor: '#1E40AF',
          fontSize: 11,
          fontWeight: 600
        },
        card: {
          bg: '#FFFFFF',
          border: '#BFDBFE',
          borderWidth: 1.5,
          radius: 14,
          shadow: '0px 10px 24px -6px rgba(30,64,175,0.10)'
        }
      }
    }
  },
  {
    id: 'emerald',
    label: 'Emerald Mint',
    swatch: '#059669',
    tokens: {
      primaryBg: '#059669',
      primaryText: '#FFFFFF',
      btnRadius: 999,
      styles: {
        'btn-primary': {
          bg: '#059669',
          border: '#047857',
          borderWidth: 1,
          borderStyle: 'solid',
          radius: 999,
          height: 42,
          padding: '8px 22px',
          gap: 8,
          shadow: '0px 6px 16px -2px rgba(5,150,105,0.28)',
          textColor: '#FFFFFF',
          fontSize: 13,
          fontWeight: 600
        },
        'btn-secondary': {
          bg: '#ECFDF5',
          border: '#6EE7B7',
          borderWidth: 1,
          borderStyle: 'solid',
          radius: 999,
          height: 42,
          padding: '8px 18px',
          textColor: '#047857',
          fontSize: 13,
          fontWeight: 600
        },
        input: {
          bg: '#FFFFFF',
          border: '#6EE7B7',
          borderWidth: 1.5,
          radius: 12,
          height: 42,
          textColor: '#064E3B',
          fontSize: 13
        },
        search: {
          bg: '#F0FDF4',
          border: '#A7F3D0',
          borderWidth: 1.5,
          radius: 999,
          height: 42,
          textColor: '#064E3B',
          fontSize: 13
        },
        badge: {
          bg: '#D1FAE5',
          border: '#6EE7B7',
          borderWidth: 1,
          radius: 6,
          height: 24,
          padding: '2px 10px',
          textColor: '#065F46',
          fontSize: 11,
          fontWeight: 600
        },
        card: {
          bg: '#FFFFFF',
          border: '#A7F3D0',
          borderWidth: 1.5,
          radius: 16,
          shadow: '0px 10px 24px -6px rgba(5,150,105,0.12)'
        }
      }
    }
  },
  {
    id: 'obsidian',
    label: 'Tokyo Crisp',
    swatch: '#111827',
    tokens: {
      primaryBg: '#111827',
      primaryText: '#FFFFFF',
      btnRadius: 4,
      styles: {
        'btn-primary': {
          bg: '#111827',
          border: '#111827',
          borderWidth: 2,
          borderStyle: 'solid',
          radius: 4,
          height: 38,
          padding: '6px 16px',
          textColor: '#FFFFFF',
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: '0.03em'
        },
        'btn-secondary': {
          bg: '#FFFFFF',
          border: '#111827',
          borderWidth: 1.5,
          borderStyle: 'dashed',
          radius: 4,
          height: 38,
          padding: '6px 14px',
          textColor: '#111827',
          fontSize: 12,
          fontWeight: 600
        },
        input: {
          bg: '#F9FAFB',
          border: '#111827',
          borderWidth: 1.5,
          radius: 4,
          height: 38,
          textColor: '#111827',
          fontSize: 12
        },
        search: {
          bg: '#FFFFFF',
          border: '#D1D5DB',
          borderWidth: 1.5,
          radius: 4,
          height: 38,
          textColor: '#111827',
          fontSize: 12
        },
        badge: {
          bg: '#111827',
          border: '#111827',
          borderWidth: 1,
          radius: 4,
          height: 22,
          padding: '2px 8px',
          textColor: '#FFFFFF',
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.04em'
        },
        card: {
          bg: '#FFFFFF',
          border: '#111827',
          borderWidth: 1.5,
          radius: 6,
          shadow: '4px 4px 0px 0px rgba(17,24,39,1)'
        }
      }
    }
  }
]

const DEFAULT_SCALABLY_TOKENS = {
  primaryBg: '#36499B',
  primaryText: '#FFFFFF',
  btnRadius: 6,
  styles: {
    'btn-primary': {
      bg: '#36499B',
      border: '#36499B',
      borderWidth: 1,
      borderStyle: 'solid',
      radius: 6,
      height: 36,
      textColor: '#FFFFFF',
      fontSize: 12,
      fontWeight: 500
    },
    'btn-secondary': {
      bg: '#FFFFFF',
      border: '#E6E8EC',
      borderWidth: 1,
      borderStyle: 'solid',
      radius: 6,
      height: 36,
      textColor: '#232323',
      fontSize: 12,
      fontWeight: 500
    },
    input: {
      bg: '#FFFFFF',
      border: '#E6E8EC',
      borderWidth: 1,
      radius: 6,
      height: 36,
      textColor: '#232323',
      fontSize: 12
    },
    search: {
      bg: '#FFFFFF',
      border: '#E6E8EC',
      borderWidth: 1,
      radius: 6,
      height: 36,
      textColor: '#232323',
      fontSize: 12
    },
    badge: {
      bg: '#EEF2FF',
      border: '#C7D2FE',
      borderWidth: 1,
      radius: 4,
      height: 22,
      textColor: '#36499B',
      fontSize: 11,
      fontWeight: 600
    },
    card: {
      bg: '#FFFFFF',
      border: '#E6E8EC',
      borderWidth: 1,
      radius: 8
    }
  }
}

export default function SyncDemoCockpitFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const [busyStep, setBusyStep] = useState<string | null>(null)
  const [activePreset, setActivePreset] = useState<string>('default')
  const [sampleInput, setSampleInput] = useState('Lumaris VIP Member')
  const [sampleSearch, setSampleSearch] = useState('')

  const notifyRefresh = () => {
    window.dispatchEvent(new Event('scalably-sync-activity-refresh'))
  }

  const handlePushDemoToFigma = async () => {
    setBusyStep('push')
    try {
      await pushFigmaLibrarySetupToPlugin()
      const el = findLabFrameRootElement('sync-demo-storefront') || findLabFrameRootElement('sync-demo-cockpit')
      if (el) {
        await pushFigmaScreenToPlugin(el, {
          name: 'Sync Demo Storefront',
          frameId: 'sync-demo-storefront',
          componentName: 'Sync Demo Storefront'
        })
      }
      notifyRefresh()
      showPlaygroundToast('Đã gửi 6 Mains + Sync Demo Storefront sang Figma!', 'success')
    } catch {
      showPlaygroundToast('Push sang Figma thất bại — kiểm tra Figma Desktop plugin.', 'warning')
    } finally {
      setBusyStep(null)
    }
  }

  const handleApplyPreset = async (presetId: string, tokens: Record<string, unknown>, label: string) => {
    setBusyStep(presetId)
    try {
      const res = await fetch('/__figma-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync-tokens',
          fileName: 'Monday Sync Demo',
          pageName: 'Lab Components',
          tokens
        })
      })
      if (res.ok) {
        setActivePreset(presetId)
        notifyRefresh()
        showPlaygroundToast(`Synced "${label}" → toàn bộ Lab UI!`, 'success')
      }
    } finally {
      setBusyStep(null)
    }
  }

  const handleSimulateNewComponent = async () => {
    setBusyStep('drop')
    try {
      const id = `demo:ws:card-${Date.now().toString(36)}`
      const name = `Scalably / Demo / Promo Banner ${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
      const svg = `<svg width="240" height="84" viewBox="0 0 240 84" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="238" height="82" rx="10" fill="#EEF2FF" stroke="#36499B" stroke-width="1.5"/><rect x="16" y="18" width="48" height="48" rx="8" fill="#36499B"/><rect x="76" y="22" width="128" height="12" rx="4" fill="#1E293B"/><rect x="76" y="42" width="96" height="8" rx="4" fill="#64748B"/></svg>`
      const res = await fetch('/__figma-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'push-figma-components',
          items: [
            {
              id,
              figmaNodeId: id,
              name,
              nodeType: 'COMPONENT',
              width: 240,
              height: 84,
              fileName: 'Monday Demo',
              pageName: 'Lab Components',
              svg,
              updatedAt: new Date().toISOString()
            }
          ]
        })
      })
      if (res.ok) {
        notifyRefresh()
        showPlaygroundToast(`Đã thêm "${name}" vào Figma Library & ghi log thông báo!`, 'success')
      }
    } finally {
      setBusyStep(null)
    }
  }

  return (
    <div
      ref={containerRef}
      className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-sans ${
        isMobile ? 'px-2 py-2.5' : isTablet ? 'px-4 py-4' : 'px-6 py-5'
      }`}
    >
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EEF2FF] text-[#36499B] text-[10.5px] font-semibold border border-[#C7D2FE]">
                <Zap className="w-3 h-3" /> Monday Sync Demo · 1-Click Flow
              </span>
              <span className="text-[11px] text-[#7D848F]">Live 2-Way Figma ↔ Lab</span>
            </div>
            <h1 className={`${isMobile ? 'text-[18px]' : 'text-[22px]'} font-semibold text-[#232323] leading-tight`}>
              Live Component Sync Cockpit
            </h1>
            <p className="text-[12px] text-[#5B6370] mt-0.5">
              Bấm nhanh các bước bên dưới để demo sync màu, border, bo góc, padding, kích thước, shadow & thông báo hệ thống.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleApplyPreset('default', DEFAULT_SCALABLY_TOKENS, 'Default Scalably')}
            disabled={busyStep !== null}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-[#E6E8EC] bg-white hover:bg-[#F1F5F9] text-[12px] font-medium text-[#232323] cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#5B6370]" />
            <span>Reset Default</span>
          </button>
        </div>

        {/* 1-Click Lazy Demo Control Bar */}
        <div className="bg-white border border-[#E6E8EC] rounded-lg p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[12px] font-semibold text-[#232323] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#36499B]" />
              <span>Kịch bản Demo nhanh (không cần thao tác tay nhiều)</span>
            </div>
            <span className="text-[10.5px] text-[#7D848F]">Ảnh hưởng cả Screen 2 bên cạnh</span>
          </div>

          <div className={`grid ${isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-2 lg:grid-cols-4 gap-2.5'}`}>
            <button
              type="button"
              onClick={handlePushDemoToFigma}
              disabled={busyStep !== null}
              className="flex items-center justify-between gap-2 p-2.5 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] hover:border-[#36499B] text-left cursor-pointer transition"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#36499B]">Bước 1 · Web → Figma</div>
                <div className="text-[11px] text-[#5B6370] truncate">Push 6 Mains + Demo Screen</div>
              </div>
              <Send className="w-4 h-4 text-[#36499B] shrink-0" />
            </button>

            {DEMO_PRESETS.slice(0, 2).map((p, idx) => {
              const active = activePreset === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleApplyPreset(p.id, p.tokens, p.label)}
                  disabled={busyStep !== null}
                  className={`flex items-center justify-between gap-2 p-2.5 rounded-md border text-left cursor-pointer transition ${
                    active
                      ? 'border-[#36499B] bg-[#EEF2FF]/60'
                      : 'border-[#E6E8EC] bg-white hover:border-[#36499B]/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#232323] flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.swatch }} />
                      <span>Bước {idx + 2} · {p.label}</span>
                    </div>
                    <div className="text-[11px] text-[#5B6370] truncate">Đổi màu, size, border, shadow</div>
                  </div>
                  {active ? <Check className="w-4 h-4 text-[#36499B] shrink-0" /> : <Palette className="w-4 h-4 text-[#7D848F] shrink-0" />}
                </button>
              )
            })}

            <button
              type="button"
              onClick={handleSimulateNewComponent}
              disabled={busyStep !== null}
              className="flex items-center justify-between gap-2 p-2.5 rounded-md border border-[#E6E8EC] bg-white hover:border-[#36499B]/60 text-left cursor-pointer transition"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#232323]">Bước 4 · New Component</div>
                <div className="text-[11px] text-[#5B6370] truncate">Bắn thông báo + ghi log 7 ngày</div>
              </div>
              <Layers className="w-4 h-4 text-emerald-600 shrink-0" />
            </button>
          </div>

          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <span className="text-[11px] text-[#7D848F]">Preset thêm:</span>
            {DEMO_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleApplyPreset(p.id, p.tokens, p.label)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium border cursor-pointer transition ${
                  activePreset === p.id
                    ? 'bg-[#232323] text-white border-[#232323]'
                    : 'bg-[#F8FAFF] text-[#232323] border-[#E6E8EC] hover:border-[#36499B]'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.swatch }} />
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* 6 Live-Synced Component Slots */}
        <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-2 gap-4'}`}>
          {/* Buttons & Badges */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-[#232323]">Actions & Status Slots</h2>
              <span className="text-[10.5px] text-[#7D848F]">Button · Badge</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <div data-figma-component="Scalably / Button / Primary" data-figma-label="Confirm Membership">
                  <button
                    type="button"
                    className="px-4 h-9 rounded-md bg-[#36499B] text-white text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Confirm Membership</span>
                  </button>
                </div>

                <div data-figma-component="Scalably / Button / Secondary" data-figma-label="Preview Pass">
                  <button
                    type="button"
                    className="px-3.5 h-9 rounded-md border border-[#E6E8EC] bg-white text-[#232323] text-[12px] font-medium cursor-pointer"
                  >
                    Preview Pass
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E6E8EC] flex items-center gap-2 flex-wrap">
                <span className="text-[11px] text-[#7D848F]">Badges:</span>
                <div data-figma-component="Scalably / Badge / Status" data-figma-label="VIP Active">
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EEF2FF] border border-[#C7D2FE] text-[#36499B] text-[11px] font-semibold">
                    VIP Active
                  </span>
                </div>
                <div data-figma-component="Scalably / Badge / Status" data-figma-label="Live Sync">
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EEF2FF] border border-[#C7D2FE] text-[#36499B] text-[11px] font-semibold">
                    Live Sync
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Inputs & Search */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-[#232323]">Form & Search Slots</h2>
              <span className="text-[10.5px] text-[#7D848F]">Input · Search</span>
            </div>

            <div className="space-y-3">
              <div data-figma-component="Scalably / Input / Text" data-figma-label={sampleInput}>
                <input
                  type="text"
                  value={sampleInput}
                  onChange={(e) => setSampleInput(e.target.value)}
                  placeholder="Enter member name..."
                  className="w-full h-9 px-3 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] outline-none"
                />
              </div>

              <div data-figma-component="Scalably / Search / Field" data-figma-label="Search perks...">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#7D848F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={sampleSearch}
                    onChange={(e) => setSampleSearch(e.target.value)}
                    placeholder="Search perks, passes, or SKUs..."
                    className="w-full h-9 pl-8 pr-3 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card / Item Showcase */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-[#232323]">Synced Card / Item Gallery</h2>
            <span className="text-[11px] text-[#7D848F]">Scalably / Card / Item</span>
          </div>
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-2.5' : isTablet ? 'grid-cols-2 gap-3' : 'grid-cols-3 gap-4'}`}>
            {[
              {
                title: 'Lumaris Titanium Pass',
                price: '¥12,800',
                tag: 'VIP Tier',
                img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=80'
              },
              {
                title: 'Kyoto Ceremonial Matcha',
                price: '¥4,200',
                tag: 'Members Only',
                img: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80'
              },
              {
                title: 'Tokyo Studio Merch Pack',
                price: '¥8,900',
                tag: 'Limited',
                img: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=700&q=80'
              }
            ].map((card) => (
              <div key={card.title} data-figma-component="Scalably / Card / Item" data-figma-label={card.title}>
                <div className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden flex flex-col">
                  <div className="h-[140px] bg-[#EEF2FF] overflow-hidden">
                    <img src={card.img} alt={card.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div data-figma-component="Scalably / Badge / Status" data-figma-label={card.tag}>
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EEF2FF] border border-[#C7D2FE] text-[#36499B] text-[10.5px] font-semibold">
                          {card.tag}
                        </span>
                      </div>
                      <span className="text-[12px] font-semibold text-[#36499B]">{card.price}</span>
                    </div>
                    <div className="text-[13px] font-semibold text-[#232323] truncate">{card.title}</div>
                    <div data-figma-component="Scalably / Button / Primary" data-figma-label="Select">
                      <button
                        type="button"
                        className="w-full h-8 rounded-md bg-[#36499B] text-white text-[12px] font-medium cursor-pointer"
                      >
                        Select Item
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
