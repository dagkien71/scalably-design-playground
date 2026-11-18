import React, { useMemo, useState, useEffect } from 'react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LoadingSpinner,
  ScalablyUIProvider
} from '@scalably/ui'
import {
  AlertCircle,
  ArrowLeft,
  Bold,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Download,
  Edit2,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  Gift,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Italic,
  Layers,
  Link as LinkIcon,
  List,
  Lock,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X
} from 'lucide-react'
import { LabModal } from '../labPortal'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SUCCESS = '#10B981'
const WARNING = '#F59E0B'
const ERROR = '#EF4444'
const PURPLE = '#7C3AED'

interface PassItem {
  id: string
  title: string
  isPublic: boolean
  accessLevel: 'public' | 'members-only'
  priceLabel: string
  priceAmount: number
  maxSupply: string
  availableStore: string
  issuedCount: number
  rating: number
  reviewCount: number
  status: 'active' | 'limited' | 'sold-out'
  tagColor: string
  imageUrl?: string
}

const COFFEE_IMG = 'https://s3.ap-northeast-1.amazonaws.com/test-membership.scalably.com/scalably-membership-svc/development/template/%C3%A2%C2%80%C2%94Pngtree%C3%A2%C2%80%C2%94coffee+preparation+with+an+espresso_19835817-dcffeb6dfec3b264e54764b031a040a1.png'

const INITIAL_PASSES: PassItem[] = [
  {
    id: 'pass-09',
    title: 'Coffee Lover Pass 09',
    isPublic: true,
    accessLevel: 'public',
    priceLabel: 'Free',
    priceAmount: 0,
    maxSupply: 'No Limit',
    availableStore: 'No Limit',
    issuedCount: 0,
    rating: 5.0,
    reviewCount: 3,
    status: 'active',
    tagColor: SUCCESS,
    imageUrl: COFFEE_IMG
  },
  {
    id: 'pass-08',
    title: 'Coffee Lover Pass 08',
    isPublic: true,
    accessLevel: 'public',
    priceLabel: 'Free',
    priceAmount: 0,
    maxSupply: 'No Limit',
    availableStore: 'No Limit',
    issuedCount: 0,
    rating: 4.8,
    reviewCount: 12,
    status: 'active',
    tagColor: SUCCESS,
    imageUrl: COFFEE_IMG
  },
  {
    id: 'pass-07',
    title: 'Coffee Lover Pass 07',
    isPublic: true,
    accessLevel: 'public',
    priceLabel: 'Free',
    priceAmount: 0,
    maxSupply: 'No Limit',
    availableStore: 'No Limit',
    issuedCount: 1,
    rating: 4.9,
    reviewCount: 19,
    status: 'active',
    tagColor: SUCCESS,
    imageUrl: COFFEE_IMG
  },
  {
    id: 'pass-06',
    title: 'Coffee Lover Pass 06',
    isPublic: true,
    accessLevel: 'public',
    priceLabel: 'Free',
    priceAmount: 0,
    maxSupply: 'No Limit',
    availableStore: 'No Limit',
    issuedCount: 1,
    rating: 4.7,
    reviewCount: 8,
    status: 'active',
    tagColor: SUCCESS,
    imageUrl: COFFEE_IMG
  },
  {
    id: 'pass-05',
    title: 'Coffee Lover Pass 05',
    isPublic: true,
    accessLevel: 'public',
    priceLabel: 'Free',
    priceAmount: 0,
    maxSupply: 'No Limit',
    availableStore: 'No Limit',
    issuedCount: 1,
    rating: 5.0,
    reviewCount: 24,
    status: 'active',
    tagColor: SUCCESS,
    imageUrl: COFFEE_IMG
  },
  {
    id: 'pass-03',
    title: 'Coffee Lover Pass 03',
    isPublic: true,
    accessLevel: 'public',
    priceLabel: 'Free',
    priceAmount: 0,
    maxSupply: 'No Limit',
    availableStore: 'No Limit',
    issuedCount: 1,
    rating: 4.6,
    reviewCount: 14,
    status: 'active',
    tagColor: SUCCESS,
    imageUrl: COFFEE_IMG
  },
  {
    id: 'pass-02',
    title: 'Coffee Lover Pass 02',
    isPublic: true,
    accessLevel: 'public',
    priceLabel: 'Free',
    priceAmount: 0,
    maxSupply: 'No Limit',
    availableStore: 'No Limit',
    issuedCount: 1,
    rating: 4.9,
    reviewCount: 31,
    status: 'active',
    tagColor: SUCCESS,
    imageUrl: COFFEE_IMG
  },
  {
    id: 'pass-dog',
    title: 'Dog Lover',
    isPublic: true,
    accessLevel: 'public',
    priceLabel: 'Free',
    priceAmount: 0,
    maxSupply: 'No Limit',
    availableStore: 'No Limit',
    issuedCount: 2,
    rating: 5.0,
    reviewCount: 42,
    status: 'active',
    tagColor: INFO,
    imageUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'pass-editor',
    title: 'Editor',
    isPublic: false,
    accessLevel: 'members-only',
    priceLabel: '¥1,000 (Tax Excluded)',
    priceAmount: 1000,
    maxSupply: 'No Limit',
    availableStore: 'No Limit',
    issuedCount: 1,
    rating: 4.8,
    reviewCount: 9,
    status: 'active',
    tagColor: PURPLE,
    imageUrl: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'pass-grant',
    title: 'Pass Card | Grant',
    isPublic: true,
    accessLevel: 'public',
    priceLabel: '¥100 (Tax Excluded)',
    priceAmount: 100,
    maxSupply: '0',
    availableStore: '0',
    issuedCount: 9,
    rating: 4.5,
    reviewCount: 17,
    status: 'sold-out',
    tagColor: WARNING,
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80'
  }
]

export default function ProjectDetailV2Frame() {
  // Tabs
  const [activeTab, setActiveTab] = useState<'pass' | 'gift' | 'products' | 'crowdfunding' | 'orders' | 'members'>('pass')
  const [adminMode, setAdminMode] = useState(true)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'public' | 'members-only'>('all')
  const [filterPrice, setFilterPrice] = useState<'all' | 'free' | 'paid'>('all')
  const [selectedPassIds, setSelectedPassIds] = useState<string[]>([])

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 22, seconds: 45 })
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 }
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 }
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 }
        return { hours: 0, minutes: 0, seconds: 0 }
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Modals
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false)
  const [selectedPassForDetail, setSelectedPassForDetail] = useState<PassItem | null>(null)
  const [isNewPassOpen, setIsNewPassOpen] = useState(false)
  const [claimedPass, setClaimedPass] = useState<PassItem | null>(null)

  // Edit Project form state
  const [projectName, setProjectName] = useState('Project 2026')
  const [projectIntro, setProjectIntro] = useState('Exclusive community pass & membership project for Lumaris pioneers.')
  const [projectRating, setProjectRating] = useState(5)
  const [userRating, setUserRating] = useState(0)
  const [userRatingHover, setUserRatingHover] = useState(0)

  // BlockEditor state
  const [editorText, setEditorText] = useState(
    '### Welcome to Project 2026 Passes\nAll pass holders are entitled to exclusive access, early drops, and collaborative voting rights within the Lumaris network.'
  )
  const [editorBold, setEditorBold] = useState(false)
  const [editorItalic, setEditorItalic] = useState(false)

  // FileUpload state
  const [files, setFiles] = useState<{ name: string; size: string; status: 'ready' | 'uploading' }[]>([
    { name: 'project_guidelines_2026.pdf', size: '1.8 MB', status: 'ready' },
    { name: 'pass_artwork_master.png', size: '4.2 MB', status: 'ready' }
  ])
  const [isDragging, setIsDragging] = useState(false)

  // Filtered Passes
  const filteredPasses = useMemo(() => {
    return INITIAL_PASSES.filter(p => {
      if (searchQuery && !p.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
      if (filterType !== 'all' && p.accessLevel !== filterType) return false
      if (filterPrice === 'free' && p.priceAmount !== 0) return false
      if (filterPrice === 'paid' && p.priceAmount === 0) return false
      return true
    })
  }, [searchQuery, filterType, filterPrice])

  // Select all checkbox
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPassIds(filteredPasses.map(p => p.id))
    } else {
      setSelectedPassIds([])
    }
  }

  const toggleSelectPass = (id: string) => {
    setSelectedPassIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  return (
    <ScalablyUIProvider>
      <div className="min-h-screen bg-[#F8FAFC] text-slate-800 pb-16 font-sans antialiased">
        {/* Admin Banner (Parity with clone) */}
        {adminMode && (
          <div className="bg-[#36499B] text-white px-4 py-2 text-xs flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <span className="font-semibold tracking-wide">Admin Mode Active</span>
              <span className="hidden sm:inline text-blue-200">· You have full permission to manage passes, project details and community assets.</span>
            </div>
            <button
              onClick={() => setAdminMode(false)}
              className="text-xs text-blue-100 hover:text-white underline font-medium hover:opacity-90 transition-opacity"
            >
              Exit Mode
            </button>
          </div>
        )}

        {/* Top Navigation Bar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => window.history.back()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <div className="h-4 w-px bg-slate-200" />
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#36499B] text-white flex items-center justify-center text-[11px] font-bold">
                  L
                </div>
                <span className="text-xs font-semibold text-slate-700">Lumaris Community</span>
                <span className="text-slate-400 text-xs">/</span>
                <span className="text-xs font-medium text-slate-500">Projects</span>
                <span className="text-slate-400 text-xs">/</span>
                <span className="text-xs font-semibold text-[#36499B]">{projectName}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditProjectOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-all shadow-sm"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Edit Project</span>
              </button>
              <button
                onClick={() => setIsNewPassOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#36499B] hover:bg-[#2e3e84] rounded-lg transition-all shadow-sm shadow-[#36499B]/20"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Issue Pass</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Container */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          {/* Project Header Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-start gap-5">
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#36499B] to-[#2772F0] text-white flex items-center justify-center text-3xl font-bold shadow-md">
                    26
                  </div>
                  <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981] text-white border-2 border-white">
                    LIVE
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{projectName}</h1>
                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#36499B]/10 text-[#36499B]">
                      Verified Project
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 max-w-2xl">{projectIntro}</p>

                  {/* Rating Component */}
                  <div className="flex items-center gap-3 pt-1">
                    <div className="flex items-center gap-1 text-[#F59E0B]">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          className="w-4 h-4 fill-[#F59E0B]"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-slate-800">4.9</span>
                    <span className="text-xs text-slate-400">(160 reviews)</span>

                    {/* Interactive User Rating */}
                    <div className="hidden sm:flex items-center gap-1.5 pl-3 border-l border-slate-200 text-xs text-slate-500">
                      <span>Rate:</span>
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setUserRating(star)}
                            onMouseEnter={() => setUserRatingHover(star)}
                            onMouseLeave={() => setUserRatingHover(0)}
                            className="p-0.5 hover:scale-110 transition-transform"
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                (userRatingHover || userRating) >= star
                                  ? 'fill-[#F59E0B] text-[#F59E0B]'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      {userRating > 0 && (
                        <span className="text-[11px] text-[#10B981] font-medium">Saved ({userRating}★)</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Counters (Parity with Clone) */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 border-t md:border-t-0 pt-4 md:pt-0 w-full md:w-auto">
                <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center min-w-[90px]">
                  <div className="text-lg font-bold text-[#36499B]">34</div>
                  <div className="text-xs font-medium text-slate-500">Passes</div>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center min-w-[90px]">
                  <div className="text-lg font-bold text-[#2772F0]">1</div>
                  <div className="text-xs font-medium text-slate-500">Gifts</div>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center min-w-[90px]">
                  <div className="text-lg font-bold text-slate-700">90</div>
                  <div className="text-xs font-medium text-slate-500">Products</div>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center min-w-[90px]">
                  <div className="text-lg font-bold text-[#10B981]">249</div>
                  <div className="text-xs font-medium text-slate-500">Members</div>
                </div>
              </div>
            </div>

            {/* Countdown Banner (Brief ui `Countdown`) */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-blue-50/50 via-indigo-50/30 to-purple-50/50 p-4 rounded-xl border border-blue-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#36499B] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Clock className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#36499B] uppercase tracking-wider">Next Limited Pass Drop</div>
                  <div className="text-sm font-semibold text-slate-900">Season 2026 Founder Pass (Ultra-Rare, 50 copies)</div>
                </div>
              </div>

              {/* Countdown Component */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 font-mono">
                  <div className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-center shadow-xs">
                    <span className="text-base font-bold text-[#36499B]">{String(timeLeft.hours).padStart(2, '0')}</span>
                    <span className="block text-[9px] text-slate-400 font-sans">HOURS</span>
                  </div>
                  <span className="font-bold text-slate-400">:</span>
                  <div className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-center shadow-xs">
                    <span className="text-base font-bold text-[#36499B]">{String(timeLeft.minutes).padStart(2, '0')}</span>
                    <span className="block text-[9px] text-slate-400 font-sans">MINS</span>
                  </div>
                  <span className="font-bold text-slate-400">:</span>
                  <div className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-center shadow-xs">
                    <span className="text-base font-bold text-[#EF4444]">{String(timeLeft.seconds).padStart(2, '0')}</span>
                    <span className="block text-[9px] text-slate-400 font-sans">SECS</span>
                  </div>
                </div>
                <button
                  onClick={() => alert('Reminder set for Season 2026 Founder Pass Drop!')}
                  className="ml-2 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#36499B] text-white hover:bg-[#2c3d80] transition-colors shadow-xs"
                >
                  Notify Me
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Tabs (Parity with Clone: Pass | Gift | Products | Crowdfunding | Orders | Members) */}
          <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto no-scrollbar">
            {[
              { id: 'pass', label: 'Pass', count: 34 },
              { id: 'gift', label: 'Gift', count: 1 },
              { id: 'products', label: 'Products', count: 90 },
              { id: 'crowdfunding', label: 'Crowdfunding' },
              { id: 'orders', label: 'Orders' },
              { id: 'members', label: 'Members', count: 249 }
            ].map(tab => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-all flex items-center gap-2 ${
                    isActive
                      ? 'border-[#36499B] text-[#36499B]'
                      : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                        isActive ? 'bg-[#36499B] text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Tab Content: PASS TAB (Core flow) */}
          {activeTab === 'pass' && (
            <div className="space-y-6">
              {/* Filter & Search Toolbar (Brief ui `Input`, `CheckBox`, `Button`) */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                {/* Search Input */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search passes by title or keyword..."
                    className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#36499B]/30 focus:border-[#36499B] transition-all bg-slate-50/50"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Filter Checkboxes and Radios */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-normal">Access:</span>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="accessFilter"
                        checked={filterType === 'all'}
                        onChange={() => setFilterType('all')}
                        className="rounded text-[#36499B] focus:ring-[#36499B]"
                      />
                      <span>All</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="accessFilter"
                        checked={filterType === 'public'}
                        onChange={() => setFilterType('public')}
                        className="rounded text-[#36499B] focus:ring-[#36499B]"
                      />
                      <span className="text-[#10B981]">Public</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="accessFilter"
                        checked={filterType === 'members-only'}
                        onChange={() => setFilterType('members-only')}
                        className="rounded text-[#36499B] focus:ring-[#36499B]"
                      />
                      <span className="text-[#7C3AED]">Members only</span>
                    </label>
                  </div>

                  <div className="h-4 w-px bg-slate-200 hidden sm:block" />

                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-normal">Price:</span>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="priceFilter"
                        checked={filterPrice === 'all'}
                        onChange={() => setFilterPrice('all')}
                        className="rounded text-[#36499B] focus:ring-[#36499B]"
                      />
                      <span>All</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="priceFilter"
                        checked={filterPrice === 'free'}
                        onChange={() => setFilterPrice('free')}
                        className="rounded text-[#36499B] focus:ring-[#36499B]"
                      />
                      <span>Free</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="priceFilter"
                        checked={filterPrice === 'paid'}
                        onChange={() => setFilterPrice('paid')}
                        className="rounded text-[#36499B] focus:ring-[#36499B]"
                      />
                      <span>Paid</span>
                    </label>
                  </div>
                </div>

                {/* Bulk Actions */}
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={selectedPassIds.length === filteredPasses.length && filteredPasses.length > 0}
                      onChange={e => handleSelectAll(e.target.checked)}
                      className="rounded text-[#36499B] focus:ring-[#36499B]"
                    />
                    <span>Select All ({selectedPassIds.length})</span>
                  </label>
                  {selectedPassIds.length > 0 && (
                    <button
                      onClick={() => alert(`Exporting ${selectedPassIds.length} selected passes...`)}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Pass Cards Grid (Original Old Card Style from Reference Clone) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredPasses.map(pass => {
                  const isSelected = selectedPassIds.includes(pass.id)
                  return (
                    <div
                      key={pass.id}
                      role="button"
                      tabIndex={0}
                      className={`itemCard transition-all duration-200 cursor-pointer rounded-xl ${
                        isSelected ? 'ring-2 ring-[#36499B]' : ''
                      }`}
                    >
                      <div className="flex flex-col w-full h-full rounded-xl bg-white gap-3 p-4 text-sm shadow border border-slate-100 hover:shadow-md transition-shadow">
                        {/* Artwork Preview (Aspect 256/343, exact clone structure) */}
                        <div className="rounded-[8px] border border-slate-200 w-full overflow-hidden aspect-[256/343] relative bg-slate-900 group">
                          <img
                            alt={pass.title}
                            draggable={false}
                            loading="lazy"
                            className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                            src={pass.imageUrl || COFFEE_IMG}
                          />
                          {/* Selection Checkbox */}
                          <div
                            className="absolute top-3 left-3 z-10"
                            onClick={e => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectPass(pass.id)}
                              className="w-4 h-4 rounded text-[#36499B] focus:ring-[#36499B] cursor-pointer bg-white shadow-xs"
                            />
                          </div>
                          {/* Access Badge */}
                          <div className="absolute bottom-4 right-3 flex flex-col items-end gap-2">
                            <span className="bg-[#00000042] backdrop-blur-xs font-medium text-white text-[12px] py-1.5 px-3.5 rounded-xl w-fit capitalize">
                              {pass.accessLevel === 'public' ? 'public' : 'Group Members only'}
                            </span>
                          </div>
                        </div>

                        {/* Title (exact clone structure) */}
                        <div
                          onClick={() => setSelectedPassForDetail(pass)}
                          className="text-center text-black min-h-5 flex-auto hover:text-[#36499B] cursor-pointer overflow-hidden pt-1"
                        >
                          <div className="w-full text-center" title={pass.title}>
                            <span className="inline-block truncate max-w-full font-medium text-[15px]">{pass.title}</span>
                          </div>
                        </div>

                        {/* Price (exact clone structure) */}
                        <div className="text-[#36499B] text-center font-medium text-[16px]">
                          <p>{pass.priceLabel}</p>
                        </div>

                        {/* Metadata Grid (exact clone structure) */}
                        <div className="border-t border-slate-100 pt-3 space-y-2">
                          <p className="grid grid-cols-2 gap-2 text-gray-600">
                            <span className="col-span-1 text-left text-[14px] text-gray-500 whitespace-nowrap">Max Supply</span>
                            <span className="col-span-1 text-left text-[14px] text-black font-normal">{pass.maxSupply}</span>
                          </p>
                          <p className="grid grid-cols-2 gap-2 text-gray-600">
                            <span className="col-span-1 text-left text-[14px] text-gray-500">Available in Store</span>
                            <span className="col-span-1 text-left text-[14px] text-black font-normal">{pass.availableStore}</span>
                          </p>
                          <p className="grid grid-cols-2 gap-2 text-gray-600">
                            <span className="col-span-1 text-left text-[14px] text-gray-500">Issued</span>
                            <span className="col-span-1 text-left text-[14px] text-black font-normal">{pass.issuedCount}</span>
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="border-t border-slate-100 pt-3 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedPassForDetail(pass)}
                            className="flex-1 font-semibold body-medium-14 py-2 border border-slate-200 px-3 bg-white text-slate-700 rounded-md text-[13px] hover:bg-slate-50 transition-colors shadow-2xs text-center"
                          >
                            More
                          </button>
                          <button
                            type="button"
                            onClick={() => setClaimedPass(pass)}
                            className="flex-1 font-semibold body-medium-14 py-2 border border-[#36499B] px-3 bg-[#36499B] text-white rounded-md text-[13px] hover:bg-[#2c3d80] transition-colors shadow-2xs text-center"
                          >
                            {pass.priceAmount === 0 ? 'Claim Free' : 'Claim Pass'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {filteredPasses.length === 0 && (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                  <Package className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                  <h4 className="text-base font-semibold text-slate-800">No passes match your filters</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Try adjusting your search keyword or toggle the Access and Price filters back to "All".
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('')
                      setFilterType('all')
                      setFilterPrice('all')
                    }}
                    className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-[#36499B] text-white hover:bg-[#2c3d80]"
                  >
                    Reset Filters
                  </button>
                </div>
              )}

              {/* Collapsible Section 1: Project Announcement BlockEditor (Brief ui `BlockEditor`) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#36499B]" />
                    <h3 className="text-base font-bold text-slate-900">Project Announcement & Guidelines</h3>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 text-[#2772F0]">BlockEditor</span>
                  </div>
                  <span className="text-xs text-slate-400">Publicly visible to all pass holders</span>
                </div>

                {/* Editor Toolbar */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 flex items-center gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setEditorBold(!editorBold)}
                      className={`p-1.5 rounded hover:bg-slate-200 transition-colors ${
                        editorBold ? 'bg-slate-200 text-[#36499B]' : 'text-slate-600'
                      }`}
                      title="Bold"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorItalic(!editorItalic)}
                      className={`p-1.5 rounded hover:bg-slate-200 transition-colors ${
                        editorItalic ? 'bg-slate-200 text-[#36499B]' : 'text-slate-600'
                      }`}
                      title="Italic"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <div className="h-4 w-px bg-slate-300 mx-1" />
                    <button
                      type="button"
                      onClick={() => setEditorText(prev => prev + '\n- New guideline point')}
                      className="p-1.5 rounded hover:bg-slate-200 text-slate-600 transition-colors"
                      title="Bullet List"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const url = prompt('Enter link URL:')
                        if (url) setEditorText(prev => prev + ` [Link](${url})`)
                      }}
                      className="p-1.5 rounded hover:bg-slate-200 text-slate-600 transition-colors"
                      title="Insert Link"
                    >
                      <LinkIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={editorText}
                    onChange={e => setEditorText(e.target.value)}
                    className={`w-full p-3.5 text-xs text-slate-800 bg-white focus:outline-none resize-y ${
                      editorBold ? 'font-bold' : ''
                    } ${editorItalic ? 'italic' : ''}`}
                    placeholder="Write project guidelines, terms of service and holder benefits..."
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() => alert('Guidelines saved!')}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#36499B] text-white hover:bg-[#2c3d80] transition-colors"
                  >
                    Save Guidelines
                  </button>
                </div>
              </div>

              {/* Collapsible Section 2: Project Asset FileUpload (Brief ui `FileUpload`) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Upload className="w-5 h-5 text-[#2772F0]" />
                    <h3 className="text-base font-bold text-slate-900">Project Documents & Brand Assets</h3>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 text-[#2772F0]">FileUpload</span>
                  </div>
                  <span className="text-xs text-slate-400">PDF, PNG, SVG up to 25MB</span>
                </div>

                {/* Dropzone */}
                <div
                  onDragOver={e => {
                    e.preventDefault()
                    setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={e => {
                    e.preventDefault()
                    setIsDragging(false)
                    if (e.dataTransfer.files.length > 0) {
                      const newFile = e.dataTransfer.files[0]
                      setFiles(prev => [
                        ...prev,
                        { name: newFile.name, size: `${(newFile.size / (1024 * 1024)).toFixed(1)} MB`, status: 'ready' }
                      ])
                    }
                  }}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                    isDragging
                      ? 'border-[#2772F0] bg-blue-50/50'
                      : 'border-slate-300 hover:border-[#2772F0] hover:bg-slate-50/50'
                  }`}
                  onClick={() => {
                    const input = document.createElement('input')
                    input.type = 'file'
                    input.onchange = (e: any) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0]
                        setFiles(prev => [
                          ...prev,
                          { name: file.name, size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`, status: 'ready' }
                        ])
                      }
                    }
                    input.click()
                  }}
                >
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-700">
                    Click to browse or drag and drop files here
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">Pass certificates, contract agreements, vector emblems</p>
                </div>

                {/* Uploaded Files List */}
                <div className="space-y-2">
                  {files.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-4 h-4 text-[#36499B]" />
                        <div>
                          <div className="font-semibold text-slate-800">{file.name}</div>
                          <div className="text-[10px] text-slate-400">{file.size}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700">
                          Uploaded
                        </span>
                        <button
                          onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
                          className="p-1 text-slate-400 hover:text-[#EF4444] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* OTHER TABS: Fallback full views */}
          {activeTab !== 'pass' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 capitalize">{activeTab} Section</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Manage {activeTab} inventory and settings for Project 2026.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('pass')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#36499B] text-white hover:bg-[#2c3d80] transition-colors"
              >
                Back to Pass Tab
              </button>
            </div>
          )}
        </main>

        {/* Modal 1: Edit Project Modal (LabModal) */}
        {isEditProjectOpen && (
          <LabModal
            open={isEditProjectOpen}
            onClose={() => setIsEditProjectOpen(false)}
            title="Edit Project"
          >
            <div className="p-6 space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Project Name</label>
                    <input
                      type="text"
                      value={projectName}
                      onChange={e => setProjectName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#36499B]/30"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Introduction Paragraph</label>
                    <textarea
                      rows={3}
                      value={projectIntro}
                      onChange={e => setProjectIntro(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#36499B]/30"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Project Avatar Initial</label>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#36499B] text-white flex items-center justify-center text-lg font-bold">
                        {projectName.slice(0, 2).toUpperCase() || '26'}
                      </div>
                      <button
                        type="button"
                        onClick={() => alert('Select a new emblem file')}
                        className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50"
                      >
                        Change Icon Image
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setIsEditProjectOpen(false)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setIsEditProjectOpen(false)
                      alert('Project details saved!')
                    }}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#36499B] text-white hover:bg-[#2c3d80]"
                  >
                    Save Changes
                  </button>
                </div>
          </LabModal>
        )}

        {/* Modal 2: Pass Details Modal (LabModal) */}
        {selectedPassForDetail && (
          <LabModal
            open={!!selectedPassForDetail}
            onClose={() => setSelectedPassForDetail(null)}
            title={selectedPassForDetail.title}
          >
            <div className="p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-500">Access Level</span>
                <span className="font-bold text-[#36499B] uppercase">
                  {selectedPassForDetail.accessLevel}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-500">Price</span>
                <span className="font-bold text-slate-900">{selectedPassForDetail.priceLabel}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-500">Issued</span>
                <span className="font-bold text-emerald-600">{selectedPassForDetail.issuedCount} passes</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-500">Rating</span>
                <div className="flex items-center gap-1 text-[#F59E0B]">
                  <Star className="w-3.5 h-3.5 fill-[#F59E0B]" />
                  <span className="font-bold text-slate-800">{selectedPassForDetail.rating}</span>
                  <span className="text-slate-400">({selectedPassForDetail.reviewCount})</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedPassForDetail(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-white"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const p = selectedPassForDetail
                  setSelectedPassForDetail(null)
                  setClaimedPass(p)
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#36499B] text-white hover:bg-[#2c3d80] flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Claim This Pass</span>
              </button>
            </div>
          </LabModal>
        )}

        {/* Modal 3: Issue New Pass Modal (LabModal) */}
        {isNewPassOpen && (
          <LabModal
            open={isNewPassOpen}
            onClose={() => setIsNewPassOpen(false)}
            title="Issue New Pass"
          >
            <div className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pass Name</label>
                <input
                  type="text"
                  placeholder="e.g. VIP Backstage Pass"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#36499B]/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Price (JPY)</label>
                  <input
                    type="number"
                    placeholder="0 for Free"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#36499B]/30"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Max Supply</label>
                  <input
                    type="text"
                    placeholder="Leave blank for No Limit"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#36499B]/30"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsNewPassOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-white"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setIsNewPassOpen(false)
                  alert('Pass created successfully!')
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#36499B] text-white hover:bg-[#2c3d80]"
              >
                Create Pass
              </button>
            </div>
          </LabModal>
        )}

        {/* Modal 4: Claim Pass Success Modal (Intent: làm một popup thông báo claim thẻ pass thành công) */}
        {claimedPass && (
          <LabModal
            open={!!claimedPass}
            onClose={() => setClaimedPass(null)}
            title="Claim Pass Successful!"
          >
            <div className="p-6 text-center space-y-5">
              <div className="relative inline-block">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#10B981] flex items-center justify-center mx-auto ring-8 ring-emerald-50/50">
                  <CheckCircle2 className="w-10 h-10 stroke-[2.2]" />
                </div>
                <Sparkles className="w-5 h-5 text-[#F59E0B] absolute -top-1 -right-1 animate-bounce" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-slate-900">
                  Claimed {claimedPass.title} Successfully!
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Your digital membership pass has been minted and added to your community profile wallet.
                </p>
              </div>

              {/* Minted card preview */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-4 text-left">
                <img
                  src={claimedPass.imageUrl || COFFEE_IMG}
                  alt={claimedPass.title}
                  className="w-14 h-20 object-cover rounded-lg border border-slate-200"
                />
                <div className="flex-1 space-y-1 text-xs">
                  <div className="text-[10px] font-bold text-[#10B981] uppercase tracking-wider">
                    TOKEN ID: #9842
                  </div>
                  <div className="font-bold text-slate-900">{claimedPass.title}</div>
                  <div className="text-slate-500 text-[11px]">
                    Access: {claimedPass.accessLevel === 'public' ? 'Public' : 'Members Only'}
                  </div>
                  <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    Active in Wallet
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setClaimedPass(null)
                    alert('Navigating to your member wallet...')
                  }}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-[#36499B] hover:bg-[#2c3d80] transition-colors"
                >
                  View in My Wallet
                </button>
                <button
                  type="button"
                  onClick={() => setClaimedPass(null)}
                  className="px-4 py-2.5 rounded-xl font-semibold text-xs text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </LabModal>
        )}
      </div>
    </ScalablyUIProvider>
  )
}
