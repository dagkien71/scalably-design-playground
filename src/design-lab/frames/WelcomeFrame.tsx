import React from 'react'

/** Empty starter artboard — AI / designer adds new frames beside this, never edits cloned-pages. */
export default function WelcomeFrame() {
  return (
    <div className="min-h-full flex flex-col items-center justify-center px-8 py-16 text-center">
      <p
        className="text-[11px] font-semibold tracking-[0.14em] uppercase mb-3"
        style={{ color: 'var(--lab-primary)' }}
      >
        Design Lab
      </p>
      <h1 className="lab-title mb-2" style={{ fontSize: 28 }}>
        New UI lives here
      </h1>
      <p className="lab-body max-w-md mb-8">
        Prompt AI to add a frame under <code className="text-[12px]">src/design-lab/frames/</code>.
        Reference clones stay frozen — Lab never writes into <code className="text-[12px]">cloned-pages/</code>.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button type="button" className="lab-btn-primary">
          Primary · Scalably blue
        </button>
        <button type="button" className="lab-btn-secondary">
          Secondary soft
        </button>
      </div>
      <div className="lab-card mt-10 max-w-sm w-full text-left p-5">
        <p className="lab-title mb-1" style={{ fontSize: 16 }}>
          Prompt tip
        </p>
        <p className="lab-body">
          “Tạo frame Checkout v2 trong Design Lab, dùng tokens Scalably, so với auth-community-checkout.”
        </p>
      </div>
    </div>
  )
}
