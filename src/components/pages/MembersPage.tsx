import React, { useState } from 'react'
import inviteBg from '../../assets/images/invite-bg.png'
import { Users, Search, CheckCircle2, Shield, User } from 'lucide-react'

const MOCK_MEMBERS = [
  { id: 1, name: 'Kenji Takahashi', handle: 'saturn_owner', role: 'Owner', badge: '👑 Owner', tier: 'Pioneer', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80' },
  { id: 2, name: 'Alex Rivera', handle: 'alex_web3', role: 'Admin', badge: '🛡️ Admin', tier: 'Gold', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80' },
  { id: 3, name: 'Sophia Chen', handle: 'sophia_crypto', role: 'Member', badge: 'Member', tier: 'Silver', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80' },
  { id: 4, name: 'David Kim', handle: 'david_k', role: 'Member', badge: 'Member', tier: 'Standard', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80' },
  { id: 5, name: 'Elena Rostova', handle: 'elena_r', role: 'Member', badge: 'Member', tier: 'Gold', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80' },
]

export const MembersPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')

  const filtered = MOCK_MEMBERS.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.handle.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="relative min-h-screen w-full flex flex-col font-sans">
      <div 
        className="pointer-events-none fixed inset-0 z-0 h-full w-full bg-cover bg-center bg-no-repeat opacity-90" 
        style={{ backgroundImage: `url(${inviteBg})` }}
      />

      <div className="relative z-10 max-w-[960px] w-full mx-auto px-6 py-8 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/80 backdrop-blur-md p-6 rounded-2xl border border-white shadow-sm">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Members Directory
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Explore active community builders, core contributors and ambassadors.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search member name or handle..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-primary shadow-sm"
            />
          </div>
        </div>

        {/* Member cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(member => (
            <div key={member.id} className="bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-white shadow-sm hover:shadow-md transition flex items-center gap-3.5">
              <img src={member.avatar} alt={member.name} className="w-12 h-12 rounded-full object-cover border border-gray-200 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-sm text-gray-900 truncate">{member.name}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                </div>
                <div className="text-xs text-neutral truncate">@{member.handle}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    member.role === 'Owner' 
                      ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                      : member.role === 'Admin'
                      ? 'bg-primary-50 text-primary border border-primary-200'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {member.badge}
                  </span>
                  <span className="text-[10px] text-neutral">Tier: {member.tier}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
export default MembersPage

