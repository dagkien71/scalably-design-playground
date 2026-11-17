import React from 'react'
import inviteBg from '../../assets/images/invite-bg.png'
import { Wallet, QrCode, Sparkles, ArrowUpRight, ArrowDownLeft, Shield, Award } from 'lucide-react'

export const WalletPage: React.FC = () => {
  return (
    <div className="relative min-h-screen w-full flex flex-col font-sans">
      <div 
        className="pointer-events-none fixed inset-0 z-0 h-full w-full bg-cover bg-center bg-no-repeat opacity-90" 
        style={{ backgroundImage: `url(${inviteBg})` }}
      />

      <div className="relative z-10 max-w-[960px] w-full mx-auto px-6 py-8 space-y-6">
        
        {/* Wallet Overview & Membership Pass */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Left: Balance summary */}
          <div className="md:col-span-7 bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-white shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral">
                  Scalably Credit Balance
                </span>
                <span className="text-xs bg-emerald-50 text-emerald-600 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Active
                </span>
              </div>
              <div className="text-3xl font-extrabold text-gray-900 mt-2">
                1,450.00 <span className="text-primary text-xl font-bold">SC</span>
              </div>
              <div className="text-xs text-gray-500 mt-0.5">≈ $1,450.00 USD equivalent</div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-6">
              <button className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-700 transition shadow-sm">
                <ArrowDownLeft className="w-4 h-4" /> Deposit / Top-up
              </button>
              <button className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold transition">
                <ArrowUpRight className="w-4 h-4" /> Transfer
              </button>
            </div>
          </div>

          {/* Right: Digital Pass Badge Card */}
          <div className="md:col-span-5 bg-gradient-to-tr from-primary-700 via-primary to-primary-300 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                Official DAO Card
              </span>
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>

            <div className="my-3">
              <div className="text-xl font-extrabold tracking-wide">GOLD MEMBERSHIP</div>
              <div className="text-xs opacity-75 font-mono mt-0.5">ID: #0842-PIONEER</div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/20 text-xs">
              <div>
                <div className="text-[10px] opacity-70">Cardholder</div>
                <div className="font-semibold">Alex Rivera</div>
              </div>
              <QrCode className="w-9 h-9 opacity-90" />
            </div>
          </div>
        </div>

        {/* Claimable NFTs & Rewards */}
        <div className="bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-white shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-primary" /> Unclaimed Digital Badges & Rewards
            </h2>
            <span className="text-xs font-semibold text-danger bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200">
              2 Ready to Claim
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-gray-900">Beta Pioneer Participant NFT</div>
                <div className="text-xs text-gray-500">Tier 1 Badge • Gasless claim</div>
              </div>
              <button className="px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-700 transition">
                Claim Now
              </button>
            </div>

            <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-gray-900">Early AMA Supporter Badge</div>
                <div className="text-xs text-gray-500">Proof of Attendance Protocol</div>
              </div>
              <button className="px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-700 transition">
                Claim Now
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
export default WalletPage

