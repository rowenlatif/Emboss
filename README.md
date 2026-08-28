# Emboss

An interactive experiment in digital materiality: draw or stamp a design onto a metal card,
press it into the surface, and interact with the finished object in 3D.

## Features

- Freehand solid and dotted drawing (right-click drag on desktop, touch drag on mobile)
- Custom stamp tools — star, heart, flower — as clean hand-drawn SVG shapes
- Undo / history and a full Start over
- Real-time metallic emboss effect driven by an SVG lighting filter
- A short, tactile "Press it in!" animation
- A finished card that tilts and catches light as you move the pointer over it
- Responsive layout from small phones through desktop
- Reduced-motion support and keyboard-accessible controls

## Built With

- React + TypeScript
- Vite
- Plain modern CSS (custom properties for design tokens, CSS Modules per component)
- Inline SVG and SVG filters for the metal surface, grain, and emboss effect — no canvas
  library, no 3D engine

## Development

```bash
npm install
npm run dev       # start the dev server
npm run build     # type-check and produce a production build
npm run preview   # preview the production build locally
```

## Design / Engineering Notes

**Why so few dependencies.** This is one interaction on one page — a small, high-craft object
rather than an application. Framer Motion, a canvas library, or a 3D engine would each solve a
narrow problem here more easily than plain CSS/SVG, but at the cost of a much bigger surface
area for a project this size. Transforms, opacity, and SVG filters get the same result and
keep the whole thing inspectable.

**How the emboss effect works.** Each stroke or stamp is drawn as a flat silver shape, then
passed through an SVG filter that treats its blurred alpha channel as a bump map:
`feDiffuseLighting` and `feSpecularLighting` compute shading and a specular highlight from a
virtual light source, which are blended back over the shape (`multiply` for the shadowed side,
`screen` for the lit edge). The result reads as a deformation of the metal rather than ink
sitting on top of it — and because the light's angle is just an attribute on the filter, it
can be re-aimed live.

**How pointer position drives motion and lighting.** Once the card is finished, `useCardTilt`
tracks the pointer over the card and eases a rotateX/rotateY target with a simple lerp (rather
than following 1:1), so the motion reads as weighted rather than mechanical. The same tilt
state re-aims the SVG filter's light source and repositions a CSS radial-gradient "sheen"
layer, so the embossed artwork and the metal's specular highlight shift together as if lit by
one real light.

**How artwork history works.** Marks (completed strokes or stamp placements) are appended to a
single array one at a time; Undo simply drops the last entry, so repeated Undo naturally walks
back through history. The in-progress stroke while dragging is tracked separately (in a ref,
not shared state) so it never fights with history updates.

## AI-Assisted Development

This project was developed with Claude Code as an implementation collaborator. Product
direction, interaction decisions, visual judgment, architecture review, and final code review
were human-led.

## Future Ideas

- Export the finished card as an image
- Additional metal materials (gold, brushed steel, oxidized copper)
- Custom image or vector embossing, beyond the built-in stamp shapes

## Deployment

This is a static Vite build with no server-side requirements. To deploy on Vercel:

1. Push this repository to GitHub (already set up as `rowenlatif/Emboss`).
2. In Vercel, "Add New Project" → import the repo.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Deploy — no environment variables are required.
