import React from 'react'
import { FakeUser } from '../types/roles'
import inviteBg from '../assets/images/invite-bg.png'
import scalablyLogo from '../assets/images/logo.png'
import { 
  Wallet, 
  Bell, 
  Users, 
  CheckCircle2, 
  QrCode, 
  Sparkles,
  Newspaper,
  ShoppingBag,
  Gift,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  MessageSquare
} from 'lucide-react'

interface Props {
  user: FakeUser
}

export const MemberHomeView: React.FC<Props> = ({ user }) => {
  return (
    <div className="relative min-h-screen w-full flex overflow-x-hidden font-sans">
      {/* Background */}
      <div 
        className="pointer-events-none fixed inset-0 z-0 h-full w-full bg-cover bg-center bg-no-repeat opacity-95" 
        style={{ backgroundImage: `url(${inviteBg})` }}
      />

      {/* Authenticated Member Sidebar */}
      <aside className="hidden lg:flex flex-col justify-between fixed top-0 bottom-0 left-0 z-30 bg-white/90 backdrop-blur-md border-r border-[#E6E8EC] w-[280px] py-6 px-4">
        <div>
          {/* User profile card */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#E6E8EC] shadow-sm mb-6">
            <img 
              src={user.avatar} 
              alt={user.displayName} 
              className="w-12 h-12 rounded-full object-cover border border-gray-100 shrink-0" 
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="text-sm font-semibold text-gray-900 truncate">{user.displayName}</span>
                {user.hasBlueTick && <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />}
              </div>
              <div className="text-xs text-neutral truncate">@{user.scalablyUserId}</div>
              <span className="inline-block mt-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                {user.membershipTier} Member
              </span>
            </div>
          </div>

          {/* Quick Wallet & Notifications Row */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-primary-50 to-white border border-primary-100 mb-6">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary text-white">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-primary tracking-wider">Wallet Balance</div>
                <div className="text-sm font-bold text-gray-900">{user.walletBalance}</div>
              </div>
            </div>
            {user.unclaimedNfts > 0 && (
              <span className="text-[10px] font-bold bg-danger text-white px-2 py-0.5 rounded-full animate-bounce">
                {user.unclaimedNfts} NFT
              </span>
            )}
          </div>

          {/* Member Navigation Menu */}
          <div className="space-y-1 text-sm font-medium text-gray-700">
            <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-primary text-white shadow-sm cursor-pointer">
              <Newspaper className="w-4 h-4" />
              <span>Community Feed</span>
            </div>
            <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-gray-100 cursor-pointer transition">
              <Users className="w-4 h-4 text-neutral" />
              <span>Members Directory</span>
            </div>
            <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-gray-100 cursor-pointer transition">
              <Gift className="w-4 h-4 text-neutral" />
              <span>My Rewards & NFTs</span>
            </div>
            <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-gray-100 cursor-pointer transition">
              <ShoppingBag className="w-4 h-4 text-neutral" />
              <span>Exclusive Shop</span>
            </div>
          </div>
        </div>

        {/* Scalably Logo bottom */}
        <div className="w-full pt-4 border-t border-[#E6E8EC] flex justify-center">
          <img src={scalablyLogo} alt="Scalably" className="h-7 object-contain" />
        </div>
      </aside>

      {/* Main Content View for Member */}
      <div className="relative z-10 flex-1 flex flex-col min-h-screen lg:pl-[280px]">
        {/* Top Header */}
        <header className="h-[58px] px-6 bg-white/70 backdrop-blur-md border-b border-[#E6E8EC]/60 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral uppercase">Active Group:</span>
            <span className="text-sm font-bold text-primary flex items-center gap-1.5 cursor-pointer">
              Scalably Pioneer Community <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative cursor-pointer text-gray-700 hover:text-primary transition">
              <Bell className="w-5 h-5" />
              {user.unreadNotis > 0 && (
                <span className="absolute -top-1 -right-1 bg-danger text-white text-[9px] font-bold px-1 rounded-full">
                  {user.unreadNotis}
                </span>
              )}
            </div>
            <img src={user.avatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-gray-200" />
          </div>
        </header>

        {/* Member Dashboard Canvas */}
        <main className="flex-1 max-w-[1000px] w-full mx-auto px-6 py-8 space-y-8">
          
          {/* Welcome Greeting Banner */}
          <div className="flex items-center justify-between bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-white shadow-sm">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary-50 px-3 py-1 rounded-full border border-primary-200 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-primary" /> Verified Member Active
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {user.displayName}! 👋
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                You have 2 pending quest claims and 1 live community poll to cast.
              </p>
            </div>

            {/* Digital Membership Card Preview widget */}
            <div className="hidden md:flex flex-col items-center p-4 rounded-2xl bg-gradient-to-br from-primary to-primary-700 text-white shadow-md w-52 text-center">
              <div className="flex items-center justify-between w-full text-[10px] uppercase font-bold tracking-wider opacity-80 mb-2">
                <span>Scalably Pass</span>
                <span>#{user.membershipTier}</span>
              </div>
              <QrCode className="w-14 h-14 my-1 opacity-90" />
              <div className="text-xs font-bold tracking-tight mt-1">{user.displayName}</div>
              <div className="text-[10px] opacity-75">ID: {user.scalablyUserId}</div>
            </div>
          </div>

          {/* Member Announcements / Live Feed Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition">
              <div className="flex items-center gap-2 text-xs font-bold text-primary mb-2">
                <TrendingUp className="w-4 h-4" /> RECENT AIRDROP
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                Pioneer NFT Tier-1 Distributed
              </h3>
              <p className="text-xs text-gray-600 line-clamp-2">
                Check your wallet to claim the limited edition digital pass badge.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 mb-2">
                <MessageSquare className="w-4 h-4" /> DISCORD SYNC
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                Bilingual AMA Scheduled
              </h3>
              <p className="text-xs text-gray-600 line-clamp-2">
                Join our Japanese & English community stage session this Thursday.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition">
              <div className="flex items-center gap-2 text-xs font-bold text-orange-500 mb-2">
                <Gift className="w-4 h-4" /> REWARDS QUEST
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                Community Invite Contest
              </h3>
              <p className="text-xs text-gray-600 line-clamp-2">
                Invite 3 collaborators to earn 500 Scalably Credits and early access.
              </p>
            </div>
          </div>

        </main>
      </div>
    </div>
  )
}
export default MemberHomeView

