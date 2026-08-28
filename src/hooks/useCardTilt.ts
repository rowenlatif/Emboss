import { useEffect, type RefObject } from 'react'

const MAX_TILT_DEG = 13
const SPRING_FACTOR = 0.14
const REST_EPSILON = 0.01

interface UseCardTiltArgs {
  active: boolean
  cardRef: RefObject<HTMLDivElement | null>
  hitRef: RefObject<HTMLDivElement | null>
  specularLightRef: RefObject<SVGFEDistantLightElement | null>
  diffuseLightRef: RefObject<SVGFEDistantLightElement | null>
}

interface TiltState {
  rx: number
  ry: number
  px: number
  py: number
}

const NEUTRAL: TiltState = { rx: 0, ry: 0, px: 50, py: 50 }

/**
 * Drives the finished card's 3D response with a critically-damped lerp rather than a 1:1
 * pointer follow, so motion reads as weighted/tactile. Writes styles and the SVG light
 * angle directly via refs (no React state) to keep the per-frame cost to a single style
 * mutation instead of a re-render.
 *
 * Listens and measures against `hitRef` (a padded box around the card) rather than the card
 * itself, so the tilt keeps responding while the pointer is just outside the card's visible
 * edges — `cardRef` is only ever written to, never measured.
 */
export function useCardTilt({ active, cardRef, hitRef, specularLightRef, diffuseLightRef }: UseCardTiltArgs) {
  useEffect(() => {
    const card = cardRef.current
    const hit = hitRef.current
    if (!active || !card || !hit) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const applyLighting = (state: TiltState) => {
      const azimuth = 235 + state.ry * 3.2
      const elevation = Math.max(24, Math.min(85, 58 - state.rx * 1.6))
      for (const ref of [specularLightRef, diffuseLightRef]) {
        const light = ref.current
        if (!light) continue
        light.setAttribute('azimuth', azimuth.toFixed(1))
        light.setAttribute('elevation', elevation.toFixed(1))
      }
    }

    const applyTransform = (state: TiltState) => {
      card.style.setProperty('--rotate-x', `${state.rx.toFixed(2)}deg`)
      card.style.setProperty('--rotate-y', `${state.ry.toFixed(2)}deg`)
      card.style.setProperty('--pointer-x', `${state.px.toFixed(2)}%`)
      card.style.setProperty('--pointer-y', `${state.py.toFixed(2)}%`)
      applyLighting(state)
    }

    if (prefersReducedMotion) {
      applyTransform(NEUTRAL)
      return
    }

    const target: TiltState = { ...NEUTRAL }
    const current: TiltState = { ...NEUTRAL }
    let raf = 0

    const tick = () => {
      current.rx += (target.rx - current.rx) * SPRING_FACTOR
      current.ry += (target.ry - current.ry) * SPRING_FACTOR
      current.px += (target.px - current.px) * SPRING_FACTOR
      current.py += (target.py - current.py) * SPRING_FACTOR
      applyTransform(current)

      const settled =
        Math.abs(target.rx - current.rx) < REST_EPSILON &&
        Math.abs(target.ry - current.ry) < REST_EPSILON &&
        target.rx === 0 &&
        target.ry === 0

      if (!settled) {
        raf = requestAnimationFrame(tick)
      }
    }

    const wake = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    }

    const handleMove = (e: PointerEvent) => {
      const rect = hit.getBoundingClientRect()
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
      const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
      target.ry = (nx - 0.5) * 2 * MAX_TILT_DEG
      target.rx = (0.5 - ny) * 2 * MAX_TILT_DEG
      target.px = nx * 100
      target.py = ny * 100
      wake()
    }

    const handleLeave = () => {
      target.rx = 0
      target.ry = 0
      target.px = 50
      target.py = 50
      wake()
    }

    hit.addEventListener('pointermove', handleMove)
    hit.addEventListener('pointerleave', handleLeave)
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      hit.removeEventListener('pointermove', handleMove)
      hit.removeEventListener('pointerleave', handleLeave)
      card.style.removeProperty('--rotate-x')
      card.style.removeProperty('--rotate-y')
      card.style.removeProperty('--pointer-x')
      card.style.removeProperty('--pointer-y')
    }
  }, [active, cardRef, hitRef, specularLightRef, diffuseLightRef])
}
