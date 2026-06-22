# Ganix Visual Overhaul — "Cyber-Fabrication" Design

## Context

The first version of the Ganix catalog site (see [2026-06-16-ganix-catalog-site-design.md](./2026-06-16-ganix-catalog-site-design.md)) is functionally complete but visually flat — plain dark theme, basic CSS transitions, a 2D sprite-sheet "360 viewer". The user wants a much more immersive, visually distinctive experience, with emphasis on a real 3D rotating viewer.

## Aesthetic Direction: "Cyber-Fabrication"

A dark, industrial-tech aesthetic evoking a futuristic 3D-printing workshop: deep space-black backgrounds, aggressive neon cyan/magenta glow, glassmorphism panels, fine grain/noise texture for atmosphere, and floating particle drift (suggesting print dust/filament fragments). Typography pairs a sharp industrial display face with a clean technical body face. Motion is cinematic and orchestrated, not scattered — each section reveal feels staged.

**What makes it unforgettable:** a real, freely-rotatable 3D model in the featured viewer (not a flat sprite), rendered with dynamic lighting and a soft contact shadow, sitting inside a glass-panel pedestal with ambient particle drift around it.

## Scope

Full-site upgrade — every existing section (hero, catalog, featured viewer, process timeline, contact) gets visual treatment. No new sections, no content changes, no change to the underlying catalog data, filtering logic, or WhatsApp/social links — this is a presentation-layer upgrade over the existing structure built in the prior plan.

## Tech Stack Addition

- **Three.js**, loaded via CDN (`<script type="importmap">` + ES module import from a CDN URL, e.g. `https://unpkg.com/three@<version>/build/three.module.js`). No bundler/build step introduced — stays consistent with the no-build-tool constraint of the original site.
- Google Fonts (or similarly CDN-hosted) for the two new typefaces, loaded via `<link>` in `<head>`.
- Everything else remains vanilla CSS/JS, no other new dependencies.

## Section-by-Section Changes

### Typography & Global Theme
- Display font: **Orbitron** (headings, logo, nav, CTAs) — sharp, geometric, industrial.
- Body font: **Sora** (paragraphs, descriptions) — clean, technical, readable.
- Add a subtle animated grain/noise overlay across the whole page (CSS `background-image` with an SVG noise filter or a tiled noise PNG via `mix-blend-mode`).
- Increase neon glow intensity: add `text-shadow`/`box-shadow` glow utilities using `--color-accent-cyan`/`--color-accent-magenta` at higher opacity than the current design tokens.
- New design tokens: `--font-display`, `--font-body`, `--glow-cyan`, `--glow-magenta`, `--glass-bg`, `--glass-border` (for glassmorphism panels: semi-transparent background + backdrop-filter blur).

### Hero
- Replace the simple "layer-rise" bars with a richer staged reveal: layered parallax background (3-4 depth layers reacting subtly to mouse position via `transform: translate()`), floating particle drift (small glowing dots, pure CSS/JS, no physics engine needed), and a staggered text reveal (clip-path or opacity+translate cascade) for heading/tagline/CTA.
- Logo/heading rendered in Orbitron with glow.

### Catalog
- Cards become glassmorphism panels (`backdrop-filter: blur()`, translucent background, subtle border glow on hover) instead of flat solid cards.
- Filter tab switch gets a more pronounced transition (e.g. clip-path wipe or staggered card re-entry instead of plain fade).
- Keep existing hover-tilt JS behavior (Task 10 from prior plan) — layer the new glass visual on top of it, don't remove the tilt mechanic.

### Featured Viewer — Real 3D (the centerpiece change)
- Replace the sprite-sheet `viewer360.js` approach with a Three.js scene:
  - Low-poly 3D shuriken-like geometry (can be constructed from primitive Three.js geometries — e.g. extruded star shape or combined boxes/cones — no external 3D model file needed for this demo).
  - Free rotation via mouse/touch drag (orbit-style, not constrained to a frame sequence).
  - Dynamic lighting: at least one key light + one rim/fill light, casting a soft contact shadow beneath the object onto a subtle ground plane or shadow blob.
  - Scene sits inside a glass-panel "pedestal" frame consistent with the catalog card styling.
  - Idle auto-rotation when not being dragged, matching the existing demo's idle behavior intent.
- The old `assets/sprites/shuriken/*.svg` frames and the old `viewer360.js` drag-by-frame logic are removed/replaced — they no longer serve a purpose once the viewer is real 3D.
- `data/products.js`'s `p01` entry keeps `spriteFolder`/`frameCount` removed (dead fields per the prior final review) — the featured viewer's 3D scene is initialized directly in its own module, not data-driven from `products.js` for this demo phase.

### Process Timeline
- Keep the scroll-reveal mechanic (Task 10) but restyle steps as glass panels with glowing step-number badges and a connecting animated line/progress indicator between steps as the user scrolls.

### Contact
- Restyle WhatsApp button and social links with the new glow/glass treatment; keep all hrefs, `target="_blank"`, `rel="noopener"` exactly as-is — no functional change here, presentation only.

## Non-Goals

- No change to product data, category filtering logic, or copy text.
- No real GLTF/OBJ model loading — the 3D shuriken is built from primitive Three.js geometry, keeping the demo dependency-free beyond the Three.js library itself.
- No physics engine for particles — particle drift is simple CSS/JS animation, not a physics simulation.
- No backend, no build step, no test framework — same constraints as the original spec.

## File Structure Changes

```
index.html            (modified: new font links, importmap for three.js, restructured markup for glass panels/particles)
css/
  styles.css           (modified: new tokens, glass/glow utilities, restyled sections)
js/
  main.js               (modified: swap viewer360 init for viewer3d init)
  catalog.js              (modified: glass card markup/transition tweaks only — filtering logic unchanged)
  viewer3d.js              (NEW — replaces viewer360.js: Three.js scene setup, geometry, lights, drag-orbit controls, idle rotation)
  animations.js             (modified: add hero particle/parallax init, keep existing scroll-reveal/tilt)
data/
  products.js                (modified: remove now-unused spriteFolder/frameCount fields from p01)
assets/
  sprites/                    (REMOVED — no longer used)
```

`js/viewer360.js` is deleted and replaced by `js/viewer3d.js`.

## Out of Scope / Deferred

- Domain/DNS deployment (still deferred per original spec, unchanged).
- Real product photography (still using the existing flat category SVG icons for catalog cards — those are not part of this visual overhaul's scope, only their card *frame* styling changes).
