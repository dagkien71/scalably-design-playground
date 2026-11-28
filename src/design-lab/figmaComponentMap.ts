/**
 * Lab → Figma Component bindings (5 Mains for Screen + Instances sync).
 *
 * File: Scalably UI · 10 Components Visual (rLNqaRqGeaRIEKvY6pNdNx)
 * Page: Demo · 1 Component → 4 Screens (or Lab Sync Library)
 *
 * Run plugin → “Setup library” once to create any missing Mains.
 * Lookup prefers componentNodeId, then exact componentName.
 */

export type FigmaComponentBinding = {
  componentName: string
  componentNodeId: string
  figmaFileKey: string
  componentKey?: string | null
  syncMode: 'instance'
}

const FILE_KEY = 'rLNqaRqGeaRIEKvY6pNdNx'

export const FIGMA_COMPONENTS_BY_NAME: Record<string, FigmaComponentBinding> = {
  'Scalably / Button / Primary': {
    componentName: 'Scalably / Button / Primary',
    componentNodeId: '6:20',
    figmaFileKey: FILE_KEY,
    componentKey: null,
    syncMode: 'instance'
  },
  'Scalably / Button / Secondary': {
    componentName: 'Scalably / Button / Secondary',
    componentNodeId: '',
    figmaFileKey: FILE_KEY,
    componentKey: null,
    syncMode: 'instance'
  },
  'Scalably / Input / Text': {
    componentName: 'Scalably / Input / Text',
    componentNodeId: '',
    figmaFileKey: FILE_KEY,
    componentKey: null,
    syncMode: 'instance'
  },
  'Scalably / Badge / Status': {
    componentName: 'Scalably / Badge / Status',
    componentNodeId: '',
    figmaFileKey: FILE_KEY,
    componentKey: null,
    syncMode: 'instance'
  },
  'Scalably / Search / Field': {
    componentName: 'Scalably / Search / Field',
    componentNodeId: '',
    figmaFileKey: FILE_KEY,
    componentKey: null,
    syncMode: 'instance'
  },
  'Scalably / Card / Item': {
    componentName: 'Scalably / Card / Item',
    componentNodeId: '',
    figmaFileKey: FILE_KEY,
    componentKey: null,
    syncMode: 'instance'
  }
}

/** Whole-frame → single Instance (legacy button demo) */
export const FIGMA_COMPONENT_MAP: Record<string, FigmaComponentBinding> = {
  'figma-sync-button': FIGMA_COMPONENTS_BY_NAME['Scalably / Button / Primary']
}

export function getFigmaComponentBinding(frameId?: string | null): FigmaComponentBinding | null {
  if (!frameId) return null
  return FIGMA_COMPONENT_MAP[frameId] ?? null
}

export function getFigmaComponentByName(name?: string | null): FigmaComponentBinding | null {
  if (!name) return null
  return FIGMA_COMPONENTS_BY_NAME[name.trim()] ?? null
}
