# CLAUDE.md

Guidance for future AI-assisted work on this project.

## Product intent

Emboss is a tiny, high-craft interactive object, not a product. A user draws or stamps a
design onto a silver metal card, presses it into the surface, and plays with the finished
object in 3D. Favor polish over feature count. If a change would add breadth (more tools,
more screens, more configuration) at the expense of depth (how convincing the metal looks,
how satisfying the press feels), don't make it.

## Visual principles

- Restrained, editorial, industrial, tactile, slightly playful.
- Not SaaS, not futuristic/neon, not glassmorphism, not decorative gradients.
- Generous negative space. The card is always the visual focus — everything else (headline,
  controls) is quiet by comparison.
- Warm/off-white background, never pure white or pure black.
- IBM Plex Mono for the one line of headline copy; Satoshi (via Fontshare) for all UI, with a
  system-sans fallback stack if that CDN is ever unreachable.

## Engineering principles

- React + TypeScript + Vite. No server, no routing, no state library — this is one page.
- Prefer browser-native techniques (CSS, SVG filters) over pulling in a 3D engine. The emboss
  effect and card tilt are both achieved with SVG lighting filters and CSS transforms, not
  Three.js or a shader library.
- Keep components small and named after what they render (`MetalCard`, `DrawingSurface`,
  `ToolPicker`, `ToolPill`, `PressButton`, `FinishedActions`); keep logic that isn't about
  rendering in hooks (`useCardTilt`, `useDrawingHistory`, `usePointerDrawing`).
- Don't add a dependency to save an afternoon of CSS/SVG work. Every dependency here should be
  load-bearing (React, Vite, TypeScript — nothing else at the time of writing).
- Design tokens live in `src/styles/tokens.css` as CSS custom properties. Add new magic
  numbers there, not inline.
- Inspect generated code before trusting it — especially SVG filter graphs and animation
  timing, which are easy to get subtly wrong without looking at the actual render.

## Interaction principles

- Every animation should read as physical behavior, not decoration. The press sequence
  implies pressure and release; the finished card's tilt implies weight and inertia (a
  spring/lerp toward the pointer target, never a 1:1 follow).
- Emboss artwork must look like a deformation of the metal, not ink sitting on top of it. It
  is rendered through an SVG lighting filter (`feDiffuseLighting` + `feSpecularLighting` over
  a blurred alpha "bump map"), not a dark fill or drop-shadow trick.
- Undo removes exactly the most recently completed stroke or stamp; repeated Undo walks back
  through the full history. Start over clears everything and returns to design mode.
- Editing must stay responsive — draw/stamp state updates should never be blocked by the
  parent's mark history updates or vice versa (see `DrawingSurface`'s use of a ref for the
  in-progress stroke, which avoids updating one component's state from inside another's
  render).
- Right mouse button + drag draws on desktop (left click is reserved for stamp placement);
  any primary touch drag draws on touch devices, since touch has no equivalent to a right
  button.
- Respect `prefers-reduced-motion`: the press sequence collapses to a near-instant state
  change, and the finished card's pointer-driven tilt is disabled rather than made "faster."

## Definition of done

- Line, dotted, star, heart, and flower tools all work; selected tool state is visually clear.
- Undo works across multiple operations; Start over clears everything.
- Artwork reads as embossed metal, not painted-on artwork, in both design and finished states.
- "Press it in!" plays a ~1–1.5s tactile sequence and hands off cleanly into a pointer-driven
  3D hover state.
- Finished state offers Share design (Web Share API, or clipboard-copy with a visible
  confirmation) and Start over.
- Layout holds up from ~320px wide through desktop with no overflow.
- No TypeScript errors, no console errors, clean production build.
