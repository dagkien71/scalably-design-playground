import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { useArtboardDevice } from './useArtboardDevice'

export type LabComponentWidth = number | { mobile?: number; tablet?: number; desktop?: number }

export type LabComponentStageProps = {
  children: ReactNode
  /**
   * Intrinsic component width (px). Device presets only change THIS shell —
   * the outer stage always fills the (desktop) artboard and centers the component.
   * Default: mobile 360 · tablet 420 · desktop 420
   */
  width?: LabComponentWidth
  /** Extra class on the fixed-width component shell */
  className?: string
  /** Stage canvas background */
  canvasClassName?: string
}

function resolveWidth(
  width: LabComponentWidth | undefined,
  device: 'mobile' | 'tablet' | 'desktop'
): number {
  const defaults = { mobile: 360, tablet: 420, desktop: 420 }
  if (typeof width === 'number') return width
  if (!width) return defaults[device]
  return width[device] ?? defaults[device]
}

function readPreviewDevice(el: HTMLElement | null): 'mobile' | 'tablet' | 'desktop' | null {
  const host = el?.closest('[data-lab-preview-device]') as HTMLElement | null
  const v = host?.getAttribute('data-lab-preview-device')
  if (v === 'mobile' || v === 'tablet' || v === 'desktop') return v
  return null
}

/**
 * Stage for Brief flow `ui-component` / group `components`.
 *
 * Rules (designer):
 * 1. Outer canvas = artboard width (prefer Desktop ~1280) — NOT a fake full app page.
 * 2. Mobile / Tablet / Desktop presets only resize the INNER component shell.
 * 3. Component keeps a standard fixed width — never stretch `w-full` to the artboard.
 * 4. Short components: no page scroll (`h-full` + center; scroll only when taller than artboard).
 * 5. Stage padding moderate (`px-3…5` / `py-4…5`) — not sparse, not cramped.
 */
export function LabComponentStage({
  children,
  width,
  className = '',
  canvasClassName = ''
}: LabComponentStageProps) {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const measured: 'mobile' | 'tablet' | 'desktop' = isMobile
    ? 'mobile'
    : isTablet
      ? 'tablet'
      : 'desktop'

  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop' | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const sync = () => setPreviewDevice(readPreviewDevice(el))
    sync()

    const host = el.closest('[data-lab-preview-device]')
    const mo = host
      ? new MutationObserver(sync)
      : null
    if (host && mo) {
      mo.observe(host, { attributes: true, attributeFilter: ['data-lab-preview-device'] })
    }
    window.addEventListener('scalably-lab-preview-device', sync)
    return () => {
      mo?.disconnect()
      window.removeEventListener('scalably-lab-preview-device', sync)
    }
  }, [containerRef])

  // Prefer Studio toolbar preview device (artboard stays Desktop); fall back to measured width
  const device = previewDevice ?? measured
  const shellWidth = resolveWidth(width, device)

  const shellStyle: CSSProperties = {
    width: shellWidth,
    maxWidth: '100%',
    flex: '0 0 auto'
  }

  return (
    <div
      ref={containerRef}
      className={`lab-comp-stage relative w-full h-full min-h-0 bg-[#F8FAFF] flex items-center justify-center overflow-x-hidden overflow-y-auto ${canvasClassName}`}
      data-lab-component-stage=""
      data-device={device}
    >
      {/* Moderate stage gutter — component itself should not add huge outer padding */}
      <div
        className={`box-border flex items-center justify-center shrink-0 ${
          device === 'mobile' ? 'px-3 py-4' : device === 'desktop' ? 'px-5 py-5' : 'px-4 py-5'
        }`}
      >
        <div
          className={`lab-comp-shell relative min-w-0 ${className}`}
          style={shellStyle}
          data-lab-component-shell=""
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export default LabComponentStage
