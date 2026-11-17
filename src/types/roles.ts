export type UserRole = 'guest' | 'member' | 'admin' | 'pending'

export interface FakeUser {
  id: string
  scalablyUserId: string
  displayName: string
  avatar: string
  hasBlueTick: boolean
  role: UserRole
  walletBalance: string
  unclaimedNfts: number
  unreadNotis: number
  membershipTier?: 'Standard' | 'Silver' | 'Gold' | 'Pioneer'
  memberSince?: string
}

export interface FakeCommunity {
  id: string
  name: string
  alias: string
  avatar: string
  membersCount: number
  isOwner: boolean
  isAdmin: boolean
  isMember: boolean
}

export const FAKE_USERS: Record<UserRole, FakeUser | null> = {
  guest: null,
  member: {
    id: 'usr_mem_01',
    scalablyUserId: 'alex_web3',
    displayName: 'Alex Rivera',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    hasBlueTick: false,
    role: 'member',
    walletBalance: '1,450 SC',
    unclaimedNfts: 2,
    unreadNotis: 3,
    membershipTier: 'Gold',
    memberSince: 'March 2026'
  },
  admin: {
    id: 'usr_adm_99',
    scalablyUserId: 'saturn_owner',
    displayName: 'Kenji Takahashi',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    hasBlueTick: true,
    role: 'admin',
    walletBalance: '25,800 SC',
    unclaimedNfts: 0,
    unreadNotis: 12,
    membershipTier: 'Pioneer',
    memberSince: 'Jan 2026'
  },
  pending: {
    id: 'usr_pen_02',
    scalablyUserId: 'sophia_crypto',
    displayName: 'Sophia Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    hasBlueTick: false,
    role: 'pending',
    walletBalance: '100 SC',
    unclaimedNfts: 0,
    unreadNotis: 1
  }
}

