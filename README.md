# Emboss

An interactive experiment in digital materiality — draw or stamp a design onto a metal card, press it into the surface, and interact with the finished object in 3D.

[Live Site](Link Coming Soon!)

## Features

- Freehand line and dotted drawing
- Custom star, heart, and flower stamps
- Real-time embossed metal effects
- Pointer-responsive 3D tilt and lighting
- Undo and reset controls
- Animated press transition from editing to finished card
- Responsive and reduced-motion states

## Tech Stack

- **Framework:** React
- **Language:** TypeScript
- **Build Tool:** Vite
- **Styling:** CSS
- **Development:** Claude Code

## How It Works

### Drawing

Artwork is stored as a series of drawing and stamp operations rather than flattened into a single image. This keeps each action reversible and allows Undo to work across both freehand paths and placed stamps.

Pointer coordinates are translated into the card's local coordinate system so artwork stays aligned with the surface across responsive card sizes.

### Embossing

Rather than rendering artwork as color on top of the card, Emboss uses layered highlights, shadows, masks, and blending to make each mark appear pressed into the metal surface.

The artwork stays visually tied to the card material, with its appearance changing alongside the surrounding light.

### 3D Interaction

In the finished state, pointer position is mapped to card rotation and lighting direction. CSS transforms and perspective create depth while the metallic highlight shifts with the card's orientation.

The card eases back to its neutral position when the pointer leaves, giving the movement more weight than direct cursor tracking.

### Press Animation

Selecting **Press it in!** transitions the experience from editing to presentation mode. The sequence combines card movement, rotation, and a metallic light sweep before enabling the finished 3D interaction.

## Project Structure

```text
emboss/
├── public/             # Static assets
├── src/
│   ├── components/     # Card, drawing tools, controls
│   ├── hooks/          # Pointer, drawing, and tilt logic
│   ├── styles/         # Global styles and design tokens
│   ├── App.tsx         # Main experience
│   └── main.tsx        # Application entry point
├── CLAUDE.md           # Project and implementation constraints
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Running Locally

Clone the repository:

```bash
git clone https://github.com/rowenlatif/Emboss.git
cd Emboss
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

## AI-Assisted Development

Emboss was built with Claude Code as an implementation collaborator.

Product direction, visual design, interaction decisions, architecture review, and final implementation review were human-led. Project-level constraints were documented in `CLAUDE.md` to preserve visual and technical consistency throughout development.

---

Designed and developed by [Rowen Latif](https://github.com/rowenlatif)
