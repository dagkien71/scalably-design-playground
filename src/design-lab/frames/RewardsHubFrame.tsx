import React, { useState } from 'react'
import {
  Button,
  Badge,
  StatusBadge,
  Input,
  SearchInput,
  Avatar,
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  CopyIcon,
  CheckIcon,
  XIcon,
  TelegramIcon,
  DiscordIcon,
  LineIcon,
  ArrowUpRightIcon,
  WalletIcon
} from '@scalably/ui'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'

interface Referral {
  id: string
  name: string
  avatar: string
  date: string
  tier: string
  status: 'active' | 'pending' | 'completed'
  reward: string
}

const MOCK_REFERRALS: Referral[] = [
  {
    id: 'ref-1',
    name: 'Kenji Takahashi',
    avatar: 'KT',
    date: '2026/03/18',
    tier: 'VIP Trader',
    status: 'active',
    reward: '¥12,500'
  },
  {
    id: 'ref-2',
    name: 'Elena Rostova',
    avatar: 'ER',
    date: '2026/03/17',
    tier: 'Pro Member',
    status: 'completed',
    reward: '¥8,000'
  },
  {
    id: 'ref-3',
    name: 'Hiroshi Sato',
    avatar: 'HS',
    date: '2026/03/15',
    tier: 'Community Lead',
    status: 'active',
    reward: '¥15,000'
  },
  {
    id: 'ref-4',
    name: 'Sarah Jenkins',
    avatar: 'SJ',
    date: '2026/03/12',
    tier: 'Standard',
    status: 'pending',
    reward: '¥4,500'
  }
]

interface RewardItem {
  id: string
  title: string
  titleJa: string
  category: string
  amount: string
  condition: string
  progress: number
  claimed: boolean
}

const MOCK_REWARDS: RewardItem[] = [
  {
    id: 'rw-1',
    title: 'Tier 3 Referral Milestone',
    titleJa: '紹介マイルストーン達成ボーナス',
    category: 'Milestone',
    amount: '¥25,000',
    condition: '10人以上のアクティブユーザーを招待',
    progress: 100,
    claimed: false
  },
  {
    id: 'rw-2',
    title: 'Community Ambassador Grant',
    titleJa: 'コミュニティアンバサダー報酬',
    category: 'Special Bonus',
    amount: '¥40,000',
    condition: 'コミュニティ取引高 ¥5,000,000 達成',
    progress: 100,
    claimed: false
  },
  {
    id: 'rw-3',
    title: 'Weekly Quest Sprint',
    titleJa: '週間クエストスプリント',
    category: 'Weekly Quest',
    amount: '¥7,500',
    condition: '今週3人の新規登録を完了',
    progress: 66,
    claimed: false
  }
]

export default function RewardsHubFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()

  // State
  const [activeTab, setActiveTab] = useState<'rewards' | 'referrals' | 'missions'>('rewards')
  const [copied, setCopied] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedReward, setSelectedReward] = useState<RewardItem | null>(null)
  const [claimSuccess, setClaimSuccess] = useState(false)
  const [rewardsList, setRewardsList] = useState<RewardItem[]>(MOCK_REWARDS)

  const referralCode = 'https://scalably.com/join?ref=SC-8921X'

  const handleCopy = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2400)
  }

  const handleClaim = (reward: RewardItem) => {
    setSelectedReward(reward)
    setClaimSuccess(false)
  }

  const handleConfirmClaim = () => {
    if (!selectedReward) return
    setRewardsList(prev =>
      prev.map(r => (r.id === selectedReward.id ? { ...r, claimed: true } : r))
    )
    setClaimSuccess(true)
    setTimeout(() => {
      setSelectedReward(null)
      setClaimSuccess(false)
    }, 1500)
  }

  const filteredReferrals = MOCK_REFERRALS.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.tier.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif]"
      style={{ boxSizing: 'border-box' }}
    >
      {/* Top Header */}
      <header className="border-b border-[#E6E8EC] bg-white sticky top-0 z-10">
        <div className={`mx-auto w-full ${isMobile ? 'px-3 py-3' : isTablet ? 'px-5 py-4' : 'px-8 py-4.5 max-w-7xl'} flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#36499B] text-white flex items-center justify-center font-medium text-sm shadow-sm">
              <WalletIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[17px] font-semibold text-[#232323] leading-tight m-0">
                  リワード＆紹介センター
                </h1>
                <span className="text-[11px] font-normal text-[#777E90] hidden sm:inline">
                  Rewards & Referral Hub
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#E1EAF8] text-[#36499B]">
                  Tier 3 Gold
                </span>
              </div>
              <p className="text-[12px] font-normal text-[#777E90] m-0 mt-0.5">
                招待した友達のアクティビティに応じてリワードを獲得できます
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="default"
              size={isMobile ? 'sm' : 'md'}
              onClick={() => handleClaim(rewardsList[0])}
              className="bg-[#36499B] text-white font-medium hover:bg-[#2E3E84] rounded-md transition-colors text-xs"
            >
              今すぐリワード受取
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className={`mx-auto w-full ${isMobile ? 'px-3 py-3 space-y-3' : isTablet ? 'px-5 py-5 space-y-4' : 'px-8 py-6 space-y-5 max-w-7xl'}`}>
        
        {/* Unified Flat Metric Bar (Zero Container Fatigue - divide-x) */}
        <section className="bg-white border border-[#E6E8EC] rounded-lg shadow-sm overflow-hidden">
          <div className={`grid ${isMobile ? 'grid-cols-2 divide-y divide-x-0' : 'grid-cols-4 divide-x'} divide-[#E6E8EC]`}>
            <div className="p-4 sm:p-4.5">
              <span className="text-[11px] font-medium text-[#777E90] uppercase tracking-wider block">
                累計獲得リワード
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-[20px] font-semibold text-[#232323] tracking-tight">
                  ¥128,500
                </span>
                <span className="text-[11px] font-medium text-[#22BC4D] flex items-center">
                  +14.2%
                </span>
              </div>
              <span className="text-[11px] font-normal text-[#777E90] mt-0.5 block">
                先月比: +¥16,200
              </span>
            </div>

            <div className="p-4 sm:p-4.5">
              <span className="text-[11px] font-medium text-[#777E90] uppercase tracking-wider block">
                未請求のリワード
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-[20px] font-semibold text-[#2772F0] tracking-tight">
                  ¥65,000
                </span>
                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-[#E1EAF8] text-[#36499B]">
                  2件受取可能
                </span>
              </div>
              <span className="text-[11px] font-normal text-[#777E90] mt-0.5 block">
                次回支払日: 2026/03/25
              </span>
            </div>

            <div className="p-4 sm:p-4.5">
              <span className="text-[11px] font-medium text-[#777E90] uppercase tracking-wider block">
                総招待人数
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-[20px] font-semibold text-[#232323] tracking-tight">
                  38 人
                </span>
                <span className="text-[11px] font-normal text-[#777E90]">
                  (アクティブ 32人)
                </span>
              </div>
              <span className="text-[11px] font-normal text-[#777E90] mt-0.5 block">
                成約率: 84.2%
              </span>
            </div>

            <div className="p-4 sm:p-4.5">
              <span className="text-[11px] font-medium text-[#777E90] uppercase tracking-wider block">
                現在のステータス
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-[17px] font-semibold text-[#36499B] tracking-tight">
                  Gold Partner
                </span>
                <span className="text-[11px] font-medium text-[#777E90]">
                  (25%還元)
                </span>
              </div>
              <span className="text-[11px] font-normal text-[#777E90] mt-0.5 block">
                次Tierまであと 12 人
              </span>
            </div>
          </div>
        </section>

        {/* Share Referral Link Panel */}
        <section className="bg-white border border-[#E6E8EC] rounded-lg p-4 sm:p-5 shadow-sm">
          <div className={`flex ${isMobile ? 'flex-col gap-3' : 'items-center justify-between gap-4'}`}>
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold text-[#232323] m-0 flex items-center gap-2">
                あなたの紹介リンク
                <Badge variant="outline" className="text-[10px] font-medium text-[#2772F0] border-[#2772F0]/30 py-0 px-1.5">
                  有効
                </Badge>
              </h2>
              <p className="text-[12px] font-normal text-[#777E90] m-0">
                友達がこのリンクから登録すると、取引手数料の25%が恒久的にあなたに還元されます
              </p>
            </div>

            <div className={`flex items-center gap-2 ${isMobile ? 'w-full' : 'w-auto'}`}>
              <div className="relative flex-1 sm:w-80">
                <Input
                  readOnly
                  value={referralCode}
                  className="text-xs bg-[#F8FAFF] border-[#E6E8EC] text-[#232323] pr-20 font-mono select-all rounded-md"
                />
              </div>
              <Button
                variant={copied ? 'secondary' : 'default'}
                size="sm"
                onClick={handleCopy}
                className={`font-medium text-xs rounded-md whitespace-nowrap transition-all ${
                  copied
                    ? 'bg-[#22BC4D] text-white hover:bg-[#1fa844]'
                    : 'bg-[#36499B] text-white hover:bg-[#2E3E84]'
                }`}
              >
                {copied ? (
                  <>
                    <CheckIcon className="w-3.5 h-3.5 mr-1" />
                    コピー完了!
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-3.5 h-3.5 mr-1" />
                    リンクをコピー
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#E6E8EC] flex items-center justify-between flex-wrap gap-2">
            <span className="text-[11px] font-medium text-[#777E90]">
              クイックシェア:
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs text-[#777E90] hover:text-[#232323] rounded-md border-[#E6E8EC]">
                <XIcon className="w-3.5 h-3.5 mr-1 text-black" />
                X (Twitter)
              </Button>
              <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs text-[#777E90] hover:text-[#2772F0] rounded-md border-[#E6E8EC]">
                <TelegramIcon className="w-3.5 h-3.5 mr-1 text-[#2772F0]" />
                Telegram
              </Button>
              <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs text-[#777E90] hover:text-[#5865F2] rounded-md border-[#E6E8EC]">
                <DiscordIcon className="w-3.5 h-3.5 mr-1 text-[#5865F2]" />
                Discord
              </Button>
              <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs text-[#777E90] hover:text-[#06C755] rounded-md border-[#E6E8EC]">
                <LineIcon className="w-3.5 h-3.5 mr-1 text-[#06C755]" />
                LINE
              </Button>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="border-b border-[#E6E8EC] flex items-center justify-between">
          <div className="flex gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab('rewards')}
              className={`h-8 px-3 text-[13px] font-medium border-b-2 rounded-none transition-colors ${
                activeTab === 'rewards'
                  ? 'border-b-[#36499B] text-[#36499B] border-t-0 border-x-0'
                  : 'border-transparent text-[#777E90] hover:text-[#232323] border-t-0 border-x-0'
              }`}
            >
              利用可能なリワード ({rewardsList.filter(r => !r.claimed).length})
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab('referrals')}
              className={`h-8 px-3 text-[13px] font-medium border-b-2 rounded-none transition-colors ${
                activeTab === 'referrals'
                  ? 'border-b-[#36499B] text-[#36499B] border-t-0 border-x-0'
                  : 'border-transparent text-[#777E90] hover:text-[#232323] border-t-0 border-x-0'
              }`}
            >
              紹介履歴 ({MOCK_REFERRALS.length}名)
            </Button>
          </div>

          {activeTab === 'referrals' && !isMobile && (
            <div className="pb-2">
              <SearchInput
                placeholder="友達の名前・Tierで検索..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="w-56 h-8 text-xs rounded-md"
              />
            </div>
          )}
        </div>

        {/* TAB 1: Rewards Grid */}
        {activeTab === 'rewards' && (
          <div className="space-y-3">
            <div className={`grid ${isMobile ? 'grid-cols-1 gap-2.5' : isTablet ? 'grid-cols-2 gap-3.5' : 'grid-cols-3 gap-4'}`}>
              {rewardsList.map((rw) => (
                <div
                  key={rw.id}
                  className="bg-white border border-[#E6E8EC] rounded-lg p-4 shadow-sm flex flex-col justify-between hover:border-[#36499B]/40 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[#F2F6FC] text-[#36499B]">
                        {rw.category}
                      </span>
                      {rw.claimed ? (
                        <StatusBadge status="completed" label="請求済" className="text-[10px]" />
                      ) : rw.progress === 100 ? (
                        <StatusBadge status="active" label="受取可能" className="text-[10px]" />
                      ) : (
                        <span className="text-[11px] font-normal text-[#777E90]">
                          進捗 {rw.progress}%
                        </span>
                      )}
                    </div>

                    <h3 className="text-[14px] font-semibold text-[#232323] m-0 mb-1 leading-snug">
                      {rw.titleJa}
                    </h3>
                    <p className="text-[11px] font-normal text-[#777E90] m-0 mb-3">
                      {rw.condition}
                    </p>

                    <div className="w-full bg-[#E6E8EC] h-1.5 rounded-full overflow-hidden mb-3">
                      <div
                        className="bg-[#36499B] h-full rounded-full transition-all duration-300"
                        style={{ width: `${rw.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-normal text-[#777E90] block">
                        報酬額
                      </span>
                      <span className="text-[17px] font-semibold text-[#36499B]">
                        {rw.amount}
                      </span>
                    </div>

                    <Button
                      variant={rw.claimed ? 'outline' : 'default'}
                      size="sm"
                      disabled={rw.claimed || rw.progress < 100}
                      onClick={() => handleClaim(rw)}
                      className={`text-xs font-medium rounded-md ${
                        rw.claimed
                          ? 'border-[#E6E8EC] text-[#777E90] cursor-not-allowed'
                          : rw.progress === 100
                          ? 'bg-[#36499B] text-white hover:bg-[#2E3E84]'
                          : 'bg-[#E6E8EC] text-[#777E90] cursor-not-allowed'
                      }`}
                    >
                      {rw.claimed ? '受取完了' : '報酬を受け取る'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Referral History Table */}
        {activeTab === 'referrals' && (
          <div className="bg-white border border-[#E6E8EC] rounded-lg shadow-sm overflow-hidden">
            {isMobile && (
              <div className="p-3 border-b border-[#E6E8EC]">
                <SearchInput
                  placeholder="友達の名前・Tierで検索..."
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="w-full h-8 text-xs rounded-md"
                />
              </div>
            )}

            <Table>
              <TableHeader>
                <TableRow className="bg-[#F8FAFF] border-b border-[#E6E8EC]">
                  <TableHead className="text-[11px] font-medium text-[#777E90] py-2.5 px-4">友達 / ユーザー</TableHead>
                  <TableHead className="text-[11px] font-medium text-[#777E90] py-2.5 px-3">登録日</TableHead>
                  <TableHead className="text-[11px] font-medium text-[#777E90] py-2.5 px-3">会員Tier</TableHead>
                  <TableHead className="text-[11px] font-medium text-[#777E90] py-2.5 px-3">状態</TableHead>
                  <TableHead className="text-[11px] font-medium text-[#777E90] py-2.5 px-4 text-right">獲得リワード</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-[#E6E8EC]">
                {filteredReferrals.map((refItem) => (
                  <TableRow key={refItem.id} className="hover:bg-[#F8FAFF] transition-colors">
                    <TableCell className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="w-7 h-7 rounded-full bg-[#E1EAF8] text-[#36499B] font-medium text-xs flex items-center justify-center">
                          {refItem.avatar}
                        </Avatar>
                        <div>
                          <span className="text-[13px] font-medium text-[#232323] block leading-tight">
                            {refItem.name}
                          </span>
                          <span className="text-[11px] font-normal text-[#777E90]">
                            ID: {refItem.id}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-3 text-[12px] font-normal text-[#777E90]">
                      {refItem.date}
                    </TableCell>
                    <TableCell className="py-3 px-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[#F2F6FC] text-[#2772F0]">
                        {refItem.tier}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 px-3">
                      <StatusBadge
                        status={refItem.status}
                        label={refItem.status === 'active' ? 'アクティブ' : refItem.status === 'completed' ? '完了' : '承認待ち'}
                        className="text-[10px]"
                      />
                    </TableCell>
                    <TableCell className="py-3 px-4 text-right">
                      <span className="text-[13px] font-semibold text-[#232323]">
                        {refItem.reward}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </main>

      {/* Claim Reward LabModal */}
      <LabModal
        isOpen={!!selectedReward}
        onClose={() => setSelectedReward(null)}
        title="リワード受取確認"
        className="max-w-md"
      >
        {selectedReward && (
          <div className="space-y-4">
            <div className="p-3.5 bg-[#F8FAFF] border border-[#E6E8EC] rounded-lg">
              <span className="text-[10px] font-medium text-[#777E90] uppercase tracking-wider block">
                {selectedReward.category}
              </span>
              <h4 className="text-[15px] font-semibold text-[#232323] m-0 mt-0.5">
                {selectedReward.titleJa}
              </h4>
              <p className="text-[12px] font-normal text-[#777E90] m-0 mt-1">
                {selectedReward.condition}
              </p>

              <div className="mt-3 pt-3 border-t border-[#E6E8EC] flex items-center justify-between">
                <span className="text-[12px] font-normal text-[#232323]">
                  受取予定リワード:
                </span>
                <span className="text-[18px] font-semibold text-[#36499B]">
                  {selectedReward.amount}
                </span>
              </div>
            </div>

            <p className="text-[12px] font-normal text-[#777E90] m-0 leading-relaxed">
              受取を確定すると、登録済みのウォレット残高に即座に反映されます。
            </p>

            {claimSuccess && (
              <div className="p-2.5 bg-[#22BC4D]/10 border border-[#22BC4D]/30 rounded-md text-[#22BC4D] text-xs font-medium flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-[#22BC4D]" />
                リワードの受取が完了しました！残高に反映されました。
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedReward(null)}
                className="text-xs rounded-md border-[#E6E8EC] text-[#777E90]"
              >
                キャンセル
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={handleConfirmClaim}
                disabled={claimSuccess}
                className="bg-[#36499B] text-white hover:bg-[#2E3E84] text-xs font-medium rounded-md px-4"
              >
                {claimSuccess ? '処理完了' : '確認して受け取る'}
              </Button>
            </div>
          </div>
        )}
      </LabModal>
    </div>
  )
}
