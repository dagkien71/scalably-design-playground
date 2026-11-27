import { useState } from 'react'
import { Badge, Button, CheckIcon, ScalablyUIProvider } from '@scalably/ui'
import { LabComponentStage } from '../LabComponentStage'
import { useLabLocale } from '../labLocale'

/**
 * Lab multitask demo A — isolated claim toast (components lane).
 */
export default function MtaskClaimToastFrame() {
  const { locale } = useLabLocale()
  const ja = locale === 'ja'
  const [claimed, setClaimed] = useState(false)

  return (
    <ScalablyUIProvider>
      <LabComponentStage width={{ mobile: 340, tablet: 380, desktop: 380 }}>
        <div
          className="bg-white border border-[#E6E8EC] rounded-lg shadow-[0_4px_16px_rgba(3,7,18,0.06)] px-3 py-3"
          style={{ fontFamily: ja ? '"Noto Sans JP", sans-serif' : 'Poppins, sans-serif' }}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="shrink-0 w-9 h-9 rounded-md bg-[#E1EAF8] text-[#36499B] flex items-center justify-center">
              <CheckIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <h1 className="text-[15px] font-medium truncate text-[#232323]">
                  {ja ? 'パスを受け取りました' : 'Pass Claimed'}
                </h1>
                <Badge className="rounded text-[11px] font-medium bg-[#E1EAF8] text-[#36499B] border-0">
                  {ja ? 'ラボ・並列' : 'Lab · Parallel A'}
                </Badge>
              </div>
              <p className="text-[12px] text-[#777E90] leading-relaxed">
                {ja
                  ? 'Multitask Lab ジョブ A。スケルトン → 実フレームの検証用です。'
                  : 'Lab multitask job A — skeleton → real frame proof.'}
              </p>
              <div className="pt-1.5 flex flex-col gap-2">
                <Button
                  variant="default"
                  className="w-full rounded-md font-medium text-[13px]"
                  onClick={() => setClaimed(true)}
                >
                  {claimed ? (ja ? '完了' : 'Done') : ja ? '受け取る' : 'Claim Pass'}
                </Button>
                <Button
                  variant="outline"
                  className="w-full rounded-md font-medium text-[13px] !border-[#E6E8EC]"
                  onClick={() => setClaimed(false)}
                >
                  {ja ? 'リセット' : 'Reset'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </LabComponentStage>
    </ScalablyUIProvider>
  )
}
