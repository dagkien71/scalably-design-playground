import React from 'react'

/** Living sample of Scalably tokens — use as style reference when prompting new frames. */
export default function TokensShowcaseFrame() {
  const swatches = [
    { name: 'primary', varName: '--lab-primary' },
    { name: 'primary-soft', varName: '--lab-primary-soft' },
    { name: 'bg', varName: '--lab-bg' },
    { name: 'success', varName: '--lab-success' },
    { name: 'danger', varName: '--lab-danger' },
    { name: 'alert', varName: '--lab-alert' },
    { name: 'link', varName: '--lab-link' },
    { name: 'border', varName: '--lab-border' }
  ]

  return (
    <div className="min-h-full px-8 py-10 max-w-3xl mx-auto">
      <h1 className="lab-title mb-1">Scalably tokens</h1>
      <p className="lab-body mb-8">Brand DNA for new Lab frames — keep new UI on these values.</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
        {swatches.map((s) => (
          <div key={s.name} className="lab-card overflow-hidden">
            <div className="h-16" style={{ background: `var(${s.varName})` }} />
            <div className="px-3 py-2">
              <p className="text-[12px] font-medium" style={{ color: 'var(--lab-text)' }}>
                {s.name}
              </p>
              <p className="text-[11px]" style={{ color: 'var(--lab-text-muted)' }}>
                {s.varName}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="lab-card p-5 mb-6">
        <p className="lab-title mb-3" style={{ fontSize: 16 }}>
          Pass card pattern
        </p>
        <div className="flex gap-4 items-start">
          <div
            className="w-[120px] h-[160px] rounded-[10px] shrink-0"
            style={{ background: 'linear-gradient(160deg, #36499b 0%, #5983d8 100%)' }}
          />
          <div className="min-w-0">
            <p className="lab-title mb-1" style={{ fontSize: 16 }}>
              Member Pass
            </p>
            <p className="lab-body mb-4">Typography + spacing theo membership web (Poppins, −0.02em).</p>
            <div className="flex gap-2">
              <button type="button" className="lab-btn-primary">
                Get Now
              </button>
              <button type="button" className="lab-btn-secondary">
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="lab-body text-[12px]">
        Source of truth: DESIGN_SYSTEM.md · do not use purple-on-white or cream+serif defaults.
      </p>
    </div>
  )
}
