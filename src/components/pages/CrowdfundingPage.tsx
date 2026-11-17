import React, { useState } from 'react'
import { Flame, ShieldCheck, Share2, CheckCircle2 } from 'lucide-react'

export const CrowdfundingPage: React.FC = () => {
  const [pledged, setPledged] = useState(false)
  const [selectedTier, setSelectedTier] = useState<number | null>(null)

  const tiers = [
    {
      id: 1,
      title: 'Coffee Lover Supporter Pass',
      price: '¥1,000',
      numericPrice: 1000,
      image: 'https://s3.ap-northeast-1.amazonaws.com/membership.scalably.com/membership/image/1722934062110-badius3-XL-dba66116095d32e9c4edf145b31dd8a3.jpg',
      backers: 342,
      perks: ['Discord exclusive role', 'Name in credits', 'Digital commemorative badge'],
      badge: 'Popular',
      owned: 1
    },
    {
      id: 2,
      title: 'Lumaris Arena Founder Ticket',
      price: '¥12,000',
      numericPrice: 12000,
      image: 'https://s3.ap-northeast-1.amazonaws.com/membership.scalably.com/membership/image/1722934062110-badius3-XL-dba66116095d32e9c4edf145b31dd8a3.jpg',
      backers: 184,
      perks: ['VIP seat at Tokyo Finals', 'Physical hoodie + merchandise', 'Direct voting power on match rules', 'All Supporter perks'],
      badge: 'Featured',
      owned: 0
    },
    {
      id: 3,
      title: 'Legendary Patron Pass (DAO)',
      price: '¥50,000',
      numericPrice: 50000,
      image: 'https://s3.ap-northeast-1.amazonaws.com/membership.scalably.com/membership/image/1722934062110-badius3-XL-dba66116095d32e9c4edf145b31dd8a3.jpg',
      backers: 28,
      perks: ['Backstage meet & greet with finalists', 'Signed limited jersey', '1-on-1 strategy call with organizer', 'Permanent golden hall of fame spot'],
      badge: 'Limited',
      owned: 0
    }
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header Breadcrumb & Status */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-[14px] text-neutral">
          <span>Communities</span>
          <span>/</span>
          <span className="text-gray-900 font-medium">Lumaris Arena</span>
          <span>/</span>
          <span className="text-[#36499B] font-medium">Crowdfunding #1</span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold bg-[#DCFCE4] text-[#22BC4D]">
          <span className="w-2 h-2 rounded-full bg-[#22BC4D] animate-ping" />
          Active Funding
        </span>
      </div>

      {/* Main Campaign Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Left Column: Media & Story */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative rounded-[6px] overflow-hidden border border-[#E5E7EB] shadow-sm aspect-video bg-gray-900">
            <img 
              src="https://s3.ap-northeast-1.amazonaws.com/membership.scalably.com/membership/image/1722934062110-badius3-XL-dba66116095d32e9c4edf145b31dd8a3.jpg" 
              alt="Lumaris Arena Campaign" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-6">
              <div>
                <span className="px-2.5 py-1 rounded-[4px] bg-[#36499B] text-white text-[12px] font-bold uppercase tracking-wider mb-2 inline-block">
                  Esports & Arena Event
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  Lumaris Tokyo Arena 2026: Championship Invitational
                </h1>
              </div>
            </div>
          </div>

          {/* Story Narrative */}
          <div className="bg-white rounded-[6px] p-6 border border-[#E5E7EB] shadow-sm space-y-4">
            <h2 className="text-[18px] font-bold text-gray-900">About the Campaign</h2>
            <p className="text-neutral text-[14px] leading-relaxed">
              Lumaris brings the top competitive gaming squads across Asia together under one roof at the iconic Tokyo Arena. This crowdfunding campaign directly funds player prize pools, multilingual live broadcasts, and stadium production.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
              <div className="p-3 bg-gray-50 rounded-[6px]">
                <p className="text-[12px] text-neutral font-medium">Target Event Date</p>
                <p className="text-[14px] font-bold text-gray-900 mt-0.5">Oct 24, 2026</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-[6px]">
                <p className="text-[12px] text-neutral font-medium">Location</p>
                <p className="text-[14px] font-bold text-gray-900 mt-0.5">Ariake Arena, Tokyo</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-[6px]">
                <p className="text-[12px] text-neutral font-medium">Organizer</p>
                <p className="text-[14px] font-bold text-gray-900 mt-0.5">Scalably Pioneer</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Funding Progress Box */}
        <div className="space-y-6">
          <div className="bg-white rounded-[6px] p-6 border border-[#E5E7EB] shadow-sm space-y-6 sticky top-20">
            <div>
              <p className="text-3xl font-black text-gray-900 font-staatliches">¥22,275,000 <span className="text-[14px] font-sans font-medium text-neutral">JPY</span></p>
              <p className="text-[12px] text-neutral mt-1">pledged of ¥30,000,000 goal</p>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-100 rounded-full h-3 mt-3 overflow-hidden">
                <div className="bg-[#36499B] h-3 rounded-full transition-all duration-500" style={{ width: '74.25%' }} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center py-2 border-y border-gray-100">
              <div>
                <p className="text-2xl font-bold text-gray-900">554</p>
                <p className="text-[12px] text-neutral">Backers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">18</p>
                <p className="text-[12px] text-neutral">Days to go</p>
              </div>
            </div>

            {/* Authentic Scalably Primary Button with exact hover and active state */}
            <button 
              onClick={() => setPledged(!pledged)}
              className={`w-full md:h-[48px] h-[40px] px-4 md:rounded-lg rounded-xl text-[14px] font-medium transition-all shadow-sm flex items-center justify-center gap-2 ${
                pledged 
                  ? 'bg-[#22BC4D] text-white hover:bg-[#1ea343] active:scale-[0.98]' 
                  : 'bg-[#36499B] text-white hover:bg-[#2e3e84] active:scale-[0.98]'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>{pledged ? 'You Pledged Tier 2!' : 'Back this Project'}</span>
            </button>

            <div className="flex items-center justify-between text-[12px] text-neutral pt-2">
              <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-[#36499B]" /> Scalably Escrow Guarantee</span>
              <button className="flex items-center gap-1 hover:text-gray-900 transition-colors"><Share2 className="w-3.5 h-3.5" /> Share</button>
            </div>
          </div>
        </div>
      </div>

      {/* Rewards Tiers Section — Exact Scalably ProductOfferCard Layout (1000/1618 Ratio) */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">Select Reward Passes & Tiers</h2>
            <p className="text-[14px] text-neutral mt-0.5">Built strictly using Scalably Golden Ratio card specifications (1000:1618, 3:4 media)</p>
          </div>
          <span className="text-[12px] text-neutral hidden sm:inline">All passes include on-chain NFT ownership</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tiers.map((t) => (
            <div 
              key={t.id}
              onClick={() => setSelectedTier(t.id)}
              className={`min-w-[260px] relative rounded-[6px] border shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md bg-white shrink-0 overflow-hidden cursor-pointer ${
                selectedTier === t.id 
                  ? 'border-[#36499B] ring-2 ring-[#36499B]/30' 
                  : 'border-[#E5E7EB]'
              }`}
              style={{ aspectRatio: '1000 / 1618' }}
            >
              {/* Media / Image Container — 3:4 Ratio, Group Hover Scale */}
              <div className="relative w-full aspect-[3/4] shrink-0 overflow-hidden bg-black flex items-center justify-center group">
                <img
                  src={t.image}
                  alt={t.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Badge Tag */}
                {t.badge && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-[#36499B] text-white">
                    {t.badge}
                  </span>
                )}

                {/* Owned Badge (Scalably Official Spec) */}
                {t.owned > 0 && (
                  <div className="absolute bottom-2 right-2 text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded-[4px] text-[12px] font-medium z-10 font-sans">
                    Owned: {t.owned}
                  </div>
                )}
              </div>

              {/* Card Bottom Details — Scalably Exact Specs */}
              <div className="w-full flex-1 min-h-0 flex flex-col justify-between p-3 gap-1">
                <div>
                  {/* Card Title — Scalably Text-Hover #36499B */}
                  <h3 className="w-full min-w-0 block text-[16px] font-medium text-[#111827] leading-[22px] hover:text-[#36499B] transition-colors truncate">
                    {t.title}
                  </h3>
                  <p className="text-[12px] text-neutral mt-0.5">{t.backers} backers pledged</p>
                </div>

                {/* Perks list preview */}
                <div className="space-y-1 py-1 border-t border-gray-100">
                  {t.perks.slice(0, 2).map((p, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[12px] text-neutral truncate">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span className="truncate">{p}</span>
                    </div>
                  ))}
                </div>

                {/* Price & Action Button Row */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-100">
                  <div className="text-[20px] font-medium text-[#36499B] font-staatliches">
                    {t.price}
                  </div>

                  <button
                    type="button"
                    className={`px-4 py-2 md:rounded-lg rounded-xl text-[14px] font-medium transition-all ${
                      selectedTier === t.id
                        ? 'bg-[#36499B] text-white shadow-sm'
                        : 'bg-[#F1F3FA] text-[#36499B] hover:bg-[#E0E3F4] active:scale-[0.98]'
                    }`}
                  >
                    {selectedTier === t.id ? 'Selected' : 'Select'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CrowdfundingPage
