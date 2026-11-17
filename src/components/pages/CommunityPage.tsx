import React from 'react'
import inviteBg from '../../assets/images/invite-bg.png'
import scalablyLogoTrans from '../../assets/images/logo-trans-without_text.png'
import { Sparkles, MessageCircle, Heart, Share2, Tag, Calendar } from 'lucide-react'

export const CommunityPage: React.FC = () => {
  return (
    <div className="relative min-h-screen w-full flex flex-col font-sans">
      <div 
        className="pointer-events-none fixed inset-0 z-0 h-full w-full bg-cover bg-center bg-no-repeat opacity-90" 
        style={{ backgroundImage: `url(${inviteBg})` }}
      />

      <div className="relative z-10 max-w-[960px] w-full mx-auto px-6 py-8 space-y-6">
        
        {/* Community Cover Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-primary to-[#5983D8] text-white p-8 shadow-md">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="w-24 h-24 rounded-2xl bg-white p-2 shadow-lg shrink-0 flex items-center justify-center">
              <img src={scalablyLogoTrans} alt="Logo" className="w-16 h-16 object-contain" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                <h1 className="text-2xl font-bold">Scalably Pioneer Community</h1>
                <span className="bg-[#FFE6B0] text-orange-600 text-xs font-bold px-2 py-0.5 rounded-full">Official</span>
              </div>
              <p className="text-white/80 text-xs md:text-sm max-w-xl">
                Global community hub connecting Web3 builders, multi-lingual DAO contributors and partners worldwide.
              </p>
              <div className="flex items-center justify-center md:justify-start gap-4 mt-4 text-xs font-medium">
                <span>👥 1,622 Members</span>
                <span>•</span>
                <span>🌐 Discord & Telegram Active</span>
                <span>•</span>
                <span>✨ DAO Tier-1</span>
              </div>
            </div>
          </div>
        </div>

        {/* Community Feed Posts */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold uppercase tracking-wider px-1">
            <span>Latest Feed & Updates</span>
            <span>Sorted by Recent</span>
          </div>

          {[1, 2].map((item) => (
            <div key={item} className="bg-white/85 backdrop-blur-md p-6 rounded-2xl border border-white shadow-sm hover:shadow-md transition space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary font-bold text-sm">
                    SP
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-gray-900">Scalably Official Core Team</div>
                    <div className="text-[11px] text-gray-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Today at 10:45 AM
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-primary bg-primary-50 px-2.5 py-1 rounded-full border border-primary-200">
                  Announcement
                </span>
              </div>

              <p className="text-sm text-gray-700 leading-relaxed">
                {item === 1 
                  ? "Excited to launch our new automated Japanese translation pipeline for Telegram groups! Community members can now toggle real-time bilingual bots directly inside their channels."
                  : "Community governance voting for Q4 grants program is now live on snapshot. Check your wallet balance to verify your voting power."}
              </p>

              <div className="flex items-center gap-6 pt-3 border-t border-gray-100 text-xs text-gray-500 font-medium">
                <button className="flex items-center gap-1.5 hover:text-danger transition">
                  <Heart className="w-4 h-4" /> 48
                </button>
                <button className="flex items-center gap-1.5 hover:text-primary transition">
                  <MessageCircle className="w-4 h-4" /> 12 Comments
                </button>
                <button className="flex items-center gap-1.5 hover:text-gray-800 transition ml-auto">
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
export default CommunityPage

