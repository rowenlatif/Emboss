import type { Point } from '../types'

/** Card face is authored in a fixed coordinate space and scaled to fit via the SVG viewBox. */
export const VIEW_W = 400
export const VIEW_H = 252
export const CARD_RADIUS_UNITS = 18

let markCounter = 0
export function createMarkId(): string {
  markCounter += 1
  return `m${Date.now().toString(36)}${markCounter}`
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

/** Builds a smoothed path by drawing quadratic curves through the midpoints of each segment. */
export function smoothPathFromPoints(points: Point[]): string {
  if (points.length === 0) return ''
  if (points.length === 1) {
    const [p] = points
    return `M${p.x},${p.y}`
  }
  if (points.length === 2) {
    const [a, b] = points
    return `M${a.x},${a.y} L${b.x},${b.y}`
  }

  let d = `M${points[0].x},${points[0].y}`
  for (let i = 1; i < points.length - 1; i += 1) {
    const current = points[i]
    const next = points[i + 1]
    const midX = (current.x + next.x) / 2
    const midY = (current.y + next.y) / 2
    d += ` Q${current.x},${current.y} ${midX},${midY}`
  }
  const last = points[points.length - 1]
  d += ` L${last.x},${last.y}`
  return d
}

/** Walks a polyline and drops points at fixed arc-length intervals, independent of input density. */
export function resampleAlongPolyline(points: Point[], spacing: number): Point[] {
  if (points.length === 0) return []
  const result: Point[] = [points[0]]
  let carry = 0

  for (let i = 1; i < points.length; i += 1) {
    let segmentStart = points[i - 1]
    const segmentEnd = points[i]
    let segmentLength = distance(segmentStart, segmentEnd)

    while (carry + segmentLength >= spacing) {
      const remaining = spacing - carry
      const t = remaining / segmentLength
      const point: Point = {
        x: segmentStart.x + (segmentEnd.x - segmentStart.x) * t,
        y: segmentStart.y + (segmentEnd.y - segmentStart.y) * t,
      }
      result.push(point)
      segmentStart = point
      segmentLength = distance(segmentStart, segmentEnd)
      carry = 0
    }

    carry += segmentLength
  }

  return result
}
