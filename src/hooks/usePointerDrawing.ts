import { useEffect, useRef, type RefObject } from 'react'
import { VIEW_H, VIEW_W, distance } from '../lib/geometry'
import type { Point, ToolId } from '../types'

const MIN_POINT_SPACING = 1.5
const STAMP_DRAG_SPACING = 30

const STAMP_TOOLS: ToolId[] = ['star', 'heart', 'flower']

interface UsePointerDrawingArgs {
  surfaceRef: RefObject<SVGSVGElement | null>
  tool: ToolId
  disabled: boolean
  onDrawStart: (point: Point) => void
  onDrawMove: (point: Point) => void
  onDrawEnd: () => void
  onStampAt: (point: Point) => void
}

/**
 * A single primary-button (or touch) drag drives every tool: line/dotted accumulate a path
 * while the pointer is down, and star/heart/flower place one stamp immediately, then more at
 * a fixed spacing if the gesture continues as a drag, so stamps double as a trail brush.
 * Earlier drafts required right-click-drag for line/dotted to keep the left button free for
 * stamp placement, but that gesture is unreliable on trackpads (a two-finger "right click" is
 * a discrete tap, not something you can hold while moving) — tool selection alone already
 * disambiguates draw vs. stamp, so the extra button requirement wasn't needed.
 */
export function usePointerDrawing({
  surfaceRef,
  tool,
  disabled,
  onDrawStart,
  onDrawMove,
  onDrawEnd,
  onStampAt,
}: UsePointerDrawingArgs) {
  const isDrawingRef = useRef(false)
  const lastPointRef = useRef<Point | null>(null)
  const callbacksRef = useRef({ onDrawStart, onDrawMove, onDrawEnd, onStampAt })

  useEffect(() => {
    callbacksRef.current = { onDrawStart, onDrawMove, onDrawEnd, onStampAt }
  })

  useEffect(() => {
    const el = surfaceRef.current
    if (!el || disabled) return

    const isStampTool = STAMP_TOOLS.includes(tool)

    const toLocalPoint = (clientX: number, clientY: number): Point | null => {
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return null
      return {
        x: ((clientX - rect.left) / rect.width) * VIEW_W,
        y: ((clientY - rect.top) / rect.height) * VIEW_H,
      }
    }

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return

      const point = toLocalPoint(e.clientX, e.clientY)
      if (!point) return

      e.preventDefault()
      isDrawingRef.current = true
      lastPointRef.current = point
      el.setPointerCapture(e.pointerId)

      if (isStampTool) {
        callbacksRef.current.onStampAt(point)
      } else {
        callbacksRef.current.onDrawStart(point)
      }
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDrawingRef.current) return
      const point = toLocalPoint(e.clientX, e.clientY)
      if (!point) return
      const last = lastPointRef.current

      if (isStampTool) {
        if (last && distance(last, point) < STAMP_DRAG_SPACING) return
        lastPointRef.current = point
        callbacksRef.current.onStampAt(point)
        return
      }

      if (last && distance(last, point) < MIN_POINT_SPACING) return
      lastPointRef.current = point
      callbacksRef.current.onDrawMove(point)
    }

    const endDrawing = (e: PointerEvent) => {
      if (!isDrawingRef.current) return
      isDrawingRef.current = false
      lastPointRef.current = null
      if (el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId)
      }
      if (!isStampTool) callbacksRef.current.onDrawEnd()
    }

    el.addEventListener('contextmenu', handleContextMenu)
    el.addEventListener('pointerdown', handlePointerDown)
    el.addEventListener('pointermove', handlePointerMove)
    el.addEventListener('pointerup', endDrawing)
    el.addEventListener('pointercancel', endDrawing)

    return () => {
      el.removeEventListener('contextmenu', handleContextMenu)
      el.removeEventListener('pointerdown', handlePointerDown)
      el.removeEventListener('pointermove', handlePointerMove)
      el.removeEventListener('pointerup', endDrawing)
      el.removeEventListener('pointercancel', endDrawing)
    }
  }, [surfaceRef, tool, disabled])
}
