import React, { useState } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronsLeft,
  ChevronsRight,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  ThumbsUp,
  Truck
} from 'lucide-react'
import { useArtboardDevice } from '../useArtboardDevice'
import { LabModal } from '../labPortal'

const GALLERY = [
  {
    id: 'profile',
    label: 'Profile',
    url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'desk',
    label: 'Desk Setup',
    url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'lid',
    label: 'Lid Seal',
    url: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80'
  }
]

const VARIANTS = ['Matte Slate', 'Brushed Silver', 'Deep Navy']

const RELATED = [
  {
    id: 'hoodie',
    name: 'Lumaris Heavyweight Tech Hoodie',
    price: 10800,
    img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'coffee',
    name: 'Pure Nature Ethiopia Single Origin',
    price: 2900,
    img: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'dripper',
    name: 'Mino Ware Ceramic Dripper V02',
    price: 5500,
    img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=300&q=80'
  }
]

export default function FigmaScreenDetailV1Frame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activePhotoId, setActivePhotoId] = useState('profile')
  const [variant, setVariant] = useState('Matte Slate')
  const [qty, setQty] = useState(1)
  const [liked, setLiked] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [infoTab, setInfoTab] = useState<'overview' | 'specs' | 'shipping'>('overview')
  const [buyModalOpen, setBuyModalOpen] = useState(false)

  const activePhoto = GALLERY.find((g) => g.id === activePhotoId) || GALLERY[0]
  const unitPrice = 4900
  const total = unitPrice * qty

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-sans flex">
      {/* Desktop / Tablet Sidebar */}
      {!isMobile && (
        <aside className="flex shrink-0 bg-white border-r border-[#E6E8EC]">
          <div className="w-[52px] border-r border-[#E6E8EC] py-3 flex flex-col items-center gap-2.5 bg-white">
            {['LU', 'PN', 'GS'].map((id, i) => (
              <div
                key={id}
                className={`w-8 h-8 rounded-md text-[11px] font-semibold flex items-center justify-center ${
                  i === 0
                    ? 'bg-[#EEF2FF] text-[#36499B] border border-[#36499B]'
                    : 'bg-[#F8FAFF] text-[#5B6370] border border-[#E6E8EC]'
                }`}
              >
                {id}
              </div>
            ))}
          </div>

          {sidebarOpen ? (
            <div className={`${isTablet ? 'w-[196px]' : 'w-[224px]'} flex flex-col justify-between bg-white`}>
              <div className="p-3 space-y-4">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[12px] font-semibold truncate">Lumaris Member Store</span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="w-6 h-6 rounded border border-[#E6E8EC] flex items-center justify-center text-[#7D848F] cursor-pointer"
                  >
                    <ChevronsLeft className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1 text-[12px]">
                  <div className="flex items-center justify-between px-1.5 pb-1 text-[11px] font-semibold text-[#5B6370]">
                    <span>Storefront</span>
                    <Store className="w-3.5 h-3.5 text-[#7D848F]" />
                  </div>
                  <div className="px-2.5 py-1.5 rounded-md text-[#4B5563]">Product Catalog</div>
                  <div className="px-2.5 py-1.5 rounded-md bg-[#EEF2FF] text-[#36499B] font-medium flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-sm bg-[#36499B]" />
                    <span>Product Detail</span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-md text-[#4B5563]">Account / Switch User</div>
                </div>

                <div className="pt-2 border-t border-[#E6E8EC] space-y-1 text-[12px]">
                  <div className="px-1.5 pb-1 text-[11px] font-semibold text-[#5B6370]">Categories</div>
                  <div className="px-2.5 py-1.5 rounded-md bg-[#F8FAFF] text-[#36499B] font-medium flex items-center justify-between">
                    <span>All Products</span>
                    <span className="w-1.5 h-1.5 rounded-sm bg-[#36499B]" />
                  </div>
                  <div className="px-2.5 py-1.5 text-[#4B5563]">Apparel</div>
                  <div className="px-2.5 py-1.5 text-[#4B5563]">Specialty Coffee</div>
                  <div className="px-2.5 py-1.5 text-[#4B5563]">Desk & Gear</div>
                </div>
              </div>

              <div className="p-3 border-t border-[#E6E8EC] space-y-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-[#EEF2FF] text-[#36499B] text-[11px] font-semibold flex items-center justify-center shrink-0">
                    KS
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold truncate">Kenji Sato</div>
                    <div className="text-[10px] text-[#7D848F] truncate">kenji.sato@scalably.com</div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="font-bold text-[#36499B]">Scalably</span>
                  <span className="text-[#7D848F]">Store</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-2 bg-white">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="w-7 h-7 rounded border border-[#E6E8EC] flex items-center justify-center text-[#7D848F] cursor-pointer"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </aside>
      )}

      {/* Main Content */}
      <main className={`flex-1 min-w-0 ${isMobile ? 'px-2 py-2.5' : isTablet ? 'px-4 py-4' : 'px-6 py-5'} space-y-3.5`}>
        {/* Top Back Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5B6370] hover:text-[#232323] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </button>
          {cartCount > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EEF2FF] text-[#36499B] text-[11px] font-semibold">
              <ShoppingCart className="w-3 h-3" /> {cartCount} in cart
            </span>
          )}
        </div>

        {/* Product Detail Main Card */}
        <section className={`bg-white border border-[#E6E8EC] rounded-lg ${isMobile ? 'px-2.5 py-2.5' : 'p-4'}`}>
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-12 gap-5'}`}>
            {/* Gallery Column */}
            <div className={`${isMobile ? '' : 'col-span-6'} space-y-2.5 min-w-0`}>
              <div className={`relative rounded-md overflow-hidden bg-[#F1F5F9] ${isMobile ? 'h-[210px]' : 'h-[310px]'}`}>
                <img src={activePhoto.url} alt={activePhoto.label} className="w-full h-full object-cover" />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-white/95 text-[#36499B] text-[10px] font-semibold border border-[#E6E8EC]">
                  {activePhoto.label}
                </span>
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLiked((v) => !v)}
                    className={`w-7 h-7 rounded-md border flex items-center justify-center cursor-pointer ${
                      liked
                        ? 'bg-[#36499B] text-white border-[#36499B]'
                        : 'bg-white/95 text-[#5B6370] border-[#E6E8EC]'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    className="w-7 h-7 rounded-md border border-[#E6E8EC] bg-white/95 text-[#5B6370] flex items-center justify-center cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {GALLERY.map((g) => {
                  const active = g.id === activePhotoId
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setActivePhotoId(g.id)}
                      className={`p-1.5 rounded-md border flex items-center gap-1.5 min-w-0 cursor-pointer transition-colors ${
                        active
                          ? 'border-[#36499B] bg-[#EEF2FF]/60'
                          : 'border-[#E6E8EC] bg-white hover:bg-[#F8FAFF]'
                      }`}
                    >
                      <img src={g.url} alt={g.label} className="w-7 h-7 rounded object-cover shrink-0" />
                      <span className="text-[11px] font-medium text-[#232323] truncate">{g.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Info & Purchase Column */}
            <div className={`${isMobile ? '' : 'col-span-6'} flex flex-col gap-3 min-w-0`}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-[#EEF2FF] text-[#36499B] text-[10px] font-semibold">
                  Desk & Gear · LUM-ACC-03
                </span>
                <span className="px-2 py-0.5 rounded bg-[#FFF7ED] text-[#C2410C] text-[10px] font-semibold">
                  15 in stock
                </span>
              </div>

              <div>
                <h1 className={`${isMobile ? 'text-[18px]' : 'text-[20px]'} font-semibold text-[#232323] leading-snug`}>
                  Vacuum Titanium Tumbler 480ml
                </h1>
                <div className="flex items-center gap-1.5 mt-1 text-[11px] text-[#7D848F]">
                  <Star className="w-3.5 h-3.5 fill-[#232323] text-[#232323]" />
                  <span className="font-semibold text-[#232323]">4.9</span>
                  <span>(19 verified reviews)</span>
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-2 py-2 border-y border-[#E6E8EC]">
                <div className="flex items-baseline gap-2">
                  <span className="text-[20px] font-bold text-[#232323]">¥4,900</span>
                  <span className="text-[12px] text-[#9CA3AF] line-through">¥5,600</span>
                </div>
                <span className="text-[11px] font-medium text-[#059669]">Member saves ¥700</span>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#5B6370]">Select Variant</div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {VARIANTS.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setVariant(v)}
                      className={`h-8 px-3 rounded-md border text-[12px] font-medium cursor-pointer transition-colors ${
                        variant === v
                          ? 'border-[#36499B] bg-[#EEF2FF] text-[#36499B]'
                          : 'border-[#E6E8EC] bg-white text-[#232323] hover:bg-[#F8FAFF]'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-[#5B6370]">Quantity</span>
                <div className="flex items-center border border-[#E6E8EC] rounded-md bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 flex items-center justify-center text-[#5B6370] hover:text-[#232323] cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-[12px] font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(15, q + 1))}
                    className="w-8 h-8 flex items-center justify-center text-[#5B6370] hover:text-[#232323] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCartCount((c) => c + qty)}
                  className="w-full h-9 rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white text-[12px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Add to Cart · ¥{total.toLocaleString()}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBuyModalOpen(true)}
                  className="w-full h-9 rounded-md border border-[#36499B] bg-white hover:bg-[#F8FAFF] text-[#36499B] text-[12px] font-medium cursor-pointer"
                >
                  Buy Now
                </button>
              </div>

              <div className="space-y-1 pt-1 text-[11px] text-[#7D848F]">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 shrink-0" />
                  <span>Complimentary Japan domestic shipping over ¥5,000</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Authentic studio craftsmanship · 14-day easy returns</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Overview / Specs / Shipping Card */}
        <section className={`bg-white border border-[#E6E8EC] rounded-lg ${isMobile ? 'px-2.5 py-2.5' : 'p-4'} space-y-2.5`}>
          <div className="flex items-center gap-5 border-b border-[#E6E8EC]">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'specs', label: 'Specifications' },
              { id: 'shipping', label: 'Shipping' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setInfoTab(t.id as typeof infoTab)}
                className={`pb-2 text-[12px] font-medium border-b-2 -mb-px cursor-pointer ${
                  infoTab === t.id
                    ? 'border-[#36499B] text-[#36499B]'
                    : 'border-transparent text-[#7D848F] hover:text-[#232323]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <p className="text-[12px] text-[#4B5563] leading-relaxed">
            {infoTab === 'overview' &&
              'Double-walled vacuum insulation keeps specialty brew hot for 8 hours without metallic aftertaste. Fits standard desk & car cup holders.'}
            {infoTab === 'specs' &&
              'Capacity: 480ml · Material: Grade-1 Japanese Titanium (Tsubame-Sanjo) · Weight: 195g · Lid: BPA-free leak-resistant silicone seal.'}
            {infoTab === 'shipping' &&
              'Ships from Tokyo fulfillment center within 1–2 business days. Free domestic shipping on orders ¥5,000+.'}
          </p>
        </section>

        {/* More from Lumaris Store */}
        <section className={`bg-white border border-[#E6E8EC] rounded-lg ${isMobile ? 'px-2.5 py-2.5' : 'p-4'} space-y-2.5`}>
          <div className="flex items-center justify-between">
            <h2 className="text-[12px] font-semibold text-[#232323]">More from Lumaris Store</h2>
            <span className="text-[11px] font-medium text-[#36499B]">View All</span>
          </div>
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-3 gap-2.5'}`}>
            {RELATED.map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-2.5 p-2 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] min-w-0"
              >
                <img src={r.img} alt={r.name} className="w-10 h-10 rounded object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-[#232323] truncate">{r.name}</div>
                  <div className="text-[11px] font-semibold text-[#36499B]">
                    ¥{r.price.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {buyModalOpen && (
        <LabModal onClose={() => setBuyModalOpen(false)}>
          <div className="bg-white border border-[#E6E8EC] rounded-lg p-4 w-full max-w-[380px] space-y-3 shadow-lg">
            <div className="flex items-center gap-2 text-[#059669] text-[13px] font-semibold">
              <Check className="w-4 h-4" />
              <span>Order Ready for Checkout</span>
            </div>
            <p className="text-[12px] text-[#5B6370]">
              {qty} × Vacuum Titanium Tumbler 480ml ({variant}) — Total ¥{total.toLocaleString()}
            </p>
            <button
              type="button"
              onClick={() => setBuyModalOpen(false)}
              className="w-full h-8 rounded-md bg-[#36499B] text-white text-[12px] font-medium cursor-pointer"
            >
              Done
            </button>
          </div>
        </LabModal>
      )}
    </div>
  )
}
