import React, { useEffect, useState } from 'react'
import { useArtboardDevice } from '../useArtboardDevice'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Badge,
  Button,
  CartIcon,
  CheckIcon,
  IconButton,
  ScalablyUIProvider,
  ShareIcon,
  StatusBadge,
  TabItem,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@scalably/ui'
import { Heart, Minus, Pause, Play, Plus } from 'lucide-react'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SURFACE = '#FFFFFF'
const INK = '#232323'

const SLIDES = [
  {
    id: 0,
    tag: 'Front View',
    title: 'Midnight Studio Tee',
    subtitle: '100% Organic Heavyweight Cotton · Front Minimal Mark',
    tone: 'linear-gradient(145deg, #36499B 0%, #4D68BF 48%, #CBD8F6 100%)',
    badge: 'Front'
  },
  {
    id: 1,
    tag: 'Back View',
    title: 'Typography & Graphic',
    subtitle: 'Scalably Community Insignia · Tokyo Screenprint',
    tone: 'linear-gradient(160deg, #18181B 0%, #2E3E84 55%, #688FD4 100%)',
    badge: 'Back'
  },
  {
    id: 2,
    tag: 'Fabric Detail',
    title: '240 GSM Double Stitch',
    subtitle: 'Pre-shrunk ring-spun combed yarn with durable ribbed collar',
    tone: 'linear-gradient(135deg, #24336B 0%, #3B56A6 50%, #9AB8EB 100%)',
    badge: 'Detail'
  },
  {
    id: 3,
    tag: 'Pack & Box',
    title: 'Collector Edition Box',
    subtitle: 'Matte silver foil seal · Authenticity NFC Tag embedded',
    tone: 'linear-gradient(140deg, #E8EEFB 0%, #BACFF7 45%, #2772F0 100%)',
    badge: 'Pack'
  }
]

const SIZES = ['S', 'M', 'L', 'XL'] as const

/**
 * Shop Item Detail — Lab redesign with interactive slideshow carousel.
 * User instruction: "chỗ này làm sideshow giúp tôi"
 * Implements smooth carousel with prev/next navigation, dot indicators,
 * autoplay toggle, slide counter and thumbnail gallery.
 */
export default function ItemDetailV2Frame() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)
  const [size, setSize] = useState<(typeof SIZES)[number]>('M')
  const [qty, setQty] = useState(1)
  const [liked, setLiked] = useState(false)
  const [buying, setBuying] = useState(false)
  const [bought, setBought] = useState(false)
  const [metaTab, setMetaTab] = useState('info')
  const [stock] = useState(97)

  // Slideshow autoplay timer
  useEffect(() => {
    if (!autoPlay) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length)
    }, 3200)
    return () => clearInterval(timer)
  }, [autoPlay])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
  }

  const onGetNow = () => {
    if (buying || stock < 1) return
    setBuying(true)
    window.setTimeout(() => {
      setBuying(false)
      setBought(true)
    }, 700)
  }

  const active = SLIDES[currentSlide]
  const { containerRef, isMobile } = useArtboardDevice(390)

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className="item-detail-brief min-h-full select-none"
        style={{
          background:
            'radial-gradient(90% 60% at 100% 0%, rgba(39,114,240,0.08) 0%, transparent 50%), radial-gradient(80% 50% at 0% 0%, rgba(54,73,155,0.10) 0%, transparent 55%), #F8FAFF',
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          color: INK
        }}
      >
        <style>{`
          .item-detail-brief .idb-fade { animation: idbFade 360ms ease-out both; }
          .item-detail-brief .idb-thumb {
            transition: all 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
          }
          .item-detail-brief .idb-thumb:hover { transform: translateY(-2px); }
          @keyframes idbFade { from { opacity: 0.6; transform: scale(0.99); } to { opacity: 1; transform: scale(1); } }
        `}</style>

        {/* Top Header */}
        <header
          className="sticky top-0 z-10 flex items-center justify-between gap-3 px-6 h-14 border-b"
          style={{
            background: 'rgba(255,255,255,0.95)',
            borderColor: '#E6E8EC',
            backdropFilter: 'blur(8px)'
          }}
        >
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <ArrowLeftIcon className="w-3.5 h-3.5 mr-1 text-[#36499B]" />
              Product Catalog
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLiked((v) => !v)}
            >
              <Heart
                className="w-3.5 h-3.5 mr-1"
                fill={liked ? '#EA3540' : 'none'}
                color={liked ? '#EA3540' : '#777E90'}
              />
              <span>{liked ? 'Saved' : 'Save'}</span>
            </Button>
            <Button variant="outline" size="sm">
              <ShareIcon className="w-3.5 h-3.5 mr-1 text-[#777E90]" />
              <span>Share</span>
            </Button>
          </div>
        </header>

        <main className={isMobile ? "px-3 py-4 w-full" : "px-5 md:px-8 py-7 md:py-9 max-w-[1080px] mx-auto"}>
          {/* Header Title */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <p
                className="text-[11px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: PRIMARY }}
              >
                Lumaris · Official Merch Drop
              </p>
              <StatusBadge status="info">Exclusive</StatusBadge>
            </div>
            <h1
              className="font-medium tracking-tight text-[#232323]"
              style={{ fontSize: 26, lineHeight: 1.25 }}
            >
              Midnight Studio Tee
            </h1>
            <p className="text-[13px] text-[#777E90] mt-1">
              Limited apparel drop for verified members · free shipping worldwide within 14 days.
            </p>
          </div>

          <div className={isMobile ? "flex flex-col gap-6 items-start w-full" : "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"}>
            {/* Gallery Column: Interactive Slideshow */}
            <div className={isMobile ? "w-full" : "lg:col-span-7"}>
              {/* Main Slideshow Stage */}
              <div
                className="idb-fade relative overflow-hidden rounded-2xl aspect-square mb-3.5 group shadow-sm"
                style={{
                  background: active.tone,
                  boxShadow: '0 12px 32px rgba(54,73,155,0.12)'
                }}
              >
                {/* Foreground Slide Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-8 text-center select-none pointer-events-none">
                  <span className="text-[11px] font-medium tracking-[0.2em] uppercase opacity-85 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs mb-2">
                    SCALABLY STUDIOS
                  </span>
                  <h2 className="text-[24px] font-medium tracking-tight drop-shadow-xs">
                    {active.title}
                  </h2>
                  <p className="text-[12px] opacity-80 mt-1 max-w-xs leading-normal">
                    {active.subtitle}
                  </p>
                </div>

                {/* Stock Tag on Top-Left */}
                <div className="absolute top-3.5 left-3.5 z-10">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/95 text-[#36499B] shadow-xs backdrop-blur-sm border border-black/5">
                    Stock · {stock} available
                  </span>
                </div>

                {/* Slideshow Counter & Autoplay on Top-Right */}
                <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAutoPlay(!autoPlay)}
                    style={{
                      background: 'rgba(255,255,255,0.92)',
                      borderColor: 'rgba(0,0,0,0.08)',
                      height: 28,
                      padding: '0 8px',
                      fontSize: 11
                    }}
                  >
                    {autoPlay ? (
                      <>
                        <Pause className="w-3 h-3 mr-1 text-[#36499B]" />
                        <span>Auto</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 mr-1 text-[#777E90]" />
                        <span>Play</span>
                      </>
                    )}
                  </Button>
                  <span className="px-2 py-1 rounded-full text-[11px] font-mono font-medium bg-black/40 text-white backdrop-blur-xs">
                    {currentSlide + 1} / {SLIDES.length}
                  </span>
                </div>

                {/* Prev Navigation Arrow */}
                <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 opacity-90 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={prevSlide}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      padding: 0,
                      background: 'rgba(255,255,255,0.92)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    title="Previous Slide"
                  >
                    <ArrowLeftIcon className="w-4 h-4 text-[#232323]" />
                  </Button>
                </div>

                {/* Next Navigation Arrow */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10 opacity-90 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={nextSlide}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      padding: 0,
                      background: 'rgba(255,255,255,0.92)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    title="Next Slide"
                  >
                    <ArrowRightIcon className="w-4 h-4 text-[#232323]" />
                  </Button>
                </div>

                {/* Bottom Slide Indicators (Dots) */}
                <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-xs">
                  {SLIDES.map((s, idx) => (
                    <Button
                      key={s.id}
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentSlide(idx)}
                      style={{
                        width: idx === currentSlide ? 20 : 7,
                        height: 7,
                        borderRadius: 9999,
                        padding: 0,
                        border: 'none',
                        background: idx === currentSlide ? '#FFFFFF' : 'rgba(255,255,255,0.4)',
                        transition: 'all 200ms ease'
                      }}
                      title={`Slide ${idx + 1}: ${s.badge}`}
                    />
                  ))}
                </div>
              </div>

              {/* Thumbnails Strip */}
              <div className="grid grid-cols-4 gap-2.5">
                {SLIDES.map((s, idx) => {
                  const isCurrent = idx === currentSlide
                  return (
                    <div
                      key={s.id}
                      onClick={() => setCurrentSlide(idx)}
                      className={`idb-thumb cursor-pointer rounded-xl p-1.5 border transition-all ${
                        isCurrent
                          ? 'border-[#36499B] bg-white shadow-xs'
                          : 'border-[#E6E8EC] bg-white/70 hover:border-[#36499B]/40'
                      }`}
                    >
                      <div
                        className="aspect-[4/3] rounded-lg mb-1 flex items-center justify-center text-white"
                        style={{ background: s.tone }}
                      >
                        <span className="text-[10px] font-semibold opacity-90 drop-shadow-xs">
                          {s.badge}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-center truncate text-[#232323]">
                        {s.tag}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Purchase & Details Column */}
            <div className={isMobile ? "w-full space-y-4" : "lg:col-span-5 space-y-4"}>
              <div
                className="rounded-2xl border p-5 md:p-6"
                style={{
                  background: SURFACE,
                  borderColor: '#E6E8EC',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.03)'
                }}
              >
                {/* Meta Tabs */}
                <Tabs value={metaTab} onValueChange={setMetaTab}>
                  <TabsList>
                    <TabsTrigger value="info">Information</TabsTrigger>
                    <TabsTrigger value="stock">Inventory</TabsTrigger>
                    <TabsTrigger value="seller">Seller</TabsTrigger>
                  </TabsList>
                  <TabsContent value="info" className="pt-3.5">
                    <p className="text-[13px] leading-relaxed text-[#555]">
                      Soft organic cotton tee from the Lumaris exclusive seasonal drop. Ships worldwide with tracked logistics. Returns accepted within 14 days for members.
                    </p>
                  </TabsContent>
                  <TabsContent value="stock" className="pt-3.5">
                    <p className="text-[18px] font-medium text-[#36499B]">
                      {stock} units in stock
                    </p>
                    <p className="text-[12px] text-[#777E90] mt-0.5">
                      Real-time inventory sync enabled on mainnet.
                    </p>
                  </TabsContent>
                  <TabsContent value="seller" className="pt-3.5">
                    <p className="text-[14px] font-medium text-[#232323]">
                      Lumaris Official Creator Hub
                    </p>
                    <p className="text-[12px] text-[#2772F0] mt-0.5">
                      Verified Partner Store #01
                    </p>
                  </TabsContent>
                </Tabs>

                {/* Size Selector */}
                <div className="mt-5 pt-4 border-t border-[#E6E8EC]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-medium text-[#232323]">
                      Select Size
                    </span>
                    <span className="text-[11px] text-[#777E90]">
                      Standard Asian Fit
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SIZES.map((s) => {
                      const on = s === size
                      return (
                        <Button
                          key={s}
                          variant={on ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSize(s)}
                          style={{ minWidth: 44 }}
                        >
                          {s}
                        </Button>
                      )
                    })}
                  </div>
                </div>

                {/* Quantity */}
                <div className="mt-4 pt-3 border-t border-[#E6E8EC] flex items-center justify-between gap-3">
                  <span className="text-[12px] font-medium text-[#232323]">
                    Quantity
                  </span>
                  <div className="inline-flex items-center gap-2 border border-[#E6E8EC] rounded-lg p-1 bg-white">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={qty <= 1}
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      style={{ width: 28, height: 28, padding: 0 }}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </Button>
                    <span className="w-8 text-center text-[13px] font-medium tabular-nums text-[#232323]">
                      {qty}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={qty >= stock}
                      onClick={() => setQty((q) => Math.min(stock, q + 1))}
                      style={{ width: 28, height: 28, padding: 0 }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="mt-5 pt-4 border-t border-[#E6E8EC] flex flex-col gap-2">
                  <Button
                    variant="default"
                    onClick={onGetNow}
                    disabled={buying}
                  >
                    <CartIcon className="w-4 h-4 mr-1.5" />
                    {bought ? 'Added to Bag · Get More' : 'Get Now — $42.00'}
                  </Button>
                  <Button variant="outline">
                    Contact Creator
                  </Button>
                </div>

                {bought && (
                  <div className="mt-3 p-2.5 rounded-lg bg-[#E1EAF8]/50 border border-[#36499B]/20 flex items-center gap-2">
                    <CheckIcon className="w-4 h-4 text-[#36499B] shrink-0" />
                    <span className="text-[12px] text-[#36499B]">
                      Size {size} (Qty: {qty}) successfully placed in bag!
                    </span>
                  </div>
                )}
              </div>

              {/* Benefits / Guarantees card */}
              <div className="p-4 rounded-xl border border-[#E6E8EC] bg-white space-y-2">
                <div className="flex items-center gap-2">
                  <CheckIcon className="w-4 h-4 text-[#22BC4D] shrink-0" />
                  <span className="text-[12px] text-[#232323] font-medium">
                    Authentic Lumaris drop guarantee
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckIcon className="w-4 h-4 text-[#22BC4D] shrink-0" />
                  <span className="text-[12px] text-[#232323] font-medium">
                    Worldwide tracked priority shipping
                  </span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
