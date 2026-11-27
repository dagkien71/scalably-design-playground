import { useEffect, useState } from 'react'

export type StoreFrameId =
  | 'flow-store-login'
  | 'flow-store-catalog'
  | 'flow-store-detail'

export type StoreCategory = 'all' | 'apparel' | 'coffee' | 'accessories'

export interface StoreProduct {
  id: string
  sku: string
  category: Exclude<StoreCategory, 'all'>
  categoryEn: string
  categoryJa: string
  nameEn: string
  nameJa: string
  summaryEn: string
  summaryJa: string
  descriptionEn: string
  descriptionJa: string
  price: number
  memberPrice: number
  rating: number
  reviews: number
  stock: number
  badgeEn: string
  badgeJa: string
  variants: string[]
  specsEn: Array<{ label: string; value: string }>
  specsJa: Array<{ label: string; value: string }>
  accentTone: string
  imageUrl: string
  galleryAngles: Array<{ id: string; labelEn: string; labelJa: string; imageUrl: string }>
}

export interface CartItem {
  productId: string
  variant: string
  qty: number
}

export interface StoreJourneyState {
  isLoggedIn: boolean
  userName: string
  userEmail: string
  authProvider: 'email' | 'line' | 'google' | 'discord'
  selectedProductId: string
  searchQuery: string
  category: StoreCategory
  sortBy: 'popular' | 'price-asc' | 'price-desc'
  likedIds: string[]
  cart: CartItem[]
}

const STORAGE_KEY = 'scalably-store-journey-v1'
const SYNC_EVENT = 'scalably-store-journey-sync'

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-hoodie',
    sku: 'LUM-APP-01',
    category: 'apparel',
    categoryEn: 'Apparel',
    categoryJa: 'アパレル',
    nameEn: 'Lumaris Heavyweight Tech Hoodie',
    nameJa: 'Lumaris ヘビーウェイト テックフーディ',
    summaryEn: '420 GSM Japanese loopwheel cotton with embroidered crest.',
    summaryJa: '420GSM 国産吊り編みコットン採用・胸元刺繍ロゴ入りフーディ。',
    descriptionEn:
      'Tailored in Wakayama from heavyweight organic loopwheel fleece. Pre-shrunk boxy silhouette with hidden zip pocket for hardware pass.',
    descriptionJa:
      '和歌山県産の肉厚オーガニック吊り編み裏毛を使用。事前防縮加工済みのリラックスシルエットに、パス収納用シークレットポケットを備えています。',
    price: 12800,
    memberPrice: 10800,
    rating: 4.9,
    reviews: 42,
    stock: 28,
    badgeEn: 'Member Choice',
    badgeJa: '会員人気No.1',
    variants: ['S', 'M', 'L', 'XL'],
    specsEn: [
      { label: 'Fabric', value: '100% Organic Cotton (420 GSM)' },
      { label: 'Origin', value: 'Wakayama, Japan' },
      { label: 'Fit', value: 'Relaxed Studio Cut' },
      { label: 'Care', value: 'Cold wash, flat dry' }
    ],
    specsJa: [
      { label: '素材', value: 'オーガニックコットン 100% (420 GSM)' },
      { label: '生産地', value: '日本・和歌山' },
      { label: 'シルエット', value: 'リラックスフィット' },
      { label: 'お手入れ', value: 'ネット使用・冷水洗い' }
    ],
    accentTone: '#36499B',
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=900&auto=format&fit=crop',
    galleryAngles: [
      {
        id: 'front',
        labelEn: 'Front View',
        labelJa: 'フロント',
        imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'detail',
        labelEn: 'Fabric Texture',
        labelJa: '生地詳細',
        imageUrl: 'https://images.unsplash.com/photo-1578632292335-df3abbb0d586?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'studio',
        labelEn: 'Studio Look',
        labelJa: '着用イメージ',
        imageUrl: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=900&auto=format&fit=crop'
      }
    ]
  },
  {
    id: 'prod-roast',
    sku: 'LUM-COF-02',
    category: 'coffee',
    categoryEn: 'Specialty Coffee',
    categoryJa: 'スペシャルティコーヒー',
    nameEn: 'Pure Nature Ethiopia Single Origin',
    nameJa: 'Pure Nature エチオピア シングルオリジン豆',
    summaryEn: 'Light roast floral jasmine & white peach tasting notes.',
    summaryJa: 'ジャスミンと白桃の香りが広がる浅煎りスペシャリティ豆。',
    descriptionEn:
      'Small-batch washed heirloom beans roasted weekly in Shibuya. Nitrogen-flushed valve pouch preserves peak aromatics for 60 days.',
    descriptionJa:
      '渋谷の専用焙煎所で毎週少量ずつロースト。窒素充填バルブパックにより、挽きたての華やかなアロマを60日間キープします。',
    price: 3400,
    memberPrice: 2900,
    rating: 4.8,
    reviews: 31,
    stock: 64,
    badgeEn: 'Fresh Batch',
    badgeJa: '今週焙煎',
    variants: ['200g Whole Bean', '200g Drip Grind', '500g Whole Bean'],
    specsEn: [
      { label: 'Roast Level', value: 'Light-Medium (Agtron 68)' },
      { label: 'Origin', value: 'Yirgacheffe, Ethiopia (1,950m)' },
      { label: 'Process', value: 'Washed Sun-Dried' },
      { label: 'Tasting Notes', value: 'Jasmine, White Peach, Earl Grey' }
    ],
    specsJa: [
      { label: '焙煎度', value: '浅煎り〜中浅煎り' },
      { label: '産地', value: 'エチオピア イルガチェフェ (標高1,950m)' },
      { label: '精製法', value: 'ウォッシュド天日乾燥' },
      { label: '風味', value: 'ジャスミン、白桃、紅茶感' }
    ],
    accentTone: '#22BC4D',
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=900&auto=format&fit=crop',
    galleryAngles: [
      {
        id: 'pouch',
        labelEn: 'Roast Pouch',
        labelJa: 'パッケージ',
        imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'brew',
        labelEn: 'Pour Over',
        labelJa: '抽出例',
        imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'beans',
        labelEn: 'Roasted Beans',
        labelJa: '焙煎豆',
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=900&auto=format&fit=crop'
      }
    ]
  },
  {
    id: 'prod-tumbler',
    sku: 'LUM-ACC-03',
    category: 'accessories',
    categoryEn: 'Desk & Gear',
    categoryJa: 'ギア・雑貨',
    nameEn: 'Vacuum Titanium Tumbler 480ml',
    nameJa: '真空断熱チタニウムタンブラー 480ml',
    summaryEn: 'Featherlight brushed titanium with laser-etched emblem.',
    summaryJa: '軽量ブラッシュドチタン製・レーザー刻印入りタンブラー。',
    descriptionEn:
      'Double-walled vacuum insulation keeps specialty brew hot for 8 hours without metallic aftertaste. Fits standard desk & car cup holders.',
    descriptionJa:
      '二重真空断熱構造により、飲み物本来の味を損なわず最大8時間保温。デスクや車のカップホルダーにすっきり収まる設計です。',
    price: 5600,
    memberPrice: 4900,
    rating: 4.9,
    reviews: 19,
    stock: 15,
    badgeEn: 'Low Stock',
    badgeJa: '残りわずか',
    variants: ['Matte Slate', 'Brushed Silver', 'Deep Navy'],
    specsEn: [
      { label: 'Capacity', value: '480 ml (16 oz)' },
      { label: 'Material', value: 'Japanese Grade-1 Titanium' },
      { label: 'Weight', value: '185g ultra-light' },
      { label: 'Lid', value: 'BPA-Free Silicone Seal' }
    ],
    specsJa: [
      { label: '容量', value: '480 ml' },
      { label: '材質', value: '国産純チタン (Grade-1)' },
      { label: '重量', value: '185g 超軽量仕様' },
      { label: '蓋', value: 'BPAフリー・シリコン密閉構造' }
    ],
    accentTone: '#2772F0',
    imageUrl: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?q=80&w=900&auto=format&fit=crop',
    galleryAngles: [
      {
        id: 'main',
        labelEn: 'Profile',
        labelJa: '本体',
        imageUrl: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'desk',
        labelEn: 'Desk Setup',
        labelJa: 'デスク配置',
        imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'cap',
        labelEn: 'Lid Seal',
        labelJa: '蓋部分',
        imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=900&auto=format&fit=crop'
      }
    ]
  },
  {
    id: 'prod-dripper',
    sku: 'LUM-COF-04',
    category: 'coffee',
    categoryEn: 'Specialty Coffee',
    categoryJa: 'スペシャルティコーヒー',
    nameEn: 'Mino Ware Ceramic Dripper V02',
    nameJa: '美濃焼 セラミックドリッパー V02',
    summaryEn: 'Hand-glazed Japanese stoneware engineered for uniform flow.',
    summaryJa: '均一な湯抜けを実現する美濃焼職人の手作り陶器ドリッパー。',
    descriptionEn:
      'Crafted in Gifu Prefecture with internal spiral ribs that regulate air release and extraction speed for balanced clarity.',
    descriptionJa:
      '岐阜県美濃地方の窯元で一つずつ焼き上げた磁器製ドリッパー。内部の螺旋状リブが空気抜けを整え、澄んだ味わいを引き出します。',
    price: 6200,
    memberPrice: 5500,
    rating: 4.7,
    reviews: 14,
    stock: 22,
    badgeEn: 'Artisan Made',
    badgeJa: '職人手作り',
    variants: ['Chalk White', 'Charcoal Slate'],
    specsEn: [
      { label: 'Servings', value: '1 – 4 Cups (V02 Filter)' },
      { label: 'Material', value: 'Mino Porcelain Glaze' },
      { label: 'Origin', value: 'Gifu, Japan' },
      { label: 'Dishwasher', value: 'Safe (Top rack)' }
    ],
    specsJa: [
      { label: '抽出量', value: '1〜4杯用 (V02フィルター)' },
      { label: '素材', value: '美濃焼磁器' },
      { label: '産地', value: '日本・岐阜県' },
      { label: '食洗機', value: '対応' }
    ],
    accentTone: '#36499B',
    imageUrl: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=900&auto=format&fit=crop',
    galleryAngles: [
      {
        id: 'ceramic',
        labelEn: 'Craft View',
        labelJa: '外観',
        imageUrl: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'pour',
        labelEn: 'Brewing',
        labelJa: '抽出シーン',
        imageUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'set',
        labelEn: 'Table Set',
        labelJa: 'セット例',
        imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=900&auto=format&fit=crop'
      }
    ]
  },
  {
    id: 'prod-cap',
    sku: 'LUM-APP-05',
    category: 'apparel',
    categoryEn: 'Apparel',
    categoryJa: 'アパレル',
    nameEn: 'Lumaris 6-Panel Twill Cap',
    nameJa: 'Lumaris 6パネル ツイルキャップ',
    summaryEn: 'Minimal washed cotton twill with tonal emblem stitching.',
    summaryJa: 'ウォッシュドコットンツイル・同色ステッチ入りキャップ。',
    descriptionEn:
      'Low-profile 6-panel cap crafted from brushed cotton twill with solid brass rear clasp and moisture-wicking sweatband.',
    descriptionJa:
      '柔らかな風合いのブラッシュドコットンツイルを採用。真鍮製アジャスターと吸汗スウェットバンドを備えた上品なデザインです。',
    price: 4400,
    memberPrice: 3800,
    rating: 4.8,
    reviews: 24,
    stock: 41,
    badgeEn: 'New Arrival',
    badgeJa: '新作',
    variants: ['Deep Navy (Free)', 'Sand Stone (Free)'],
    specsEn: [
      { label: 'Material', value: '100% Brushed Cotton Twill' },
      { label: 'Sizing', value: '55cm – 61cm Adjustable' },
      { label: 'Hardware', value: 'Brushed Brass Buckle' },
      { label: 'Weight', value: '95g' }
    ],
    specsJa: [
      { label: '素材', value: 'コットンツイル 100%' },
      { label: 'サイズ', value: 'フリー (55〜61cm調整可)' },
      { label: '金具', value: 'ブラッシュド真鍮バックル' },
      { label: '重量', value: '95g' }
    ],
    accentTone: '#36499B',
    imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=900&auto=format&fit=crop',
    galleryAngles: [
      {
        id: 'cap-front',
        labelEn: 'Front',
        labelJa: '正面',
        imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'cap-side',
        labelEn: 'Side Fit',
        labelJa: 'サイド',
        imageUrl: 'https://images.unsplash.com/photo-1521369909029-2afed882baee?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'cap-detail',
        labelEn: 'Stitching',
        labelJa: 'ディテール',
        imageUrl: 'https://images.unsplash.com/photo-1534215754734-18e55d13e346?q=80&w=900&auto=format&fit=crop'
      }
    ]
  },
  {
    id: 'prod-tote',
    sku: 'LUM-ACC-06',
    category: 'accessories',
    categoryEn: 'Desk & Gear',
    categoryJa: 'ギア・雑貨',
    nameEn: 'Kurashiki Canvas Utility Tote',
    nameJa: '倉敷帆布 ユーティリティトートバッグ',
    summaryEn: 'Heavy 10-gauge Kurashiki canvas with 16-inch laptop sleeve.',
    summaryJa: '倉敷10号帆布使用・16インチPC収納ポケット付きトート。',
    descriptionEn:
      'Constructed with dense Kurashiki #10 canvas, water-repellent paraffin finish, and reinforced base seams for daily commute.',
    descriptionJa:
      '岡山県倉敷産の10号高密度帆布にパラフィン撥水加工を施したデイリートート。16インチPC用パッド入りポケットを備えています。',
    price: 8900,
    memberPrice: 7600,
    rating: 4.9,
    reviews: 37,
    stock: 19,
    badgeEn: 'Member Exclusive',
    badgeJa: '会員限定',
    variants: ['Natural Ecru', 'Midnight Navy'],
    specsEn: [
      { label: 'Canvas', value: 'Kurashiki #10 Paraffin Cotton' },
      { label: 'Dimensions', value: '42cm × 34cm × 13cm' },
      { label: 'Laptop Sleeve', value: 'Fits up to 16-inch MacBook Pro' },
      { label: 'Origin', value: 'Okayama, Japan' }
    ],
    specsJa: [
      { label: '素材', value: '倉敷10号帆布 (撥水加工)' },
      { label: 'サイズ', value: '幅42 × 高さ34 × マチ13 cm' },
      { label: 'PC収納', value: '最大16インチ対応' },
      { label: '産地', value: '日本・岡山県倉敷' }
    ],
    accentTone: '#2772F0',
    imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=900&auto=format&fit=crop',
    galleryAngles: [
      {
        id: 'tote-front',
        labelEn: 'Full Bag',
        labelJa: '全体',
        imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'tote-carry',
        labelEn: 'Daily Carry',
        labelJa: '携帯例',
        imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=900&auto=format&fit=crop'
      },
      {
        id: 'tote-pocket',
        labelEn: 'Canvas Texture',
        labelJa: '生地感',
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=900&auto=format&fit=crop'
      }
    ]
  }
]

const DEFAULT_STATE: StoreJourneyState = {
  isLoggedIn: false,
  userName: 'Kenji Sato',
  userEmail: 'kenji.sato@scalably.com',
  authProvider: 'email',
  selectedProductId: STORE_PRODUCTS[0].id,
  searchQuery: '',
  category: 'all',
  sortBy: 'popular',
  likedIds: ['prod-hoodie'],
  cart: [{ productId: 'prod-roast', variant: '200g Whole Bean', qty: 1 }]
}

export function loadStoreJourneyState(): StoreJourneyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<StoreJourneyState>
    return {
      ...DEFAULT_STATE,
      ...parsed,
      likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : DEFAULT_STATE.likedIds,
      cart: Array.isArray(parsed.cart) ? parsed.cart : DEFAULT_STATE.cart
    }
  } catch {
    return DEFAULT_STATE
  }
}

export function saveStoreJourneyState(
  updater: (prev: StoreJourneyState) => StoreJourneyState
) {
  const prev = loadStoreJourneyState()
  const next = updater(prev)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }))
}

export function useStoreJourneyState() {
  const [state, setState] = useState<StoreJourneyState>(() => loadStoreJourneyState())

  useEffect(() => {
    const onSync = (e: Event) => {
      const next = (e as CustomEvent<StoreJourneyState>).detail
      if (next) setState(next)
      else setState(loadStoreJourneyState())
    }
    window.addEventListener(SYNC_EVENT, onSync)
    return () => window.removeEventListener(SYNC_EVENT, onSync)
  }, [])

  const selectedProduct =
    STORE_PRODUCTS.find((p) => p.id === state.selectedProductId) || STORE_PRODUCTS[0]

  const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0)

  const cartTotal = state.cart.reduce((sum, item) => {
    const prod = STORE_PRODUCTS.find((p) => p.id === item.productId)
    return sum + (prod ? prod.memberPrice * item.qty : 0)
  }, 0)

  return {
    state,
    selectedProduct,
    cartCount,
    cartTotal,
    update: saveStoreJourneyState
  }
}
