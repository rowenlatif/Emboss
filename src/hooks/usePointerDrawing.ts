import { useEffect, useRef, type RefObject } from 'react'
import { VIEW_H, VIEW_W, distance } from '../lib/geometry'
import type { Point, ToolId } from '../types'

const MIN_POINT_SPACING = 1.5

const STAMP_TOOLS: ToolId[] = ['star', 'heart', 'flower']

interface UsePointerDrawingArgs {
  surfaceRef: RefObject<SVGSVGElement | null>
  tool: ToolId
  disabled: boolean
  onDrawStart: (point: Point) => void
  onDrawMove: (point: Point) => void
  onDrawEnd: () => void
  onPlaceStamp: (point: Point) => void
}

/**
 * Draw tools (line/dotted) use a right-click-and-drag gesture on mouse input, since the
 * left button is reserved for stamp placement. Touch has no right button, so any primary
 * touch drag draws instead. Coordinates are converted into the card's fixed viewBox space
 * so drawing stays correct regardless of how large the card is rendered on screen.
 */
export function usePointerDrawing({
  surfaceRef,
  tool,
  disabled,
  onDrawStart,
  onDrawMove,
  onDrawEnd,
  onPlaceStamp,
}: UsePointerDrawingArgs) {
  const isDrawingRef = useRef(false)
  const lastPointRef = useRef<Point | null>(null)
  const callbacksRef = useRef({ onDrawStart, onDrawMove, onDrawEnd, onPlaceStamp })

  useEffect(() => {
    callbacksRef.current = { onDrawStart, onDrawMove, onDrawEnd, onPlaceStamp }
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
      if (isStampTool) {
        if (e.pointerType === 'mouse' && e.button !== 0) return
        const point = toLocalPoint(e.clientX, e.clientY)
        if (point) callbacksRef.current.onPlaceStamp(point)
        return
      }

      const isDrawGesture = e.pointerType !== 'mouse' || e.button === 2
      if (!isDrawGesture) return

      const point = toLocalPoint(e.clientX, e.clientY)
      if (!point) return

      e.preventDefault()
      isDrawingRef.current = true
      lastPointRef.current = point
      el.setPointerCapture(e.pointerId)
      callbacksRef.current.onDrawStart(point)
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDrawingRef.current) return
      const point = toLocalPoint(e.clientX, e.clientY)
      if (!point) return
      const last = lastPointRef.current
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
      callbacksRef.current.onDrawEnd()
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
