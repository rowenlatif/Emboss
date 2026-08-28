import { useRef, useState, type RefObject } from 'react'
import { usePointerDrawing } from '../hooks/usePointerDrawing'
import {
  CARD_RADIUS_UNITS,
  VIEW_H,
  VIEW_W,
  createMarkId,
  resampleAlongPolyline,
  smoothPathFromPoints,
} from '../lib/geometry'
import { StampShape } from '../lib/stamps'
import type { Mark, Point, StampMark, StrokeMark, ToolId } from '../types'
import styles from './DrawingSurface.module.css'

const LINE_WIDTH = 7
const DOT_RADIUS = 3.4
const DOT_SPACING = 9
const MARK_FILL = '#a7abb2'

interface DrawingSurfaceProps {
  marks: Mark[]
  activeTool: ToolId
  disabled: boolean
  showLegibilityAid: boolean
  specularLightRef: RefObject<SVGFEDistantLightElement | null>
  diffuseLightRef: RefObject<SVGFEDistantLightElement | null>
  onCommitStroke: (mark: StrokeMark) => void
  onPlaceStamp: (mark: StampMark) => void
}

function renderStrokeMark(mark: StrokeMark, key: string) {
  if (mark.tool === 'line') {
    return (
      <path
        key={key}
        d={smoothPathFromPoints(mark.points)}
        fill="none"
        stroke={MARK_FILL}
        strokeWidth={LINE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )
  }
  const dots = resampleAlongPolyline(mark.points, DOT_SPACING)
  return (
    <g key={key}>
      {dots.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={DOT_RADIUS} fill={MARK_FILL} />
      ))}
    </g>
  )
}

function renderStampMark(mark: StampMark, key: string) {
  return (
    <g
      key={key}
      transform={`translate(${mark.x} ${mark.y}) rotate(${mark.rotation}) translate(-12 -12)`}
      fill={MARK_FILL}
    >
      <StampShape tool={mark.tool} />
    </g>
  )
}

export function DrawingSurface({
  marks,
  activeTool,
  disabled,
  showLegibilityAid,
  specularLightRef,
  diffuseLightRef,
  onCommitStroke,
  onPlaceStamp,
}: DrawingSurfaceProps) {
  const surfaceRef = useRef<SVGSVGElement | null>(null)
  const [draft, setDraft] = useState<Point[]>([])
  const draftRef = useRef<Point[]>([])

  usePointerDrawing({
    surfaceRef,
    tool: activeTool,
    disabled,
    onDrawStart: (point) => {
      draftRef.current = [point]
      setDraft(draftRef.current)
    },
    onDrawMove: (point) => {
      draftRef.current = [...draftRef.current, point]
      setDraft(draftRef.current)
    },
    onDrawEnd: () => {
      const finished = draftRef.current
      draftRef.current = []
      setDraft([])
      if (finished.length >= 2 && (activeTool === 'line' || activeTool === 'dotted')) {
        onCommitStroke({ kind: 'stroke', id: createMarkId(), tool: activeTool, points: finished })
      }
    },
    onPlaceStamp: (point) => {
      if (activeTool !== 'star' && activeTool !== 'heart' && activeTool !== 'flower') return
      const rotation = Math.round((Math.random() - 0.5) * 16)
      onPlaceStamp({ kind: 'stamp', id: createMarkId(), tool: activeTool, x: point.x, y: point.y, rotation })
    },
  })

  const draftMark: StrokeMark | null =
    draft.length >= 2 && (activeTool === 'line' || activeTool === 'dotted')
      ? { kind: 'stroke', id: 'draft', tool: activeTool, points: draft }
      : null

  const isStampTool = activeTool === 'star' || activeTool === 'heart' || activeTool === 'flower'

  return (
    <svg
      ref={surfaceRef}
      className={styles.surface}
      data-disabled={disabled || undefined}
      data-stamp-mode={(!disabled && isStampTool) || undefined}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="Metal card design surface"
    >
      <defs>
        <filter id="emboss-filter" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="bump" />
          <feDiffuseLighting
            in="bump"
            surfaceScale="2.4"
            diffuseConstant="1.05"
            lightingColor="#ffffff"
            result="diffuse"
          >
            <feDistantLight ref={diffuseLightRef} azimuth={235} elevation={58} />
          </feDiffuseLighting>
          <feComposite in="diffuse" in2="SourceAlpha" operator="in" result="diffuseClip" />
          <feSpecularLighting
            in="bump"
            surfaceScale="2.4"
            specularConstant="0.9"
            specularExponent="16"
            lightingColor="#ffffff"
            result="specular"
          >
            <feDistantLight ref={specularLightRef} azimuth={235} elevation={58} />
          </feSpecularLighting>
          <feComposite in="specular" in2="SourceAlpha" operator="in" result="specClip" />
          <feBlend in="SourceGraphic" in2="diffuseClip" mode="multiply" result="shaded" />
          <feBlend in="shaded" in2="specClip" mode="screen" result="lit" />
          <feComposite in="lit" in2="SourceAlpha" operator="in" />
        </filter>
        <clipPath id="card-clip">
          <rect width={VIEW_W} height={VIEW_H} rx={CARD_RADIUS_UNITS} />
        </clipPath>
      </defs>

      <g clipPath="url(#card-clip)">
        <g
          className={styles.legibilityLayer}
          data-hidden={!showLegibilityAid || undefined}
          aria-hidden="true"
        >
          {marks.map((mark) =>
            mark.kind === 'stroke'
              ? renderStrokeMark(mark, `aid-${mark.id}`)
              : renderStampMark(mark, `aid-${mark.id}`)
          )}
        </g>

        <g filter="url(#emboss-filter)">
          {marks.map((mark) =>
            mark.kind === 'stroke' ? renderStrokeMark(mark, mark.id) : renderStampMark(mark, mark.id)
          )}
          {draftMark && renderStrokeMark(draftMark, 'draft')}
        </g>
      </g>
    </svg>
  )
}
