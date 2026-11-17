import React, { useState } from 'react'
import { User, Award, Shield, Package, Clock, ExternalLink, QrCode, Settings, Bell } from 'lucide-react'

export const ProfilePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'passes' | 'items' | 'orders'>('passes')

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden">
        {/* Cover Photo */}
        <div className="h-44 bg-gradient-to-r from-primary via-indigo-600 to-purple-600 relative">
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Profile Details & Avatar */}
        <div className="px-6 pb-6 pt-0 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-16 sm:-mt-12 text-center sm:text-left">
            <div className="w-24 h-24 rounded-full border-4 border-white shadow-xl overflow-hidden bg-primary text-white flex items-center justify-center font-bold text-3xl">
              T
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl font-bold text-gray-900">Takashi M.</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                  Gold Pioneer
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                  Verified
                </span>
              </div>
              <p className="text-xs text-gray-500 font-mono">@takashi_pioneer • 0x8aF...3b9D</p>
              <p className="text-xs text-gray-600 max-w-md pt-1">
                Early backer of Lumaris Esports & Ant Community. Passionate about Web3 community governance and physical gaming events.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition">
              <QrCode className="w-3.5 h-3.5" />
              <span>Show Entry QR</span>
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white font-semibold text-xs hover:bg-primary/90 transition shadow-sm">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Share Profile</span>
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center border-t border-gray-100 px-6 gap-6 text-xs font-semibold">
          <button 
            onClick={() => setActiveTab('passes')}
            className={`py-3.5 border-b-2 transition ${
              activeTab === 'passes' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Digital Membership Passes (3)
          </button>
          <button 
            onClick={() => setActiveTab('items')}
            className={`py-3.5 border-b-2 transition ${
              activeTab === 'items' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Inventory & Merch (5)
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`py-3.5 border-b-2 transition ${
              activeTab === 'orders' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Order History (7)
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'passes' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-amber-500 to-amber-700 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-80">Scalably Pioneer</span>
                <h3 className="font-bold text-lg mt-0.5">Gold VIP Member Pass</h3>
              </div>
              <Award className="w-6 h-6 text-amber-200" />
            </div>
            <p className="text-xs opacity-90 mb-6">Tier: Tier 1 Founder • Issued Oct 2026</p>
            <div className="flex justify-between items-end border-t border-white/20 pt-4 text-xs font-mono">
              <span>PASS #0042</span>
              <span className="px-2 py-0.5 rounded bg-white/20 font-sans text-[10px]">ACTIVE</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-700 to-purple-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-80">Lumaris Arena</span>
                <h3 className="font-bold text-lg mt-0.5">Tournament Finals Pass</h3>
              </div>
              <Shield className="w-6 h-6 text-indigo-200" />
            </div>
            <p className="text-xs opacity-90 mb-6">Venue: Ariake Arena Tokyo • Seat A-14</p>
            <div className="flex justify-between items-end border-t border-white/20 pt-4 text-xs font-mono">
              <span>TICKET #0184</span>
              <span className="px-2 py-0.5 rounded bg-emerald-400/30 text-emerald-200 font-sans text-[10px]">VERIFIED</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-800 to-gray-950 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-80">Ant Community</span>
                <h3 className="font-bold text-lg mt-0.5">Early Contributor Badge</h3>
              </div>
              <Package className="w-6 h-6 text-gray-300" />
            </div>
            <p className="text-xs opacity-90 mb-6">Community: Ant Tank VN • Soulbound</p>
            <div className="flex justify-between items-end border-t border-white/20 pt-4 text-xs font-mono">
              <span>SBT #9921</span>
              <span className="px-2 py-0.5 rounded bg-white/20 font-sans text-[10px]">CLAIMED</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'items' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {['Lumaris Team Jersey 2026', 'Limited Supporter Pin', 'Tokyo Arena Sound Track CD', 'Ant Community Sticker Pack'].map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm space-y-2">
              <div className="w-full aspect-square bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                <Package className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-sm text-gray-900">{item}</h4>
              <p className="text-xs text-gray-500">Delivered • Tracking: SC-90421</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm divide-y divide-gray-100">
          {[
            { id: 'ORD-98214', item: 'Lumaris Tokyo Arena Crowdfunding (Tier 2)', amount: '$120.00 USD', date: 'Nov 12, 2026', status: 'Completed' },
            { id: 'ORD-98102', item: 'Gold VIP Member Annual Renewal', amount: '$49.00 USD', date: 'Oct 28, 2026', status: 'Completed' },
            { id: 'ORD-97992', item: 'Official Lumaris Hoodie (Size L)', amount: '$75.00 USD', date: 'Oct 14, 2026', status: 'Delivered' }
          ].map((order, idx) => (
            <div key={idx} className="p-4 sm:px-6 flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-bold text-gray-900">{order.item}</p>
                <p className="text-gray-400 font-mono text-[11px]">{order.id} • {order.date}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900">{order.amount}</p>
                <span className="text-emerald-600 font-semibold text-[11px]">{order.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ProfilePage

