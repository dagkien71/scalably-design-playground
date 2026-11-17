import React from 'react'
import { 
  Users, 
  TrendingUp, 
  CreditCard, 
  ShieldCheck, 
  Ticket, 
  ArrowUpRight, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  MoreVertical,
  Download
} from 'lucide-react'

export const DashboardKpiPage: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#B7791F]/10 text-[#B7791F] uppercase">
              Creator Studio
            </span>
            <span className="text-gray-400 text-xs">•</span>
            <span className="text-gray-500 text-xs">Community ID: pioneer-hq</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 mt-1">
            Community Analytics & Management Suite
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition">
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition shadow-sm">
            <Ticket className="w-3.5 h-3.5" />
            <span>+ Issue New Pass</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-gray-500 text-xs">
            <span>Total Members</span>
            <span className="p-2 rounded-xl bg-primary/10 text-primary"><Users className="w-4 h-4" /></span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-gray-900">4,892</p>
            <span className="text-xs font-bold text-emerald-600 flex items-center">
              <ArrowUpRight className="w-3 h-3" /> +14.2%
            </span>
          </div>
          <p className="text-[11px] text-gray-400">328 pending join requests</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-gray-500 text-xs">
            <span>Active Digital Passes</span>
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600"><Ticket className="w-4 h-4" /></span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-gray-900">2,410</p>
            <span className="text-xs font-bold text-emerald-600 flex items-center">
              <ArrowUpRight className="w-3 h-3" /> +8.5%
            </span>
          </div>
          <p className="text-[11px] text-gray-400">89.4% verification rate</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-gray-500 text-xs">
            <span>Community Treasury</span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600"><CreditCard className="w-4 h-4" /></span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-gray-900">$184,200</p>
            <span className="text-xs font-bold text-emerald-600 flex items-center">
              <ArrowUpRight className="w-3 h-3" /> +21.8%
            </span>
          </div>
          <p className="text-[11px] text-gray-400">Escrow payout scheduled in 3 days</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-gray-500 text-xs">
            <span>Engagement Index</span>
            <span className="p-2 rounded-xl bg-purple-500/10 text-purple-600"><TrendingUp className="w-4 h-4" /></span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-gray-900">96.4</p>
            <span className="text-xs font-bold text-emerald-600 flex items-center">
              <ArrowUpRight className="w-3 h-3" /> High
            </span>
          </div>
          <p className="text-[11px] text-gray-400">1,280 comments & 4,120 tips</p>
        </div>
      </div>

      {/* Moderation & Join Requests Queue */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Recent Member Applications & Passes</h2>
            <p className="text-xs text-gray-500 mt-0.5">Approve or review pending community access requests</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            5 New Today
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {[
            { name: 'Kento Yamazaki', role: 'Applying for Gold Pass', email: 'kento.y@tokyo.jp', time: '10m ago', badge: 'Verified Discord' },
            { name: 'Elena Rostova', role: 'Applying for Creator Squad', email: 'elena.rost@gaming.eu', time: '42m ago', badge: 'Top Contributor' },
            { name: 'Marcus Sterling', role: 'NFT Gifting Claim #904', email: 'marcus@solaris.net', time: '2h ago', badge: 'Wallet Connect' },
            { name: 'Aoi Tanaka', role: 'Crowdfunding Tier #2 Backer', email: 'aoi.t@osaka.co.jp', time: '3h ago', badge: 'Stripe Pledged' }
          ].map((applicant, idx) => (
            <div key={idx} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/80 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-purple-500 text-white flex items-center justify-center font-bold text-sm">
                  {applicant.name[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-gray-900">{applicant.name}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-600">
                      {applicant.badge}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{applicant.role} • {applicant.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <span className="text-xs text-gray-400 mr-2 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {applicant.time}
                </span>
                <button className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition">
                  Approve
                </button>
                <button className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition">
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DashboardKpiPage

