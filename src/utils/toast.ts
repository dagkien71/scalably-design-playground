export function showPlaygroundToast(
  message: string,
  type: 'success' | 'info' | 'warning' = 'success',
  opts?: {
    actionLabel?: string
    onAction?: () => void
    durationMs?: number
  }
) {
  const existing = document.getElementById('playground-toast-container')
  let container = existing
  if (!container) {
    container = document.createElement('div')
    container.id = 'playground-toast-container'
    container.className = 'fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none'
    document.body.appendChild(container)
  }

  const toast = document.createElement('div')
  toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-2xl text-[13px] font-medium transition-all duration-300 transform translate-y-4 opacity-0 max-w-[420px] ${
    type === 'success'
      ? 'bg-[#1E293B] text-white border border-[#334155]'
      : type === 'warning'
      ? 'bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]'
      : 'bg-white text-[#232323] border border-[#E6E8EC] shadow-[0_8px_24px_rgba(3,7,18,0.12)]'
  }`

  const iconSvg =
    type === 'success'
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`
      : type === 'warning'
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#36499B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/></svg>`

  const msg = document.createElement('span')
  msg.className = 'flex-1 min-w-0'
  msg.textContent = message

  const iconWrap = document.createElement('span')
  iconWrap.className = 'flex-shrink-0'
  iconWrap.innerHTML = iconSvg

  toast.appendChild(iconWrap)
  toast.appendChild(msg)

  if (opts?.actionLabel && opts.onAction) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className =
      'shrink-0 h-8 px-3 rounded-md text-[12px] font-medium bg-[#36499B] hover:bg-[#2E3E84] text-white border border-[#36499B] cursor-pointer active:scale-[0.98] transition'
    btn.textContent = opts.actionLabel
    btn.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      opts.onAction?.()
      toast.remove()
    })
    toast.appendChild(btn)
  }

  container.appendChild(toast)

  // Trigger enter animation
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-4', 'opacity-0')
    toast.classList.add('translate-y-0', 'opacity-100')
  })

  const duration = opts?.durationMs ?? (opts?.actionLabel ? 9000 : 3500)

  // Auto dismiss
  setTimeout(() => {
    toast.classList.remove('translate-y-0', 'opacity-100')
    toast.classList.add('translate-y-4', 'opacity-0')
    setTimeout(() => {
      toast.remove()
      if (container && container.children.length === 0) {
        container.remove()
      }
    }, 300)
  }, duration)
}

