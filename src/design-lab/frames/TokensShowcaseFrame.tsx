import React, { useState } from 'react'
import {
  Badge,
  Button,
  CheckIcon,
  CopyIcon,
  ScalablyUIProvider,
  StatusBadge,
  Tag
} from '@scalably/ui'

interface ColorToken {
  name: string
  role: string
  hex: string
  rgb: string
  varName: string
  category: 'core' | 'accents' | 'neutrals'
  usage: string
}

const COLOR_TOKENS: ColorToken[] = [
  {
    name: 'Primary Brand',
    role: 'Primary CTA, headers & active nav',
    hex: '#36499B',
    rgb: 'rgb(54, 73, 155)',
    varName: '--lab-primary',
    category: 'core',
    usage: 'Primary buttons, key headings, active navigation tabs'
  },
  {
    name: 'Primary Dark (Hover)',
    role: 'Primary hover & active states',
    hex: '#2E3E84',
    rgb: 'rgb(46, 62, 132)',
    varName: '--lab-primary-dark',
    category: 'core',
    usage: 'Hover on primary CTAs, high-contrast borders'
  },
  {
    name: 'Primary Soft',
    role: 'Pill badges & active backgrounds',
    hex: '#E1EAF8',
    rgb: 'rgb(225, 234, 248)',
    varName: '--lab-primary-soft',
    category: 'core',
    usage: 'Active pill backgrounds, badge tints'
  },
  {
    name: 'Info / Secondary',
    role: 'Interactive links & info highlights',
    hex: '#2772F0',
    rgb: 'rgb(39, 114, 240)',
    varName: '--lab-info',
    category: 'accents',
    usage: 'Hyperlinks, info badges, new activity indicators'
  },
  {
    name: 'Success Active',
    role: 'Confirmed & verified states',
    hex: '#22BC4D',
    rgb: 'rgb(34, 188, 77)',
    varName: '--lab-success',
    category: 'accents',
    usage: 'Active pass status, success banners, verified ticks'
  },
  {
    name: 'Danger / Alert',
    role: 'Destructive actions & expirations',
    hex: '#EA3540',
    rgb: 'rgb(234, 53, 64)',
    varName: '--lab-danger',
    category: 'accents',
    usage: 'Expired passes, cancel actions, error alerts'
  },
  {
    name: 'Title & Primary Ink',
    role: 'High-contrast typography',
    hex: '#232323',
    rgb: 'rgb(35, 35, 35)',
    varName: '--lab-text',
    category: 'neutrals',
    usage: 'All H1-H3 titles, modal headers, primary body text'
  },
  {
    name: 'Secondary Muted Ink',
    role: 'Captions, hints & metadata',
    hex: '#777E90',
    rgb: 'rgb(119, 126, 144)',
    varName: '--lab-text-muted',
    category: 'neutrals',
    usage: 'Helper text, timestamps, secondary labels'
  },
  {
    name: 'Border & Divider',
    role: 'Card contours & table lines',
    hex: '#E6E8EC',
    rgb: 'rgb(230, 232, 236)',
    varName: '--lab-border',
    category: 'neutrals',
    usage: 'Default card borders, divider rules, input outlines'
  },
  {
    name: 'Canvas Background',
    role: 'Page canvas tint',
    hex: '#F8FAFF',
    rgb: 'rgb(248, 250, 255)',
    varName: '--lab-bg',
    category: 'neutrals',
    usage: 'Studio canvas background, page-level backdrops'
  }
]

/** Living sample of Scalably tokens — refreshed color palette showcase with copy & specs. */
export default function TokensShowcaseFrame() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'core' | 'accents' | 'neutrals'>('all')

  const handleCopy = (hex: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(hex)
    }
    setCopiedHex(hex)
    setTimeout(() => setCopiedHex(null), 1800)
  }

  const items = filter === 'all' ? COLOR_TOKENS : COLOR_TOKENS.filter((c) => c.category === filter)

  return (
    <ScalablyUIProvider>
      <div
        className="min-h-full px-6 py-8 max-w-5xl mx-auto select-none"
        style={{
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          color: '#232323',
          background: '#F8FAFF'
        }}
      >
        {/* Header */}
        <div className="mb-8 flex items-start justify-between flex-wrap gap-4 border-b border-[#E6E8EC] pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#36499B]">
                DESIGN SYSTEM · SCALABLY DNA
              </span>
              <StatusBadge status="success">Verified v2.0</StatusBadge>
            </div>
            <h1 className="text-[22px] font-semibold tracking-tight text-[#232323]">
              Color Token Specification
            </h1>
            <p className="text-[13px] text-[#777E90] mt-1">
              Source of truth for all Lab frames and @scalably/ui components. Click any color card to copy hex code.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#E6E8EC] shadow-xs">
            {(['all', 'core', 'accents', 'neutrals'] as const).map((cat) => (
              <Button
                key={cat}
                variant={filter === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Color Cards Grid — Redesigned Swatch Architecture */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {items.map((token) => {
            const isCopied = copiedHex === token.hex
            return (
              <div
                key={token.varName}
                onClick={() => handleCopy(token.hex)}
                className="bg-white rounded-2xl border border-[#E6E8EC] overflow-hidden hover:border-[#36499B]/50 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
              >
                {/* Visual Swatch Block */}
                <div
                  className="h-28 w-full relative flex items-end justify-between p-3.5 transition-transform group-hover:scale-[1.01]"
                  style={{ background: token.hex }}
                >
                  <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-white/90 text-[#232323] shadow-xs backdrop-blur-xs">
                    {token.category.toUpperCase()}
                  </span>

                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-black/40 text-white backdrop-blur-xs flex items-center gap-1">
                    {isCopied ? (
                      <>
                        <CheckIcon className="w-3 h-3 text-[#22BC4D]" />
                        <span>COPIED</span>
                      </>
                    ) : (
                      <>
                        <CopyIcon className="w-3 h-3 opacity-70" />
                        <span>{token.hex}</span>
                      </>
                    )}
                  </span>
                </div>

                {/* Meta & Specs */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-[#232323]">
                      {token.name}
                    </span>
                    <span className="text-[11px] font-mono text-[#36499B] bg-[#E1EAF8] px-2 py-0.5 rounded-md">
                      {token.hex}
                    </span>
                  </div>

                  <p className="text-[12px] text-[#777E90] line-clamp-1">
                    {token.role}
                  </p>

                  <div className="pt-2 border-t border-[#E6E8EC]/80 flex items-center justify-between text-[10px] font-mono text-[#777E90]">
                    <span>{token.varName}</span>
                    <span>{token.rgb}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Pattern Example */}
        <div className="bg-white rounded-2xl border border-[#E6E8EC] p-6 shadow-xs mb-8">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E6E8EC]">
            <div>
              <h2 className="text-[16px] font-semibold text-[#232323]">
                Token Application Pattern
              </h2>
              <p className="text-[12px] text-[#777E90]">
                Clean pass specimen rendered strictly using Scalably core tokens.
              </p>
            </div>
            <Tag>Live Component</Tag>
          </div>

          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div
              className="w-full sm:w-[160px] h-[210px] rounded-xl shrink-0 p-4 text-white flex flex-col justify-between shadow-sm relative overflow-hidden"
              style={{ background: 'linear-gradient(145deg, #36499B 0%, #2E3E84 60%, #2772F0 100%)' }}
            >
              <div className="flex justify-between items-center text-[10px] font-mono opacity-80">
                <span>SCALABLY</span>
                <span>PASS</span>
              </div>
              <div>
                <span className="text-[9px] font-mono tracking-widest block opacity-70">VIP MEMBER</span>
                <span className="text-[15px] font-bold tracking-tight">Genesis #042</span>
              </div>
            </div>

            <div className="flex-1 space-y-3">
              <div>
                <h3 className="text-[16px] font-semibold text-[#232323]">
                  Scalably Community Founder Pass
                </h3>
                <p className="text-[13px] text-[#777E90] mt-1 leading-relaxed">
                  Strict typography hierarchy with Poppins & Noto Sans JP, 12px/16px radius, soft borders and #36499B primary CTAs.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Button variant="default" size="sm">
                  Get Now
                </Button>
                <Button variant="outline" size="sm">
                  Share Pass
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
