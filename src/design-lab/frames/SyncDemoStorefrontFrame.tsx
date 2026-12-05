import React, { useMemo, useState } from 'react'
import { Check, Search, ShoppingBag, Sparkles, Star } from 'lucide-react'
import { useArtboardDevice } from '../useArtboardDevice'
import { LabModal } from '../labPortal'

interface DemoOffer {
  id: string
  name: string
  category: 'Passes' | 'Apparel' | 'Coffee'
  price: number
  badge: string
  rating: number
  img: string
  desc: string
}

const DEMO_OFFERS: DemoOffer[] = [
  {
    id: 'pass-titanium',
    name: 'Lumaris Titanium Member Card',
    category: 'Passes',
    price: 14800,
    badge: 'VIP Access',
    rating: 4.9,
    img: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=700&q=80',
    desc: 'Annual membership pass with backstage events, 15% store credit, and priority drops.'
  },
  {
    id: 'hoodie-noir',
    name: 'Heavyweight Tech Hoodie · Noir',
    category: 'Apparel',
    price: 10800,
    badge: 'New Drop',
    rating: 4.8,
    img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80',
    desc: '480gsm Japanese loopback cotton with matte tonal embroidery.'
  },
  {
    id: 'coffee-yirga',
    name: 'Single Origin Yirgacheffe 250g',
    category: 'Coffee',
    price: 2900,
    badge: 'Roast #12',
    rating: 4.9,
    img: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=700&q=80',
    desc: 'Jasmine, white peach, and bergamot tasting notes roasted in Tokyo.'
  },
  {
    id: 'tumbler-480',
    name: 'Vacuum Titanium Tumbler 480ml',
    category: 'Passes',
    price: 4900,
    badge: 'In Stock',
    rating: 4.9,
    img: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80',
    desc: 'Double-wall insulated titanium crafted in Tsubame-Sanjo.'
  },
  {
    id: 'cap-twill',
    name: '6-Panel Organic Twill Cap',
    category: 'Apparel',
    price: 3800,
    badge: 'Popular',
    rating: 4.7,
    img: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=700&q=80',
    desc: 'Structured cotton twill with brushed nickel clasp.'
  },
  {
    id: 'dripper-mino',
    name: 'Mino Ware Ceramic Dripper V02',
    category: 'Coffee',
    price: 5500,
    badge: 'Craft',
    rating: 4.8,
    img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80',
    desc: 'Hand-glazed Mino porcelain dripper for clean pour-over extraction.'
  }
]

export default function SyncDemoStorefrontFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const [cat, setCat] = useState<'All' | 'Passes' | 'Apparel' | 'Coffee'>('All')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [checkoutItem, setCheckoutItem] = useState<DemoOffer | null>(null)
  const [buyerEmail, setBuyerEmail] = useState('kenji.sato@scalably.com')
  const [ordered, setOrdered] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return DEMO_OFFERS.filter((item) => {
      if (cat !== 'All' && item.category !== cat) return false
      if (!q) return true
      return item.name.toLowerCase().includes(q) || item.badge.toLowerCase().includes(q)
    })
  }, [cat, query])

  const totalCart = Object.values(cart).reduce((a, b) => a + b, 0)

  return (
    <div
      ref={containerRef}
      className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-sans ${
        isMobile ? 'px-2 py-2.5' : isTablet ? 'px-4 py-4' : 'px-6 py-5'
      }`}
    >
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Top Storefront Bar */}
        <header className="bg-white border border-[#E6E8EC] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <div data-figma-component="Scalably / Badge / Status" data-figma-label="Lumaris Official">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EEF2FF] border border-[#C7D2FE] text-[#36499B] text-[10.5px] font-semibold">
                  <Sparkles className="w-3 h-3" /> Lumaris Official
                </span>
              </div>
              <span className="text-[11px] text-[#7D848F]">Member Storefront</span>
            </div>
            <h1 className={`${isMobile ? 'text-[17px]' : 'text-[20px]'} font-semibold text-[#232323] leading-tight`}>
              Curated Member Perks & Drops
            </h1>
          </div>

          <div className={`flex items-center gap-2 ${isMobile ? 'w-full' : 'shrink-0'}`}>
            <div
              data-figma-component="Scalably / Search / Field"
              data-figma-label="Search drops..."
              className={isMobile ? 'flex-1 min-w-0' : 'w-[220px]'}
            >
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7D848F] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search drops..."
                  className="w-full h-9 pl-8 pr-2.5 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] outline-none"
                />
              </div>
            </div>

            <div data-figma-component="Scalably / Button / Secondary" data-figma-label={`Bag (${totalCart})`}>
              <button
                type="button"
                onClick={() => {
                  setCheckoutItem(DEMO_OFFERS[0])
                  setOrdered(false)
                }}
                className="h-9 px-3 rounded-md border border-[#E6E8EC] bg-white text-[#232323] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#36499B]" />
                <span>{totalCart}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['All', 'Passes', 'Apparel', 'Coffee'] as const).map((tab) => {
            const active = cat === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setCat(tab)}
                className={`h-8 px-3 rounded-md text-[12px] font-medium border cursor-pointer transition ${
                  active
                    ? 'bg-[#232323] text-white border-[#232323]'
                    : 'bg-white text-[#5B6370] border-[#E6E8EC] hover:border-[#36499B]'
                }`}
              >
                {tab}
              </button>
            )
          })}
        </div>

        {/* Product Grid */}
        <div
          className={`grid ${
            isMobile ? 'grid-cols-1 gap-2.5' : isTablet ? 'grid-cols-2 gap-3.5' : 'grid-cols-3 gap-4'
          }`}
        >
          {filtered.map((item) => (
            <div key={item.id} data-figma-component="Scalably / Card / Item" data-figma-label={item.name}>
              <article className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden flex flex-col h-full">
                <div className="relative h-[165px] bg-[#EEF2FF] overflow-hidden">
                  <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                  <div
                    data-figma-component="Scalably / Badge / Status"
                    data-figma-label={item.badge}
                    className="absolute top-2.5 left-2.5"
                  >
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EEF2FF] border border-[#C7D2FE] text-[#36499B] text-[10.5px] font-semibold">
                      {item.badge}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col gap-2 min-w-0">
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <h2 className="text-[13px] font-semibold text-[#232323] truncate">{item.name}</h2>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#232323] shrink-0">
                      <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                      {item.rating}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#5B6370] line-clamp-2">{item.desc}</p>
                  <div className="pt-2 mt-auto flex items-center justify-between gap-2 border-t border-[#E6E8EC]">
                    <span className="text-[13.5px] font-semibold text-[#36499B]">
                      ¥{item.price.toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <div data-figma-component="Scalably / Button / Secondary" data-figma-label="+ Bag">
                        <button
                          type="button"
                          onClick={() => setCart((p) => ({ ...p, [item.id]: (p[item.id] || 0) + 1 }))}
                          className="h-8 px-2.5 rounded-md border border-[#E6E8EC] bg-white text-[#232323] text-[11.5px] font-medium cursor-pointer"
                        >
                          + Bag
                        </button>
                      </div>
                      <div data-figma-component="Scalably / Button / Primary" data-figma-label="Buy Now">
                        <button
                          type="button"
                          onClick={() => {
                            setCheckoutItem(item)
                            setOrdered(false)
                          }}
                          className="h-8 px-3 rounded-md bg-[#36499B] text-white text-[11.5px] font-medium cursor-pointer"
                        >
                          Buy Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>

      {checkoutItem && (
        <LabModal onClose={() => setCheckoutItem(null)}>
          <div className="bg-white border border-[#E6E8EC] rounded-lg w-full max-w-[420px] p-4 space-y-3 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10.5px] font-semibold text-[#36499B]">Instant Checkout</div>
                <h3 className="text-[15px] font-semibold text-[#232323] truncate">{checkoutItem.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutItem(null)}
                className="text-[12px] text-[#7D848F] hover:text-[#232323] cursor-pointer"
              >
                Close
              </button>
            </div>

            {ordered ? (
              <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[12px] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Order confirmed for {buyerEmail}!</span>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-[#5B6370]">Receipt Email</label>
                  <div data-figma-component="Scalably / Input / Text" data-figma-label={buyerEmail}>
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] outline-none"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[13px] font-semibold pt-2 border-t border-[#E6E8EC]">
                  <span>Total</span>
                  <span className="text-[#36499B]">¥{checkoutItem.price.toLocaleString()}</span>
                </div>
                <div data-figma-component="Scalably / Button / Primary" data-figma-label="Confirm Order">
                  <button
                    type="button"
                    onClick={() => setOrdered(true)}
                    className="w-full h-9 rounded-md bg-[#36499B] text-white text-[12px] font-medium cursor-pointer"
                  >
                    Confirm Order
                  </button>
                </div>
              </>
            )}
          </div>
        </LabModal>
      )}
    </div>
  )
}
