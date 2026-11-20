import { useEffect, useRef, useState } from 'react'

export type DeviceType = 'mobile' | 'tablet' | 'desktop'

export interface ArtboardDeviceInfo {
  width: number
  device: DeviceType
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
}

/**
 * Universal hook to make Lab frames responsive to their ARTBOARD width
 * rather than the Studio browser window width.
 *
 * In Design Lab, artboards can be 390px (mobile), 768px (tablet), or 1280px (desktop).
 * Standard Tailwind media queries (`md:`, `lg:`) check the browser window (e.g. 1920px),
 * which breaks mobile artboards. This hook uses ResizeObserver to track the container's
 * actual rendered width and provides `isMobile`, `isTablet`, and `isDesktop`.
 */
export function useArtboardDevice<T extends HTMLElement = HTMLDivElement>(defaultWidth = 1280) {
  const containerRef = useRef<T | null>(null)
  const [info, setInfo] = useState<ArtboardDeviceInfo>(() => {
    const isMobile = defaultWidth < 640
    const isTablet = defaultWidth >= 640 && defaultWidth < 1024
    const isDesktop = defaultWidth >= 1024
    return {
      width: defaultWidth,
      device: isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop',
      isMobile,
      isTablet,
      isDesktop
    }
  })

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return

    const update = (w: number) => {
      const isMobile = w < 640
      const isTablet = w >= 640 && w < 1024
      const isDesktop = w >= 1024
      const device: DeviceType = isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop'

      setInfo((prev) => {
        if (prev.width === w && prev.device === device) return prev
        return { width: w, device, isMobile, isTablet, isDesktop }
      })
    }

    if (el.clientWidth > 0) {
      update(el.clientWidth)
    }

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const w = Math.round(entry.contentRect.width || el.clientWidth)
      if (w > 0) update(w)
    })

    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return { containerRef, ...info }
}
