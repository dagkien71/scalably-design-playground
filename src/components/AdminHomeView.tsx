import React, { useState } from 'react'
import { FakeUser } from '../types/roles'
import inviteBg from '../assets/images/invite-bg.png'
import scalablyLogo from '../assets/images/logo.png'
import { 
  ShieldCheck, 
  Settings, 
  UserCheck, 
  Megaphone, 
  DollarSign, 
  BarChart3, 
  Eye, 
  Edit3, 
  Users, 
  ChevronRight,
  Bell,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

interface Props {
  user: FakeUser
}

export const AdminHomeView: React.FC<Props> = ({ user }) => {
  const [adminMode, setAdminMode] = useState<'edit' | 'preview'>('edit')

  return (
    <div className="relative min-h-screen w-full flex flex-col overflow-x-hidden font-sans">
      
      {/* 1. AUTHENTIC ADMIN MODE BANNER (from dev3 header checkIsAdminMode) */}
      <div className="bg-[#FFF8E7] border-b border-[#F5E0A3] px-6 py-2.5 flex items-center justify-between z-40 text-xs">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-md bg-[#FFE6B0] text-[#B7791F]">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <span className="font-semibold text-[#8C5E14]">
            ADMIN MODE ACTIVE: You have full Owner & Manager permissions for Scalably Pioneer.
          </span>
        </div>

        <div className="flex items-center gap-2 bg-white/80 border border-[#F5E0A3] rounded-lg p-0.5">
          <button 
            onClick={() => setAdminMode('edit')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition ${
              adminMode === 'edit' ? 'bg-[#36499B] text-white shadow-sm' : 'text-gray-700 hover:text-black'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit Mode
          </button>
          <button 
            onClick={() => setAdminMode('preview')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition ${
              adminMode === 'preview' ? 'bg-[#36499B] text-white shadow-sm' : 'text-gray-700 hover:text-black'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Member Preview
          </button>
        </div>
      </div>

      <div className="flex relative flex-1">
        {/* Background */}
        <div 
          className="pointer-events-none fixed inset-0 z-0 h-full w-full bg-cover bg-center bg-no-repeat opacity-95" 
          style={{ backgroundImage: `url(${inviteBg})` }}
        />

        {/* Admin Sidebar with Management Tools */}
        <aside className="hidden lg:flex flex-col justify-between fixed top-[41px] bottom-0 left-0 z-30 bg-white/95 backdrop-blur-md border-r border-[#E6E8EC] w-[280px] py-6 px-4">
          <div>
            {/* Admin Profile */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAFF] border border-primary-200 shadow-sm mb-6">
              <img 
                src={user.avatar} 
                alt={user.displayName} 
                className="w-12 h-12 rounded-full object-cover border border-primary-300 shrink-0" 
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-bold text-gray-900 truncate">{user.displayName}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                </div>
                <div className="text-xs text-neutral truncate">@{user.scalablyUserId}</div>
                <span className="inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                  👑 Community Owner
                </span>
              </div>
            </div>

            {/* Management Suite Section */}
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral px-3 mb-2">
              Management Suite
            </div>

            <div className="space-y-1 text-sm font-medium text-gray-700">
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-primary text-white shadow-sm cursor-pointer">
                <div className="flex items-center gap-3">
                  <UserCheck className="w-4 h-4" />
                  <span>Member Requests</span>
                </div>
                <span className="text-[10px] font-bold bg-danger text-white px-2 py-0.5 rounded-full">
                  3 New
                </span>
              </div>

              <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-gray-100 cursor-pointer transition">
                <Megaphone className="w-4 h-4 text-neutral" />
                <span>Direct Marketing</span>
              </div>

              <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-gray-100 cursor-pointer transition">
                <DollarSign className="w-4 h-4 text-neutral" />
                <span>Crowdfunding Manager</span>
              </div>

              <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-gray-100 cursor-pointer transition">
                <BarChart3 className="w-4 h-4 text-neutral" />
                <span>Analytics & Revenue</span>
              </div>

              <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-gray-100 cursor-pointer transition">
                <Settings className="w-4 h-4 text-neutral" />
                <span>Community Settings</span>
              </div>
            </div>
          </div>

          <div className="w-full pt-4 border-t border-[#E6E8EC] flex justify-center">
            <img src={scalablyLogo} alt="Scalably" className="h-7 object-contain" />
          </div>
        </aside>

        {/* Main Admin Dashboard */}
        <div className="relative z-10 flex-1 flex flex-col min-h-screen lg:pl-[280px]">
          
          <main className="flex-1 max-w-[1040px] w-full mx-auto px-6 py-8 space-y-8">
            {/* Header statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <div className="text-xs text-neutral font-medium">Total Members</div>
                <div className="text-2xl font-bold text-gray-900 mt-1">1,622</div>
                <div className="text-xs text-emerald-600 font-semibold mt-1">↑ +14% this week</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <div className="text-xs text-neutral font-medium">Pending Applications</div>
                <div className="text-2xl font-bold text-danger mt-1">3 Candidates</div>
                <div className="text-xs text-neutral mt-1">Awaiting approval</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <div className="text-xs text-neutral font-medium">Treasury / Balance</div>
                <div className="text-2xl font-bold text-primary mt-1">25,800 SC</div>
                <div className="text-xs text-neutral mt-1">≈ $25,800 USD</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <div className="text-xs text-neutral font-medium">Active Campaigns</div>
                <div className="text-2xl font-bold text-gray-900 mt-1">2 Live</div>
                <div className="text-xs text-neutral mt-1">Discord + Telegram</div>
              </div>
            </div>

            {/* Admin Action Cards */}
            <div className="bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-white shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary" /> Community Configuration & Quick Actions
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <button className="p-4 rounded-2xl border border-primary-200 bg-primary-50 hover:bg-primary-100 text-left transition flex flex-col justify-between h-28">
                  <div className="font-semibold text-sm text-primary">Review Applications</div>
                  <div className="text-xs text-gray-600">3 new users want to join Scalably Pioneer</div>
                </button>

                <button className="p-4 rounded-2xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-left transition flex flex-col justify-between h-28">
                  <div className="font-semibold text-sm text-gray-900">Broadcast Notice</div>
                  <div className="text-xs text-gray-600">Send multi-language announcement via bot</div>
                </button>

                <button className="p-4 rounded-2xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-left transition flex flex-col justify-between h-28">
                  <div className="font-semibold text-sm text-gray-900">Edit Group Profile</div>
                  <div className="text-xs text-gray-600">Update avatar, cover, description and links</div>
                </button>
              </div>
            </div>

          </main>
        </div>
      </div>
    </div>
  )
}
export default AdminHomeView

