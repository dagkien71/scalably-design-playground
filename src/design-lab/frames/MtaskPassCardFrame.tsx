import { useState } from 'react'
import { Badge, Button, ScalablyUIProvider, WalletIcon } from '@scalably/ui'
import { LabComponentStage } from '../LabComponentStage'
import { useLabLocale } from '../labLocale'

/**
 * Lab multitask demo B — isolated pass card (components lane).
 */
export default function MtaskPassCardFrame() {
  const { locale } = useLabLocale()
  const ja = locale === 'ja'
  const [copied, setCopied] = useState(false)

  return (
    <ScalablyUIProvider>
      <LabComponentStage width={{ mobile: 360, tablet: 400, desktop: 400 }}>
        <div
          className="bg-white border border-[#E6E8EC] rounded-lg shadow-[0_4px_16px_rgba(3,7,18,0.06)] px-3 py-3"
          style={{ fontFamily: ja ? '"Noto Sans JP", sans-serif' : 'Poppins, sans-serif' }}
        >
          <div className="flex items-center justify-between gap-2 mb-3 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="shrink-0 w-9 h-9 rounded-md bg-[#36499B] text-white flex items-center justify-center">
                <WalletIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[15px] font-medium truncate text-[#232323]">
                  {ja ? 'メンバーパス' : 'Member Pass'}
                </h1>
                <p className="text-[11px] text-[#777E90] truncate">
                  {ja ? 'ラボ・並列ジョブ B' : 'Lab · Parallel job B'}
                </p>
              </div>
            </div>
            <Badge className="shrink-0 rounded text-[11px] font-medium bg-[#E8F8EE] text-[#22BC4D] border-0">
              {ja ? '有効' : 'Active'}
            </Badge>
          </div>

          <div className="divide-y divide-[#E6E8EC] border border-[#E6E8EC] rounded-lg overflow-hidden">
            <div className="flex justify-between gap-3 px-2.5 py-2.5">
              <span className="text-[12px] text-[#777E90] shrink-0">{ja ? 'ティア' : 'Tier'}</span>
              <span className="text-[13px] font-medium text-right min-w-0 truncate text-[#232323]">
                VIP Gold
              </span>
            </div>
            <div className="flex justify-between gap-3 px-2.5 py-2.5">
              <span className="text-[12px] text-[#777E90] shrink-0">{ja ? 'パスID' : 'Pass ID'}</span>
              <span className="text-[13px] font-medium text-right min-w-0 truncate break-all text-[#232323]">
                SC-MTASK-B-0042
              </span>
            </div>
            <div className="flex justify-between gap-3 px-2.5 py-2.5">
              <span className="text-[12px] text-[#777E90] shrink-0">{ja ? '有効期限' : 'Expires'}</span>
              <span className="text-[13px] font-medium text-right min-w-0 truncate text-[#232323]">
                2026-12-31
              </span>
            </div>
          </div>

          <div className="pt-3 flex flex-col gap-2">
            <Button
              variant="default"
              className="w-full rounded-md font-medium text-[13px]"
              onClick={() => {
                void navigator.clipboard?.writeText('SC-MTASK-B-0042')
                setCopied(true)
                window.setTimeout(() => setCopied(false), 1600)
              }}
            >
              {copied ? (ja ? 'コピー済み' : 'Copied') : ja ? 'IDをコピー' : 'Copy Pass ID'}
            </Button>
            <Button
              variant="outline"
              className="w-full rounded-md font-medium text-[13px] !border-[#E6E8EC]"
            >
              {ja ? '詳細' : 'Details'}
            </Button>
          </div>
        </div>
      </LabComponentStage>
    </ScalablyUIProvider>
  )
}
