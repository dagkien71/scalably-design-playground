import React, { useState } from 'react'
import {
  Button,
  ScalablyUIProvider,
  TabItem,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@scalably/ui'
import { ChevronLeft, Heart, Minus, Plus, Share2 } from 'lucide-react'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SURFACE = '#FFFFFF'
const INK = '#18181B'

const GALLERY = [
  {
    id: 0,
    label: 'Front',
    tone: 'linear-gradient(145deg, #36499B 0%, #5983D8 48%, #E1EAF8 100%)'
  },
  {
    id: 1,
    label: 'Detail',
    tone: 'linear-gradient(160deg, #18181B 0%, #36499B 55%, #78A3E2 100%)'
  },
  {
    id: 2,
    label: 'Pack',
    tone: 'linear-gradient(135deg, #F2F6FC 0%, #C9DAF4 45%, #2772F0 100%)'
  }
]

const SIZES = ['S', 'M', 'L', 'XL'] as const

/**
 * Shop Item Detail — Lab redesign of auth-shop-item-detail (Brief).
 * @scalably/ui: Button, Tabs, TabItem · interactive · colors from Brief.
 */
export default function ItemDetailV2Frame() {
  const [image, setImage] = useState(0)
  const [size, setSize] = useState<(typeof SIZES)[number]>('M')
  const [qty, setQty] = useState(1)
  const [liked, setLiked] = useState(false)
  const [buying, setBuying] = useState(false)
  const [bought, setBought] = useState(false)
  const [metaTab, setMetaTab] = useState('info')
  const [stock] = useState(97)

  const onGetNow = () => {
    if (buying || stock < 1) return
    setBuying(true)
    window.setTimeout(() => {
      setBuying(false)
      setBought(true)
    }, 700)
  }

  return (
    <ScalablyUIProvider>
      <div
        className="item-detail-brief min-h-full"
        style={{
          background:
            'radial-gradient(90% 60% at 100% 0%, rgba(39,114,240,0.10) 0%, transparent 50%), radial-gradient(80% 50% at 0% 0%, rgba(54,73,155,0.12) 0%, transparent 55%), #F4F6FB',
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          color: INK
        }}
      >
        <style>{`
          .item-detail-brief .idb-fade { animation: idbFade 420ms ease-out both; }
          .item-detail-brief .idb-rise { animation: idbRise 520ms cubic-bezier(0.22,1,0.36,1) both; }
          .item-detail-brief .idb-thumb {
            transition: outline-color 160ms ease, transform 160ms ease;
          }
          .item-detail-brief .idb-thumb:hover { transform: translateY(-1px); }
          .item-detail-brief .idb-size {
            transition: background 160ms ease, color 160ms ease, border-color 160ms ease;
          }
          @keyframes idbFade { from { opacity: 0 } to { opacity: 1 } }
          @keyframes idbRise {
            from { opacity: 0; transform: translateY(8px) }
            to { opacity: 1; transform: translateY(0) }
          }
          @media (min-width: 900px) {
            .item-detail-brief .idb-grid {
              display: grid;
              grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
              gap: 40px;
              align-items: start;
            }
          }
        `}</style>

        <header
          className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 md:px-8 h-14 border-b"
          style={{
            background: 'rgba(255,255,255,0.92)',
            borderColor: 'rgba(24,24,27,0.08)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium"
            style={{ color: 'rgba(24,24,27,0.55)' }}
          >
            <ChevronLeft className="w-4 h-4" />
            Product List
          </button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Favorite"
              onClick={() => setLiked((v) => !v)}
              style={{ color: liked ? '#E11D48' : undefined }}
            >
              <Heart className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} />
            </Button>
            <Button variant="outline" size="icon" aria-label="Share">
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <main className="px-5 md:px-8 py-7 md:py-9 max-w-[1080px] mx-auto">
          <div className="idb-fade mb-6 md:mb-8">
            <p
              className="text-[11px] font-semibold tracking-[0.14em] uppercase mb-2"
              style={{ color: PRIMARY }}
            >
              Lumaris · Red Shop 1
            </p>
            <h1
              className="font-medium tracking-[-0.02em] mb-1.5"
              style={{ fontSize: 28, lineHeight: 1.25, color: INK }}
            >
              Midnight Studio Tee
            </h1>
            <p className="text-[14px] leading-relaxed max-w-lg" style={{ color: 'rgba(24,24,27,0.58)' }}>
              Limited merch for members · contact seller or get it now while stock lasts.
            </p>
          </div>

          <div className="idb-grid idb-rise">
            {/* Gallery — dominant visual plane */}
            <div>
              <div
                className="relative overflow-hidden rounded-[14px] aspect-square mb-3"
                style={{
                  background: GALLERY[image].tone,
                  boxShadow: '0 16px 40px rgba(54,73,155,0.12)'
                }}
              >
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-6 text-center">
                  <p className="text-[12px] font-semibold tracking-[0.16em] uppercase opacity-80 mb-2">
                    Scalably
                  </p>
                  <p className="text-[22px] font-medium tracking-[-0.02em]">{GALLERY[image].label}</p>
                </div>
                <span
                  className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-md"
                  style={{ background: SURFACE, color: INFO }}
                >
                  Stock · {stock}
                </span>
              </div>
              <div className="flex gap-2">
                {GALLERY.map((g, i) => (
                  <button
                    key={g.id}
                    type="button"
                    className="idb-thumb flex-1 aspect-[4/3] rounded-[10px] outline outline-2 outline-offset-0"
                    style={{
                      background: g.tone,
                      outlineColor: i === image ? PRIMARY : 'transparent'
                    }}
                    onClick={() => setImage(i)}
                    aria-label={`View ${g.label}`}
                  />
                ))}
              </div>
            </div>

            {/* Purchase panel */}
            <div
              className="rounded-[14px] border p-5 md:p-6"
              style={{
                background: SURFACE,
                borderColor: 'rgba(24,24,27,0.08)',
                boxShadow: '0 12px 32px rgba(24,24,27,0.04)'
              }}
            >
              <Tabs value={metaTab} onValueChange={setMetaTab}>
                <TabsList>
                  <TabsTrigger value="info">Info</TabsTrigger>
                  <TabsTrigger value="stock">Stock</TabsTrigger>
                  <TabsTrigger value="seller">Seller</TabsTrigger>
                </TabsList>
                <TabsContent value="info" className="pt-4">
                  <p className="text-[13px] leading-relaxed" style={{ color: 'rgba(24,24,27,0.62)' }}>
                    Soft cotton tee from the Lumaris exclusive drop. Ships worldwide · returns within
                    14 days for members.
                  </p>
                </TabsContent>
                <TabsContent value="stock" className="pt-4">
                  <p className="text-[20px] font-medium tracking-[-0.02em]" style={{ color: PRIMARY }}>
                    {stock}
                  </p>
                  <p className="text-[13px] mt-1" style={{ color: 'rgba(24,24,27,0.55)' }}>
                    units available · updates live when you Get Now
                  </p>
                </TabsContent>
                <TabsContent value="seller" className="pt-4">
                  <p className="text-[14px] font-medium" style={{ color: INK }}>
                    Red Shop 1
                  </p>
                  <p className="text-[13px] mt-1" style={{ color: INFO }}>
                    Official Lumaris partner store
                  </p>
                </TabsContent>
              </Tabs>

              <div className="mt-6">
                <p className="text-[12px] font-semibold mb-2" style={{ color: 'rgba(24,24,27,0.5)' }}>
                  Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((s) => {
                    const on = s === size
                    return (
                      <button
                        key={s}
                        type="button"
                        className="idb-size w-11 h-11 rounded-[10px] text-[13px] font-semibold border"
                        style={{
                          borderColor: on ? PRIMARY : 'rgba(24,24,27,0.12)',
                          background: on ? PRIMARY : SURFACE,
                          color: on ? SURFACE : INK
                        }}
                        onClick={() => setSize(s)}
                      >
                        {s}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-[12px] font-semibold" style={{ color: 'rgba(24,24,27,0.5)' }}>
                  Quantity
                </p>
                <div
                  className="inline-flex items-center gap-1 rounded-[10px] border px-1"
                  style={{ borderColor: 'rgba(24,24,27,0.12)' }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Decrease"
                    disabled={qty <= 1}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-8 text-center text-[14px] font-medium tabular-nums">{qty}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Increase"
                    disabled={qty >= stock}
                    onClick={() => setQty((q) => Math.min(stock, q + 1))}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                <Button className="flex-1" loading={buying} onClick={onGetNow}>
                  {bought ? 'Added · Get more' : 'Get Now'}
                </Button>
                <Button variant="outline" className="flex-1">
                  Contact Seller
                </Button>
              </div>
              {bought ? (
                <p className="mt-3 text-[12px] font-medium" style={{ color: INFO }}>
                  Size {size} · qty {qty} ready in your bag
                </p>
              ) : null}
            </div>
          </div>

          {/* Product content tabs */}
          <section
            className="idb-rise mt-8 md:mt-10 rounded-[14px] border p-5 md:p-6"
            style={{
              background: SURFACE,
              borderColor: 'rgba(24,24,27,0.08)',
              animationDelay: '80ms'
            }}
          >
            <TabItem
              oneView
              onChange={() => undefined}
              items={[
                {
                  title: 'Overview',
                  content: (
                    <div className="pt-4 space-y-2">
                      <p className="text-[14px] font-medium" style={{ color: INK }}>
                        What you get
                      </p>
                      <p className="text-[13px] leading-relaxed" style={{ color: 'rgba(24,24,27,0.62)' }}>
                        Midweight cotton, double-needle finish, Lumaris mark at the hem. Designed for
                        everyday community meetups and drops.
                      </p>
                    </div>
                  )
                },
                {
                  title: 'Reviews',
                  content: (
                    <div className="pt-4 space-y-3">
                      <p className="text-[13px]" style={{ color: 'rgba(24,24,27,0.55)' }}>
                        0.0 · 0 reviews
                      </p>
                      <Button variant="secondary" size="sm">
                        Write a Review
                      </Button>
                      <p className="text-[13px]" style={{ color: 'rgba(24,24,27,0.45)' }}>
                        No reviews yet — be the first member to share feedback.
                      </p>
                    </div>
                  )
                },
                {
                  title: 'Description',
                  content: (
                    <div className="pt-4 space-y-2">
                      <p className="text-[13px] leading-relaxed" style={{ color: 'rgba(24,24,27,0.62)' }}>
                        Machine wash cold · tumble dry low. Color may transfer on first wash. Exclusive
                        to Lumaris community storefronts.
                      </p>
                      <button
                        type="button"
                        className="text-[13px] font-medium"
                        style={{ color: INFO }}
                        onClick={() => setMetaTab('seller')}
                      >
                        View seller details →
                      </button>
                    </div>
                  )
                }
              ]}
            />
          </section>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
