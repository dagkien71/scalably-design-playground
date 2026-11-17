import React, { useDeferredValue, useMemo, useState } from 'react'
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  LoadingSpinner,
  ScalablyUIProvider,
  TabItem
} from '@scalably/ui'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { LabModal } from '../labPortal'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SURFACE = '#FFFFFF'
const INK = '#18181B'
const SUCCESS = '#059669'

type CardStatus = 'available' | 'limited' | 'soldout'
type FilterTab = 'all' | 'available' | 'limited'

type MemberCard = {
  id: string
  name: string
  tier: string
  price: string
  status: CardStatus
  holders: { initials: string; name: string }[]
  remaining: number
  tone: string
  blurb: string
}

const CARDS: MemberCard[] = [
  {
    id: 'c1',
    name: 'Lumaris Founders',
    tier: 'Season Pass',
    price: '¥4,800',
    status: 'available',
    remaining: 42,
    tone: 'linear-gradient(145deg, #36499B 0%, #5983D8 50%, #E1EAF8 100%)',
    blurb: 'Core community access · events + drops',
    holders: [
      { initials: 'AK', name: 'Aya K.' },
      { initials: 'JL', name: 'Jordan' },
      { initials: 'MR', name: 'Mina' },
      { initials: 'TH', name: 'Tom' }
    ]
  },
  {
    id: 'c2',
    name: 'Night Orbit',
    tier: 'Limited',
    price: '¥9,200',
    status: 'limited',
    remaining: 8,
    tone: 'linear-gradient(160deg, #18181B 0%, #36499B 55%, #2772F0 100%)',
    blurb: 'After-dark sessions · guestlist priority',
    holders: [
      { initials: 'NK', name: 'Nora' },
      { initials: 'EV', name: 'Evan' },
      { initials: 'YT', name: 'Yuri' }
    ]
  },
  {
    id: 'c3',
    name: 'Studio Ally',
    tier: 'Standard',
    price: '¥2,400',
    status: 'available',
    remaining: 120,
    tone: 'linear-gradient(135deg, #F2F6FC 0%, #A8C4F0 45%, #36499B 100%)',
    blurb: 'Creator tools + member chat',
    holders: [
      { initials: 'SC', name: 'Scalably' },
      { initials: 'PL', name: 'Paul' }
    ]
  },
  {
    id: 'c4',
    name: 'Ascension Gold',
    tier: 'Limited',
    price: '¥12,000',
    status: 'limited',
    remaining: 3,
    tone: 'linear-gradient(150deg, #059669 0%, #36499B 55%, #18181B 100%)',
    blurb: 'Campaign drop · transferable once',
    holders: [
      { initials: 'QA', name: 'QA' },
      { initials: 'HK', name: 'Hana' },
      { initials: 'RJ', name: 'Ryo' },
      { initials: 'MN', name: 'Mei' },
      { initials: 'KZ', name: 'Ken' }
    ]
  },
  {
    id: 'c5',
    name: 'Guest Pass · 30d',
    tier: 'Trial',
    price: '¥980',
    status: 'soldout',
    remaining: 0,
    tone: 'linear-gradient(140deg, #E8EEF8 0%, #C9DAF4 60%, #8AA8DE 100%)',
    blurb: 'Try the community for one month',
    holders: [{ initials: 'GT', name: 'Guest' }]
  },
  {
    id: 'c6',
    name: 'Partner Seat',
    tier: 'Standard',
    price: '¥6,500',
    status: 'available',
    remaining: 27,
    tone: 'linear-gradient(155deg, #2772F0 0%, #36499B 48%, #F4F6FB 100%)',
    blurb: 'Brand collab lane · shared inbox',
    holders: [
      { initials: 'BR', name: 'Brand' },
      { initials: 'LM', name: 'Luma' },
      { initials: 'SK', name: 'Saki' }
    ]
  }
]

const PAGE_SIZE = 4
const TAB_ORDER: FilterTab[] = ['all', 'available', 'limited']

/**
 * Member Card list — Lab redesign for Lumaris (Brief · community-147 / membercard).
 * @scalably/ui: Button, TabItem, Card, AvatarGroup, LoadingSpinner · interactive.
 */
export default function MemberCardListV2Frame() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [tab, setTab] = useState<FilterTab>('all')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<MemberCard | null>(null)
  const [buying, setBuying] = useState(false)
  const [boughtId, setBoughtId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    return CARDS.filter((c) => {
      if (tab === 'available' && c.status !== 'available') return false
      if (tab === 'limited' && c.status !== 'limited') return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.tier.toLowerCase().includes(q) ||
        c.blurb.toLowerCase().includes(q)
      )
    })
  }, [deferredQuery, tab])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const bumpLoading = () => {
    setLoading(true)
    window.setTimeout(() => setLoading(false), 380)
  }

  const onTabIndex = (index: number) => {
    const next = TAB_ORDER[index] || 'all'
    setTab(next)
    setPage(1)
    bumpLoading()
  }

  const onSearch = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const onGet = (card: MemberCard) => {
    if (card.status === 'soldout' || buying) return
    setBuying(true)
    window.setTimeout(() => {
      setBuying(false)
      setBoughtId(card.id)
      setSelected(null)
    }, 650)
  }

  const statusLabel = (s: CardStatus) =>
    s === 'available' ? 'Available' : s === 'limited' ? 'Limited' : 'Sold out'

  const statusColor = (s: CardStatus) =>
    s === 'available' ? SUCCESS : s === 'limited' ? INFO : 'rgba(24,24,27,0.45)'

  const listBody = (
    <>
      {loading ? (
        <div className="flex justify-center py-20 mcl-fade">
          <LoadingSpinner size={32} message="Loading member cards…" initialDelay={0} />
        </div>
      ) : pageItems.length === 0 ? (
        <div
          className="rounded-lg border px-6 py-16 text-center mcl-fade"
          style={{ background: SURFACE, borderColor: 'rgba(24,24,27,0.08)' }}
        >
          <p className="text-[15px] font-medium">No cards match</p>
          <p className="mt-1 text-[13px]" style={{ color: 'rgba(24,24,27,0.5)' }}>
            Try another filter or clear search.
          </p>
          <Button className="mt-4" variant="outline" size="sm" onClick={() => onSearch('')}>
            Clear search
          </Button>
        </div>
      ) : (
        <div className="mcl-grid flex flex-col gap-4">
          {pageItems.map((card, i) => {
            const owned = boughtId === card.id
            return (
              <Card
                key={card.id}
                className="mcl-card mcl-rise overflow-hidden border-0 shadow-sm"
                style={{
                  animationDelay: `${80 + i * 50}ms`,
                  background: SURFACE,
                  boxShadow: '0 1px 2px rgba(24,24,27,0.06), 0 8px 20px rgba(54,73,155,0.06)'
                }}
              >
                <div className="flex flex-col sm:flex-row">
                  <div
                    className="mcl-art relative h-36 sm:h-auto sm:w-[148px] shrink-0"
                    style={{ background: card.tone }}
                  >
                    <div
                      className="absolute inset-0 opacity-30"
                      style={{
                        background:
                          'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.55), transparent 50%)'
                      }}
                    />
                    <span
                      className="absolute top-3 left-3 text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded"
                      style={{ background: 'rgba(255,255,255,0.9)', color: PRIMARY }}
                    >
                      {card.tier}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="text-[16px] font-semibold tracking-tight">
                            {card.name}
                          </CardTitle>
                          <CardDescription className="mt-1 text-[12.5px]">
                            {card.blurb}
                          </CardDescription>
                        </div>
                        <span
                          className="text-[11px] font-semibold shrink-0"
                          style={{ color: statusColor(card.status) }}
                        >
                          {owned ? 'Owned' : statusLabel(card.status)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 pb-2">
                      <div className="flex items-center justify-between gap-3">
                        <AvatarGroup max={3} size="sm">
                          {card.holders.map((h) => (
                            <Avatar key={h.initials}>
                              <AvatarFallback>{h.initials}</AvatarFallback>
                            </Avatar>
                          ))}
                        </AvatarGroup>
                        <div className="text-right">
                          <p className="text-[15px] font-semibold" style={{ color: PRIMARY }}>
                            {card.price}
                          </p>
                          <p className="text-[11px]" style={{ color: 'rgba(24,24,27,0.45)' }}>
                            {card.remaining > 0 ? `${card.remaining} left` : 'Out of stock'}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="gap-2 pt-0">
                      <Button variant="outline" size="sm" onClick={() => setSelected(card)}>
                        Details
                      </Button>
                      <Button
                        size="sm"
                        disabled={card.status === 'soldout' || owned || buying}
                        loading={buying && selected?.id === card.id}
                        onClick={() => onGet(card)}
                        style={
                          card.status === 'soldout' || owned
                            ? undefined
                            : { background: PRIMARY, borderColor: PRIMARY }
                        }
                      >
                        {owned ? 'In wallet' : card.status === 'soldout' ? 'Sold out' : 'Get card'}
                      </Button>
                    </CardFooter>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {!loading && filtered.length > PAGE_SIZE ? (
        <div className="mt-6 flex items-center justify-between gap-3 mcl-fade">
          <Button
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <p className="text-[12px]" style={{ color: 'rgba(24,24,27,0.5)' }}>
            Page {safePage} / {totalPages}
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      ) : null}
    </>
  )

  return (
    <ScalablyUIProvider>
      <div
        className="mcl-brief min-h-full"
        style={{
          background:
            'radial-gradient(70% 45% at 100% 0%, rgba(39,114,240,0.12) 0%, transparent 55%), radial-gradient(55% 40% at 0% 10%, rgba(5,150,105,0.08) 0%, transparent 50%), #F3F5FA',
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          color: INK
        }}
      >
        <style>{`
          .mcl-brief .mcl-rise { animation: mclRise 480ms cubic-bezier(0.22,1,0.36,1) both; }
          .mcl-brief .mcl-fade { animation: mclFade 360ms ease-out both; }
          .mcl-brief .mcl-card {
            transition: transform 180ms ease, box-shadow 180ms ease;
          }
          .mcl-brief .mcl-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 28px rgba(54,73,155,0.12);
          }
          .mcl-brief .mcl-art {
            transition: transform 420ms cubic-bezier(0.22,1,0.36,1);
          }
          .mcl-brief .mcl-card:hover .mcl-art { transform: scale(1.03); }
          @keyframes mclRise {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes mclFade { from { opacity: 0 } to { opacity: 1 } }
          @media (min-width: 720px) {
            .mcl-brief .mcl-grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 20px;
            }
          }
        `}</style>

        <header
          className="sticky top-0 z-10 border-b px-5 md:px-8 py-4"
          style={{
            background: 'rgba(255,255,255,0.92)',
            borderColor: 'rgba(24,24,27,0.08)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <div className="flex flex-wrap items-end justify-between gap-3 mcl-fade">
            <div>
              <p
                className="text-[11px] font-semibold tracking-[0.14em] uppercase mb-1"
                style={{ color: PRIMARY }}
              >
                Lumaris
              </p>
              <h1 className="text-[22px] md:text-[26px] font-semibold tracking-tight leading-none">
                Member Cards
              </h1>
              <p className="mt-1.5 text-[13px]" style={{ color: 'rgba(24,24,27,0.55)' }}>
                Choose a pass for community access — search, filter, get.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                bumpLoading()
              }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5" />
              Refresh
            </Button>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <label
              className="flex-1 flex items-center gap-2 h-10 px-3 rounded-md border"
              style={{ background: SURFACE, borderColor: 'rgba(24,24,27,0.12)' }}
            >
              <Search className="w-4 h-4 shrink-0" style={{ color: 'rgba(24,24,27,0.4)' }} />
              <input
                value={query}
                onChange={(e) => onSearch(e.target.value)}
                placeholder="Search cards, tier, perk…"
                className="flex-1 bg-transparent outline-none text-[13px] min-w-0"
                style={{ color: INK }}
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearch('')}
                  className="p-0.5"
                  style={{ color: 'rgba(24,24,27,0.4)' }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </label>
            <p className="text-[12px] sm:text-right shrink-0" style={{ color: 'rgba(24,24,27,0.45)' }}>
              {filtered.length} card{filtered.length === 1 ? '' : 's'}
            </p>
          </div>
        </header>

        <div className="px-5 md:px-8 pt-5 pb-10 max-w-[960px] mcl-rise" style={{ animationDelay: '40ms' }}>
          <TabItem
            oneView
            onChange={onTabIndex}
            items={[
              { title: 'All', content: <div className="pt-4">{listBody}</div> },
              { title: 'Available', content: <div className="pt-4">{listBody}</div> },
              { title: 'Limited', content: <div className="pt-4">{listBody}</div> }
            ]}
          />
        </div>

        <LabModal
          open={!!selected}
          onClose={() => setSelected(null)}
          title={selected?.name || 'Member card'}
          description={selected?.tier}
          footer={
            <>
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button
                disabled={!selected || selected.status === 'soldout' || boughtId === selected.id}
                loading={buying}
                onClick={() => selected && onGet(selected)}
                style={
                  !selected || selected.status === 'soldout' || boughtId === selected.id
                    ? undefined
                    : { background: PRIMARY, borderColor: PRIMARY }
                }
              >
                {selected && boughtId === selected.id
                  ? 'Owned'
                  : selected?.status === 'soldout'
                    ? 'Sold out'
                    : 'Get card'}
              </Button>
            </>
          }
        >
          {selected ? (
            <div className="space-y-4">
              <div className="h-28 rounded-lg" style={{ background: selected.tone }} />
              <p className="text-[13px]" style={{ color: 'rgba(24,24,27,0.65)' }}>
                {selected.blurb}
              </p>
              <div className="flex items-center justify-between">
                <AvatarGroup max={4} size="sm">
                  {selected.holders.map((h) => (
                    <Avatar key={h.initials}>
                      <AvatarFallback>{h.initials}</AvatarFallback>
                    </Avatar>
                  ))}
                </AvatarGroup>
                <p className="text-[18px] font-semibold" style={{ color: PRIMARY }}>
                  {selected.price}
                </p>
              </div>
            </div>
          ) : null}
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
