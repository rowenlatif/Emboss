import { useRef, type AnimationEvent } from 'react'
import { useCardTilt } from '../hooks/useCardTilt'
import { CARD_RADIUS_UNITS, VIEW_H, VIEW_W } from '../lib/geometry'
import type { Mark, Phase, StampMark, StrokeMark, ToolId } from '../types'
import { DrawingSurface } from './DrawingSurface'
import styles from './MetalCard.module.css'

interface MetalCardProps {
  phase: Phase
  marks: Mark[]
  activeTool: ToolId
  onCommitStroke: (mark: StrokeMark) => void
  onPlaceStamp: (mark: StampMark) => void
  onPressAnimationEnd: () => void
}

export function MetalCard({
  phase,
  marks,
  activeTool,
  onCommitStroke,
  onPlaceStamp,
  onPressAnimationEnd,
}: MetalCardProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const specularLightRef = useRef<SVGFEDistantLightElement | null>(null)
  const diffuseLightRef = useRef<SVGFEDistantLightElement | null>(null)

  useCardTilt({
    active: phase === 'finished',
    cardRef,
    hitRef: wrapRef,
    specularLightRef,
    diffuseLightRef,
  })

  const handleAnimationEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onPressAnimationEnd()
  }

  return (
    <div className={styles.stage}>
      {/* Sized larger than the card so the finished-state tilt still responds near the
          card's edges, not just directly over it — see useCardTilt's hitRef. */}
      <div ref={wrapRef} className={styles.cardWrap}>
        <div
          ref={cardRef}
          className={styles.card}
          data-phase={phase}
          onAnimationEnd={handleAnimationEnd}
        >
          <div className={styles.metalBase} aria-hidden="true">
            <svg
              className={styles.metalSvg}
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="metal-gradient" x1="6%" y1="0%" x2="94%" y2="100%">
                  <stop offset="0%" stopColor="#f4f5f6" />
                  <stop offset="28%" stopColor="#cdd0d4" />
                  <stop offset="52%" stopColor="#999da4" />
                  <stop offset="76%" stopColor="#c7cace" />
                  <stop offset="100%" stopColor="#7d808a" />
                </linearGradient>
                <filter id="grain-filter">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.85"
                    numOctaves="2"
                    stitchTiles="stitch"
                    result="noise"
                  />
                  <feColorMatrix
                    in="noise"
                    type="matrix"
                    values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.3 0.3 0.3 0 0"
                  />
                </filter>
              </defs>
              <rect width={VIEW_W} height={VIEW_H} rx={CARD_RADIUS_UNITS} fill="url(#metal-gradient)" />
              <rect
                width={VIEW_W}
                height={VIEW_H}
                rx={CARD_RADIUS_UNITS}
                filter="url(#grain-filter)"
                opacity="0.06"
                style={{ mixBlendMode: 'overlay' }}
              />
            </svg>
          </div>

          <DrawingSurface
            marks={marks}
            activeTool={activeTool}
            disabled={phase !== 'design'}
            showLegibilityAid={phase === 'design'}
            specularLightRef={specularLightRef}
            diffuseLightRef={diffuseLightRef}
            onCommitStroke={onCommitStroke}
            onPlaceStamp={onPlaceStamp}
          />

          <div className={styles.sheen} aria-hidden="true" />
          <div className={styles.sweep} aria-hidden="true" />
          <div className={styles.edge} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
