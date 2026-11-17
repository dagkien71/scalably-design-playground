import React, { useMemo, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { useBriefOptional } from './BriefContext'

/** One-click chip to drop a @scalably/ui component into the Design Brief. */
export function AddComponentToBrief({
  componentName,
  title,
  detail
}: {
  componentName: string
  title?: string
  detail?: string
}) {
  const brief = useBriefOptional()
  const [flash, setFlash] = useState(false)

  const already = useMemo(() => {
    if (!brief) return false
    return brief.brief.items.some(
      (i) => i.kind === 'component' && i.componentName === componentName
    )
  }, [brief, componentName])

  if (!brief) return null

  return (
    <button
      type="button"
      className={`brief-add-chip ${already || flash ? 'is-added' : ''}`}
      onClick={() => {
        brief.addItem({
          kind: 'component',
          packageName: '@scalably/ui',
          componentName,
          title: title || componentName,
          detail
        })
        setFlash(true)
        window.setTimeout(() => setFlash(false), 1200)
      }}
      title={`Add ${componentName} to Brief`}
    >
      {already || flash ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
      {already || flash ? 'In Brief' : 'Add'}
    </button>
  )
}
