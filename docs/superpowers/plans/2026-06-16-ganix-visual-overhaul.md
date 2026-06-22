# Ganix Visual Overhaul ("Cyber-Fabrication") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the existing static Ganix catalog site from a flat dark theme to an immersive "Cyber-Fabrication" aesthetic — new typography, glassmorphism, neon glow, parallax/particle hero, glass-styled catalog/timeline/contact, and a real Three.js 3D rotating viewer replacing the old 2D sprite-sheet viewer.

**Architecture:** Same no-build static site. Three.js loaded via CDN `importmap` (ES modules, no bundler). New token layer added to `css/styles.css` for fonts/glow/glass. `js/viewer360.js` deleted, replaced by `js/viewer3d.js`. All existing catalog/filter/contact logic and markup IDs are preserved — this is a presentation-layer pass, not a rebuild.

**Tech Stack:** Vanilla HTML/CSS/JS (existing), Three.js r160+ via CDN importmap, Google Fonts (Orbitron + Sora) via `<link>`.

**Verification approach:** Manual browser checks via local static server (`python -m http.server 8000`), same as the original plan — no test framework introduced.

---

## File Structure (changes from current state)

```
index.html       (modified: font links, importmap, new section markup for glass/particles)
css/styles.css    (modified: new tokens + section restyles, additive — old rules not needed are removed)
js/main.js         (modified: swap viewer360 init -> viewer3d init, add particle/parallax init)
js/catalog.js       (modified: card markup gets glass classes; filter logic untouched)
js/viewer3d.js        (NEW — replaces js/viewer360.js)
js/animations.js       (modified: add initHeroParallax + initParticles, keep existing exports)
data/products.js         (modified: remove spriteFolder/frameCount from p01)
assets/sprites/            (DELETE — entire directory, no longer referenced)
js/viewer360.js              (DELETE — replaced by viewer3d.js)
```

---

### Task 1: Global theme tokens — fonts, glow, glass, grain

**Files:**
- Modify: `index.html` (head section, add font links + importmap)
- Modify: `css/styles.css` (add new tokens + grain overlay, near top of `:root`)

- [ ] **Step 1: Add font links and Three.js importmap to `index.html` `<head>`, right before the existing `<link rel="stylesheet" href="css/styles.css">` line**

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Sora:wght@400;600&display=swap" rel="stylesheet">
<script type="importmap">
{
  "imports": {
    "three": "https://unpkg.com/three@0.160.0/build/three.module.js"
  }
}
</script>
```

- [ ] **Step 2: Add new design tokens to the existing `:root` block in `css/styles.css` (insert these lines inside the existing `:root { ... }`, alongside the current tokens — do not remove any existing token)**

```css
  --font-display: "Orbitron", sans-serif;
  --font-body: "Sora", sans-serif;
  --glow-cyan: 0 0 12px rgba(0, 240, 255, 0.65), 0 0 32px rgba(0, 240, 255, 0.35);
  --glow-magenta: 0 0 12px rgba(255, 0, 170, 0.65), 0 0 32px rgba(255, 0, 170, 0.35);
  --glass-bg: rgba(26, 26, 40, 0.55);
  --glass-border: rgba(0, 240, 255, 0.25);
```

- [ ] **Step 3: Update the existing `body` rule's `font-family` to use the new body token, and add a grain overlay rule right after the `body` rule**

Change this existing line inside the `body` rule:
```css
  font-family: system-ui, sans-serif;
```
to:
```css
  font-family: var(--font-body);
  position: relative;
```

Then add immediately after the closing `}` of the `body` rule:

```css
body::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9999;
  opacity: 0.05;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
```

- [ ] **Step 4: Update the existing `h1, h2, h3` rule to use the display font**

Find:
```css
h1, h2, h3 {
  margin: 0 0 var(--space-sm) 0;
  font-weight: 700;
}
```
Replace with:
```css
h1, h2, h3 {
  margin: 0 0 var(--space-sm) 0;
  font-weight: 700;
  font-family: var(--font-display);
  letter-spacing: 0.03em;
}
```

- [ ] **Step 5: Verify** — re-read `index.html` head and `css/styles.css` `:root`/`body`/`h1,h2,h3` sections, confirm font links present, importmap valid JSON, new tokens added without removing old ones, grain overlay uses `pointer-events: none` (critical — without this, the fixed full-screen overlay would block all clicks on the page).

- [ ] **Step 6: Commit**

```bash
git add index.html css/styles.css
git commit -m "feat: add cyber-fabrication theme tokens (fonts, glow, glass, grain)"
```

---

### Task 2: Hero — parallax layers, particle drift, staggered reveal

**Files:**
- Modify: `index.html` (`#hero` section markup)
- Modify: `css/styles.css` (hero styles)
- Modify: `js/animations.js` (add `initHeroParallax`, `initParticles`)
- Modify: `js/main.js` (wire new init calls)

- [ ] **Step 1: Replace the existing `<section id="hero" class="hero">...</section>` block in `index.html` with:**

```html
<section id="hero" class="hero">
  <div class="hero-particles" id="hero-particles" aria-hidden="true"></div>
  <div class="hero-parallax" id="hero-parallax" aria-hidden="true">
    <div class="parallax-layer" data-depth="0.02"></div>
    <div class="parallax-layer" data-depth="0.05"></div>
    <div class="parallax-layer" data-depth="0.09"></div>
  </div>
  <div class="hero-content">
    <h1 class="reveal-text" style="--d:0">Ganix</h1>
    <h1 class="reveal-text reveal-sub" style="--d:1">Del diseño a lo real</h1>
    <p class="reveal-text" style="--d:2">Impresión 3D para ideas que antes solo existían en pantalla.</p>
    <a href="#catalog" class="cta reveal-text" style="--d:3">Ver catálogo</a>
  </div>
</section>
```

- [ ] **Step 2: Remove the old hero animation CSS from `css/styles.css`** — delete these existing rules (added in the original plan's Task 6, no longer used since the markup above replaces `.hero-anim`/`.layer`):

```css
.hero-anim {
  width: 120px;
  height: 100px;
  margin: 0 auto var(--space-md);
  position: relative;
}
.hero-anim .layer {
  position: absolute;
  bottom: calc(var(--i) * 16px);
  left: 10px;
  right: 10px;
  height: 14px;
  background: var(--color-accent-cyan);
  border-radius: 4px;
  opacity: 0;
  animation: layer-rise 1.6s ease forwards;
  animation-delay: calc(var(--i) * 0.25s);
}
@keyframes layer-rise {
  from { opacity: 0; transform: translateY(20px) scale(0.8); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
```

- [ ] **Step 3: Add new hero CSS to `css/styles.css` (append at end of file for now — later tasks append after this)**

```css
.hero {
  position: relative;
  text-align: center;
  padding-top: var(--space-xl);
  overflow: hidden;
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-parallax, .hero-particles {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.parallax-layer {
  position: absolute;
  inset: -10%;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.35;
  transition: transform 0.2s ease-out;
}
.parallax-layer:nth-child(1) { background: var(--color-accent-cyan); top: -20%; left: -10%; width: 50%; height: 50%; }
.parallax-layer:nth-child(2) { background: var(--color-accent-magenta); bottom: -20%; right: -10%; width: 55%; height: 55%; }
.parallax-layer:nth-child(3) { background: var(--color-bg-alt); top: 30%; left: 35%; width: 40%; height: 40%; opacity: 0.5; }

.hero-particles .particle {
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--color-accent-cyan);
  box-shadow: var(--glow-cyan);
  animation: particle-drift linear infinite;
}
@keyframes particle-drift {
  from { transform: translateY(0) translateX(0); opacity: 0; }
  10% { opacity: 0.8; }
  90% { opacity: 0.8; }
  to { transform: translateY(-120vh) translateX(20px); opacity: 0; }
}

.hero-content { position: relative; z-index: 1; }

.reveal-text {
  opacity: 0;
  transform: translateY(24px);
  animation: reveal-up 0.7s ease forwards;
  animation-delay: calc(var(--d) * 0.18s);
}
@keyframes reveal-up {
  to { opacity: 1; transform: translateY(0); }
}

.hero h1 {
  font-size: clamp(2.5rem, 8vw, 5rem);
  text-shadow: var(--glow-cyan);
}
.hero .reveal-sub {
  font-size: clamp(1.2rem, 4vw, 2rem);
  color: var(--color-text-dim);
  text-shadow: none;
}
```

- [ ] **Step 4: Add `initHeroParallax` and `initParticles` to `js/animations.js` (append, keep existing `initScrollReveal`/`initCardTilt` exports unchanged)**

```js
export function initHeroParallax(rootId) {
  const root = document.getElementById(rootId);
  if (!root) return;
  const layers = root.querySelectorAll(".parallax-layer");

  window.addEventListener("mousemove", (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    layers.forEach((layer) => {
      const depth = parseFloat(layer.dataset.depth);
      layer.style.transform = `translate(${x * depth * 100}px, ${y * depth * 100}px)`;
    });
  });
}

export function initParticles(containerId, count = 24) {
  const container = document.getElementById(containerId);
  if (!container) return;

  for (let i = 0; i < count; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${8 + Math.random() * 10}s`;
    particle.style.animationDelay = `${Math.random() * 10}s`;
    container.appendChild(particle);
  }
}
```

- [ ] **Step 5: Update `js/main.js`** — add the two new imports/calls, keep all existing ones:

```js
import { initCatalog } from "./catalog.js";
import { initScrollReveal, initCardTilt, initHeroParallax, initParticles } from "./animations.js";

console.log("Ganix site init");
initCatalog();
initScrollReveal(".timeline-step");
initCardTilt("#card-grid");
initHeroParallax("hero-parallax");
initParticles("hero-particles");
```

(Note: the `initViewer360` import/call is intentionally removed here — Task 4 replaces it with `initViewer3D`. If Task 4 hasn't run yet when you do this step, that's fine, just remove the old viewer360 line now since `js/viewer360.js` will be deleted in Task 4 anyway and leaving a dangling import would break the page.)

- [ ] **Step 6: Verify** — re-read `index.html`, `css/styles.css`, `js/animations.js`, `js/main.js`. Confirm `.hero-anim`/`.layer`/`@keyframes layer-rise` fully removed (no leftover dead CSS). Confirm `--d` custom property usage in `calc()` is valid. Confirm `js/main.js` no longer references `initViewer360`/`viewer360.js`.

- [ ] **Step 7: Commit**

```bash
git add index.html css/styles.css js/animations.js js/main.js
git commit -m "feat: add parallax/particle hero with staggered text reveal"
```

---

### Task 3: Catalog — glassmorphism cards

**Files:**
- Modify: `css/styles.css` (card/tab restyle)
- Modify: `js/catalog.js` (card markup gets new class, no logic change)

- [ ] **Step 1: In `js/catalog.js`, find the `renderCards` function's card creation block:**

```js
      const card = document.createElement("article");
      card.className = "card";
```

Change to:

```js
      const card = document.createElement("article");
      card.className = "card card-glass";
```

(This is the only change to `js/catalog.js` — filtering/rendering logic is untouched, only the class list on the generated card element.)

- [ ] **Step 2: In `css/styles.css`, find the existing `.card` rule (from the original plan):**

```css
.card {
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: var(--space-sm);
  transition: transform var(--transition-fast);
}
```

Replace with:

```css
.card {
  border-radius: var(--radius);
  padding: var(--space-sm);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}
.card-glass {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
```

- [ ] **Step 3: Update the existing `@media (hover: hover) { .card:hover { ... } }` rule (modified in the original plan's Task 10) to add glow:**

Find:
```css
@media (hover: hover) {
  .card:hover { border-color: var(--color-accent-magenta); }
}
```
Replace with:
```css
@media (hover: hover) {
  .card:hover { border-color: var(--color-accent-magenta); box-shadow: var(--glow-magenta); }
}
```

- [ ] **Step 4: Add a staggered re-entry animation for cards on filter change. In `css/styles.css`, add:**

```css
.card {
  animation: card-in 0.4s ease backwards;
}
@keyframes card-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
```

- [ ] **Step 5: Verify** — re-read `js/catalog.js` and confirm only the `className` line changed (no other diff). Re-read `css/styles.css`, confirm `.card`/`.card-glass` split matches, confirm no duplicate `.card:hover` rules, confirm `backdrop-filter` has the `-webkit-` prefix for Safari support.

- [ ] **Step 6: Commit**

```bash
git add js/catalog.js css/styles.css
git commit -m "feat: restyle catalog cards as glassmorphism panels"
```

---

### Task 4: Featured viewer — real Three.js 3D scene

**Files:**
- Create: `js/viewer3d.js`
- Delete: `js/viewer360.js`
- Delete: `assets/sprites/` (entire directory)
- Modify: `index.html` (`#featured` section markup)
- Modify: `js/main.js` (swap viewer init)
- Modify: `data/products.js` (remove unused fields from `p01`)
- Modify: `css/styles.css` (featured/viewer restyle)

- [ ] **Step 1: Delete the old viewer files**

```bash
git rm js/viewer360.js
git rm -r assets/sprites
```

- [ ] **Step 2: In `data/products.js`, find the `p01` entry:**

```js
  { id: "p01", name: "Shuriken Naruto Imantado", category: "anime", shortDescription: "Shuriken decorativo con imanes para refrigerador.", image: "assets/img/cat-anime.svg", spriteFolder: "assets/sprites/shuriken", frameCount: 12 },
```

Replace with (removing the now-dead `spriteFolder`/`frameCount` fields):

```js
  { id: "p01", name: "Shuriken Naruto Imantado", category: "anime", shortDescription: "Shuriken decorativo con imanes para refrigerador.", image: "assets/img/cat-anime.svg" },
```

- [ ] **Step 3: Replace the `<section id="featured" class="featured">...</section>` block in `index.html` with:**

```html
<section id="featured" class="featured">
  <h2>Producto Destacado — Vista 3D</h2>
  <p>Arrastra para girar la pieza en tiempo real.</p>
  <div class="viewer3d-frame">
    <div class="viewer3d-canvas" id="viewer3d-canvas"></div>
  </div>
</section>
```

- [ ] **Step 4: Create `js/viewer3d.js` with a full Three.js scene: low-poly shuriken geometry (built from a Three.js `ShapeGeometry` star outline extruded), key + rim lighting, soft contact shadow via a transparent shadow-catcher plane, mouse/touch drag-to-orbit, idle auto-rotation.**

```js
import * as THREE from "three";

export function initViewer3D(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 1.2, 4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // Build a 4-point star (shuriken-like) shape and extrude it into low-poly geometry
  const starShape = new THREE.Shape();
  const points = 4;
  const outerR = 1.1;
  const innerR = 0.35;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i / (points * 2)) * Math.PI * 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const extrudeSettings = { depth: 0.15, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 };
  const geometry = new THREE.ExtrudeGeometry(starShape, extrudeSettings);
  geometry.center();

  const material = new THREE.MeshStandardMaterial({
    color: 0xcfd2da,
    metalness: 0.6,
    roughness: 0.35,
    emissive: 0x00f0ff,
    emissiveIntensity: 0.08,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.rotation.x = Math.PI / 2.6;
  scene.add(mesh);

  // Shadow-catcher plane beneath the object
  const shadowPlaneGeo = new THREE.PlaneGeometry(6, 6);
  const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.35 });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.1;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  // Key light (cyan-tinted) + rim light (magenta-tinted) + soft ambient fill
  const keyLight = new THREE.DirectionalLight(0x00f0ff, 1.4);
  keyLight.position.set(3, 4, 3);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xff00aa, 0.8);
  rimLight.position.set(-3, 1, -2);
  scene.add(rimLight);

  const ambient = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambient);

  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let rotationVelocityY = 0.004;

  function onDragStart(x, y) {
    isDragging = true;
    lastX = x;
    lastY = y;
  }
  function onDragMove(x, y) {
    if (!isDragging) return;
    const deltaX = x - lastX;
    const deltaY = y - lastY;
    mesh.rotation.z += deltaX * 0.01;
    mesh.rotation.x += deltaY * 0.01;
    rotationVelocityY = deltaX * 0.0005;
    lastX = x;
    lastY = y;
  }
  function onDragEnd() { isDragging = false; }

  container.addEventListener("mousedown", (e) => onDragStart(e.clientX, e.clientY));
  window.addEventListener("mousemove", (e) => onDragMove(e.clientX, e.clientY));
  window.addEventListener("mouseup", onDragEnd);

  container.addEventListener("touchstart", (e) => onDragStart(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  container.addEventListener("touchmove", (e) => onDragMove(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  container.addEventListener("touchend", onDragEnd);

  function animate() {
    requestAnimationFrame(animate);
    if (!isDragging) {
      mesh.rotation.z += rotationVelocityY;
    }
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}
```

- [ ] **Step 5: Update `js/main.js`** — add the viewer3d import/call (this completes the swap started in Task 2 Step 5):

```js
import { initCatalog } from "./catalog.js";
import { initScrollReveal, initCardTilt, initHeroParallax, initParticles } from "./animations.js";
import { initViewer3D } from "./viewer3d.js";

console.log("Ganix site init");
initCatalog();
initScrollReveal(".timeline-step");
initCardTilt("#card-grid");
initHeroParallax("hero-parallax");
initParticles("hero-particles");
initViewer3D("viewer3d-canvas");
```

- [ ] **Step 6: Replace the old `.viewer360` rules in `css/styles.css` (from the original plan's Task 8) with new frame styles. Find:**

```css
.featured { text-align: center; }
.viewer360 {
  width: 280px;
  height: 280px;
  margin: var(--space-md) auto 0;
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  cursor: grab;
  user-select: none;
  display: flex;
  align-items: center;
  justify-content: center;
}
.viewer360:active { cursor: grabbing; }
.viewer360 img { width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
```

Replace with:

```css
.featured { text-align: center; }
.viewer3d-frame {
  width: min(420px, 90vw);
  height: 420px;
  margin: var(--space-md) auto 0;
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: var(--glow-cyan);
  cursor: grab;
  user-select: none;
  overflow: hidden;
}
.viewer3d-frame:active { cursor: grabbing; }
.viewer3d-canvas {
  width: 100%;
  height: 100%;
}
```

- [ ] **Step 7: Verify.** Re-read `js/viewer3d.js`, `js/main.js`, `index.html`, `css/styles.css`, `data/products.js`. Confirm `js/viewer360.js` and `assets/sprites/` no longer exist (`git status` should show them as deleted). Confirm no remaining references to `viewer360` or `assets/sprites` anywhere in the codebase — run:

```bash
grep -ril "viewer360\|sprites/shuriken" . --include="*.js" --include="*.html"
```
Expected: no output (no matches).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: replace sprite-sheet viewer with real Three.js 3D viewer"
```

---

### Task 5: Process timeline — glass panels + connecting progress line

**Files:**
- Modify: `css/styles.css` (timeline restyle)

- [ ] **Step 1: Find the existing `.timeline-step` rule (from the original plan's Task 9):**

```css
.timeline-step {
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: var(--space-sm);
  text-align: center;
  opacity: 0;
  transform: translateY(20px);
  transition: opacity var(--transition-mid), transform var(--transition-mid);
}
```

Replace with:

```css
.timeline-step {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  padding: var(--space-sm);
  text-align: center;
  opacity: 0;
  transform: translateY(20px);
  transition: opacity var(--transition-mid), transform var(--transition-mid), box-shadow var(--transition-mid);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.timeline-step.in-view {
  box-shadow: var(--glow-cyan);
}
```

(Note: `.timeline-step.in-view { opacity: 1; transform: translateY(0); }` already exists from the original plan — keep that rule as-is, just add the new `.timeline-step.in-view { box-shadow: ... }` rule alongside it, don't replace the opacity/transform one.)

- [ ] **Step 2: Find the existing `.step-num` rule and add a glow:**

```css
.step-num {
  display: inline-block;
  width: 32px;
  height: 32px;
  line-height: 32px;
  border-radius: 50%;
  background: var(--color-accent-magenta);
  color: var(--color-bg);
  font-weight: 700;
  margin-bottom: var(--space-xs);
}
```

Replace with:

```css
.step-num {
  display: inline-block;
  width: 32px;
  height: 32px;
  line-height: 32px;
  border-radius: 50%;
  background: var(--color-accent-magenta);
  color: var(--color-bg);
  font-weight: 700;
  margin-bottom: var(--space-xs);
  box-shadow: var(--glow-magenta);
}
```

- [ ] **Step 3: Add a connecting line behind the timeline steps. Find the existing `.timeline` rule:**

```css
.timeline {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-md);
}
```

Replace with:

```css
.timeline {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-md);
  position: relative;
}
.timeline::before {
  content: "";
  position: absolute;
  top: 16px;
  left: 5%;
  right: 5%;
  height: 2px;
  background: linear-gradient(90deg, var(--color-accent-cyan), var(--color-accent-magenta));
  opacity: 0.4;
  z-index: 0;
}
```

- [ ] **Step 4: Verify** — re-read `css/styles.css`, confirm `.timeline-step.in-view` now has two separate rules (opacity/transform one preserved from original, new box-shadow one added), confirm no duplicate `.timeline`/`.step-num` selectors.

- [ ] **Step 5: Commit**

```bash
git add css/styles.css
git commit -m "feat: restyle process timeline with glass panels and connecting line"
```

---

### Task 6: Contact — glow/glass restyle

**Files:**
- Modify: `css/styles.css` (contact button/links restyle only — no HTML/link changes)

- [ ] **Step 1: Find the existing `.whatsapp-btn` rule:**

```css
.whatsapp-btn {
  display: inline-block;
  margin-top: var(--space-sm);
  padding: var(--space-xs) var(--space-md);
  background: #25d366;
  color: #0a0a0f;
  border-radius: var(--radius);
  font-weight: 700;
  transition: opacity var(--transition-fast);
}
.whatsapp-btn:hover { opacity: 0.85; }
```

Replace with:

```css
.whatsapp-btn {
  display: inline-block;
  margin-top: var(--space-sm);
  padding: var(--space-xs) var(--space-md);
  background: #25d366;
  color: #0a0a0f;
  border-radius: var(--radius);
  font-weight: 700;
  font-family: var(--font-display);
  letter-spacing: 0.02em;
  box-shadow: 0 0 16px rgba(37, 211, 102, 0.5);
  transition: opacity var(--transition-fast), box-shadow var(--transition-fast);
}
.whatsapp-btn:hover { opacity: 0.85; box-shadow: 0 0 28px rgba(37, 211, 102, 0.8); }
```

- [ ] **Step 2: Find the existing `.social-links a` rule:**

```css
.social-links a { color: var(--color-text-dim); border-bottom: 1px solid transparent; transition: color var(--transition-fast), border-color var(--transition-fast); }
.social-links a:hover { color: var(--color-accent-cyan); border-color: var(--color-accent-cyan); }
```

Replace with:

```css
.social-links a { color: var(--color-text-dim); border-bottom: 1px solid transparent; transition: color var(--transition-fast), border-color var(--transition-fast), text-shadow var(--transition-fast); font-family: var(--font-display); }
.social-links a:hover { color: var(--color-accent-cyan); border-color: var(--color-accent-cyan); text-shadow: var(--glow-cyan); }
```

- [ ] **Step 3: Verify** — re-read `css/styles.css`, confirm `index.html`'s `#contact` markup (hrefs, `target="_blank"`, `rel="noopener"`) is untouched — this task is CSS-only.

```bash
git diff index.html
```
Expected: no output (no changes to index.html in this task).

- [ ] **Step 4: Commit**

```bash
git add css/styles.css
git commit -m "feat: add glow styling to contact button and social links"
```

---

## Self-Review Notes

- **Spec coverage:** Global theme/fonts/glow/glass/grain (Task 1), hero parallax/particles/staggered reveal (Task 2), catalog glassmorphism (Task 3), real Three.js 3D viewer replacing sprite viewer (Task 4), timeline glass+connecting line (Task 5), contact glow (Task 6). All sections from the spec are covered. Three.js loaded via CDN importmap per spec's "no bundler" constraint. `p01`'s dead `spriteFolder`/`frameCount` fields removed per spec. `assets/sprites/` and `js/viewer360.js` deleted per spec's file structure section.
- **Placeholder scan:** No TBD/TODO. All CSS/JS is complete, runnable code, not pseudocode.
- **Type/name consistency:** `initViewer3D` (Task 4) matches the import name used in `js/main.js` (Task 4 Step 5, which supersedes Task 2 Step 5's intentionally-temporary removal of the old viewer call). `initHeroParallax`/`initParticles` (Task 2) export names match their `js/main.js` import. `.card-glass` class added in Task 3 is additive to the existing `.card` class (both applied together: `card.className = "card card-glass"`), consistent with `.card`'s base rule (padding/radius/transition) staying in `.card` and visual glass treatment moving to `.card-glass` — no orphaned selectors. `.viewer3d-frame`/`.viewer3d-canvas` (Task 4) match the IDs/classes used in the `index.html` markup from the same task and the `containerId` argument passed to `initViewer3D("viewer3d-canvas")` in `js/main.js`.
- **Sequencing note:** Task 2 Step 5 temporarily removes the `initViewer360` line from `js/main.js` (since Task 2 happens before Task 4 deletes `viewer360.js`, leaving that import in place would break the page once Task 4 deletes the file it points to — but having it reference a soon-to-be-deleted file between Task 2 and Task 4 is itself a temporary broken state for the 3D viewer feature specifically, which is acceptable mid-plan since each task is reviewed/committed independently and the prior working `viewer360.js` file still physically exists on disk until Task 4 runs). Task 4 Step 5 then adds the real `initViewer3D` call back. If tasks are executed strictly in order 1→6, the site has no 3D/360 viewer functioning only between the Task 2 commit and the Task 4 commit — both commits land in the same overall execution pass, so this gap is never visible in the final state on `main`.
