import React, { useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { LabComponentStage } from '../LabComponentStage'

export default function FigmaCompButtonPrimaryFrame() {
  const [clicked, setClicked] = useState(false)

  return (
    <LabComponentStage width={{ mobile: 320, tablet: 360, desktop: 380 }}>
      <div className="bg-white border border-[#E6E8EC] rounded-lg p-5 flex flex-col items-center justify-center gap-3">
        <div
          data-figma-component="Scalably / Button / Primary"
          data-figma-label="Primary Action"
        >
          <button
            type="button"
            onClick={() => {
              setClicked(true)
              window.setTimeout(() => setClicked(false), 1200)
            }}
            style={{
              width: 140,
              height: 36,
              backgroundColor: '#7879F1',
              color: '#FFFFFF',
              borderRadius: 6,
              padding: '8px 14px',
              gap: 6,
              fontSize: 13,
              fontWeight: 500
            }}
            className="inline-flex items-center justify-center whitespace-nowrap cursor-pointer transition hover:brightness-95 active:scale-[0.99]"
          >
            {clicked ? (
              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
            ) : (
              <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            )}
            <span>{clicked ? 'Triggered!' : 'Primary Action'}</span>
          </button>
        </div>

        <div className="text-[11px] text-[#7D848F] font-mono">
          bg #7879F1 · 140×36 · r 6px · pad 8×14
        </div>
      </div>
    </LabComponentStage>
  )
}
