/**
 * Lab Flow navigation — frames gọi event này để Studio chuyển sang màn kế tiếp
 * (Focus + selectFrame). Dùng cho product flow thật, không phải mock alert().
 */

import type { LabFrameId } from './types'

export const LAB_FLOW_NAV = 'scalably-lab-flow-nav'

export interface LabFlowNavDetail {
  frameId: LabFrameId | string
  /** default true — vào Focus và Fit artboard */
  focus?: boolean
}

export function navigateLabFlow(frameId: LabFrameId | string, opts?: { focus?: boolean }) {
  window.dispatchEvent(
    new CustomEvent<LabFlowNavDetail>(LAB_FLOW_NAV, {
      detail: { frameId, focus: opts?.focus !== false }
    })
  )
}
