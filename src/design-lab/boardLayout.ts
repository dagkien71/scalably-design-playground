import type { LabFrame } from './types'

export interface BoardArtboardLayout {
  id: string
  x: number
  y: number
  width: number
  height: number
}

const GAP = 80
const ORIGIN_X = 80
const ORIGIN_Y = 80

/** Place frames left → right on a shared canvas. */
export function layoutBoardArtboards(
  frames: LabFrame[],
  width: number,
  height: number
): BoardArtboardLayout[] {
  let x = ORIGIN_X
  return frames.map((f) => {
    const item: BoardArtboardLayout = {
      id: f.id,
      x,
      y: ORIGIN_Y,
      width,
      height
    }
    x += width + GAP
    return item
  })
}

export function boardContentSize(layouts: BoardArtboardLayout[]) {
  if (!layouts.length) return { width: 2000, height: 1200 }
  const maxX = Math.max(...layouts.map((l) => l.x + l.width))
  const maxY = Math.max(...layouts.map((l) => l.y + l.height))
  return {
    width: maxX + ORIGIN_X,
    height: maxY + ORIGIN_Y
  }
}
