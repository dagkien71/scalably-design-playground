export function showPlaygroundToast(message: string, type: 'success' | 'info' | 'warning' = 'success') {
  const existing = document.getElementById('playground-toast-container')
  let container = existing
  if (!container) {
    container = document.createElement('div')
    container.id = 'playground-toast-container'
    container.className = 'fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none'
    document.body.appendChild(container)
  }

  const toast = document.createElement('div')
  toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl text-[14px] font-medium transition-all duration-300 transform translate-y-4 opacity-0 ${
    type === 'success'
      ? 'bg-[#1E293B] text-white border border-[#334155]'
      : type === 'warning'
      ? 'bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]'
      : 'bg-[#36499B] text-white border border-[#485bb0]'
  }`

  const iconSvg = type === 'success'
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`

  toast.innerHTML = `
    <span class="flex-shrink-0">${iconSvg}</span>
    <span class="flex-1">${message}</span>
  `

  container.appendChild(toast)

  // Trigger enter animation
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-4', 'opacity-0')
    toast.classList.add('translate-y-0', 'opacity-100')
  })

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
  }, 3500)
}

