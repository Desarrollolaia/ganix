# Ganix Interactive Catalog Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static, no-framework HTML/CSS/JS demo site for Ganix (3D printing) with an interactive product catalog, a drag-to-rotate 360° viewer, scroll animations, and a WhatsApp/social contact section.

**Architecture:** Single `index.html` page with sectioned content, styled via one CSS file using custom properties, and behavior split across small focused JS modules (`catalog.js`, `viewer360.js`, `animations.js`, `main.js`) that read from a single data file (`data/products.js`). No build step, no backend — opened directly via a local static server for verification.

**Tech Stack:** Plain HTML5, CSS3 (custom properties, grid/flexbox, transitions), vanilla JS (ES modules), inline SVG for placeholder art and hero animation. Python's `http.server` (already on most systems) used locally to serve files for manual verification, since `file://` blocks ES module imports.

**Verification approach:** This is a static frontend demo with no test framework in scope. Each task's "test" step is a manual browser check against concrete expected behavior (what should render, what should happen on interaction), run via a local static server. No unit test suite is introduced — that would be over-engineering for a no-backend demo site.

---

## File Structure (final state)

```
index.html
css/
  styles.css
js/
  main.js
  catalog.js
  viewer360.js
  animations.js
data/
  products.js
assets/
  img/
    cat-anime.svg
    cat-gaming.svg
    cat-home.svg
    cat-pets.svg
    cat-gadgets.svg
    cat-jewelry.svg
  sprites/
    shuriken/frame-00.svg ... frame-11.svg
```

---

### Task 1: Project skeleton and local server check

**Files:**
- Create: `index.html`
- Create: `css/styles.css`
- Create: `js/main.js`

- [ ] **Step 1: Create minimal `index.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ganix — Impresión 3D</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <h1>Ganix</h1>
  <script type="module" src="js/main.js"></script>
</body>
</html>
```

- [ ] **Step 2: Create empty `css/styles.css` with a single visible marker rule**

```css
body {
  margin: 0;
  background: #0a0a0f;
  color: #e6e6f0;
  font-family: system-ui, sans-serif;
}
```

- [ ] **Step 3: Create `js/main.js` with a console log to confirm module loading**

```js
console.log("Ganix site init");
```

- [ ] **Step 4: Serve and verify in browser**

Run: `cd "C:\Users\eddyg\Documents\proyectos claude\ganix new" && python -m http.server 8000`
Open: `http://localhost:8000/`
Expected: page shows "Ganix" heading on dark background; browser console shows "Ganix site init" with no errors.

- [ ] **Step 5: Commit**

```bash
git add index.html css/styles.css js/main.js
git commit -m "feat: add project skeleton for Ganix catalog site"
```

---

### Task 2: CSS design tokens and base layout

**Files:**
- Modify: `css/styles.css`

- [ ] **Step 1: Add `:root` custom properties and base reset to `css/styles.css`**

```css
:root {
  --color-bg: #0a0a0f;
  --color-bg-alt: #14141f;
  --color-text: #e6e6f0;
  --color-text-dim: #9a9ab0;
  --color-accent-cyan: #00f0ff;
  --color-accent-magenta: #ff00aa;
  --color-card-bg: #1a1a28;
  --color-border: #2a2a3a;

  --space-xs: 0.5rem;
  --space-sm: 1rem;
  --space-md: 2rem;
  --space-lg: 4rem;
  --space-xl: 8rem;

  --radius: 12px;
  --transition-fast: 0.2s ease;
  --transition-mid: 0.4s ease;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}

section {
  padding: var(--space-lg) var(--space-md);
  max-width: 1200px;
  margin: 0 auto;
}

h1, h2, h3 {
  margin: 0 0 var(--space-sm) 0;
  font-weight: 700;
}

a { color: var(--color-accent-cyan); text-decoration: none; }
```

- [ ] **Step 2: Verify in browser**

Refresh `http://localhost:8000/`
Expected: dark background persists, no console errors, layout unchanged (no visible regression since body/section rules are additive).

- [ ] **Step 3: Commit**

```bash
git add css/styles.css
git commit -m "feat: add design tokens and base layout styles"
```

---

### Task 3: Product data model

**Files:**
- Create: `data/products.js`

- [ ] **Step 1: Write `data/products.js` with the full placeholder catalog (6 categories, 3 products each = 18 products)**

```js
export const categories = [
  { id: "anime", label: "Anime / Geek" },
  { id: "gaming", label: "Gaming / Miniaturas" },
  { id: "home", label: "Hogar" },
  { id: "pets", label: "Mascotas" },
  { id: "gadgets", label: "Gadgets" },
  { id: "jewelry", label: "Joyería" },
];

export const products = [
  { id: "p01", name: "Shuriken Naruto Imantado", category: "anime", shortDescription: "Shuriken decorativo con imanes para refrigerador.", image: "assets/img/cat-anime.svg", spriteFolder: "assets/sprites/shuriken", frameCount: 12 },
  { id: "p02", name: "Katana Soporte de Pared", category: "anime", shortDescription: "Soporte mural para exhibir katana o espada decorativa.", image: "assets/img/cat-anime.svg" },
  { id: "p03", name: "Figura Articulada Ninja", category: "anime", shortDescription: "Figura articulada estilo anime, posable.", image: "assets/img/cat-anime.svg" },

  { id: "p04", name: "Miniatura Dragón Articulado", category: "gaming", shortDescription: "Dragón articulado imprimible de una sola pieza.", image: "assets/img/cat-gaming.svg" },
  { id: "p05", name: "Set Miniaturas D&D", category: "gaming", shortDescription: "Set de miniaturas para juegos de mesa tipo D&D.", image: "assets/img/cat-gaming.svg" },
  { id: "p06", name: "Organizador de Dados", category: "gaming", shortDescription: "Torre y bandeja para dados de mesa.", image: "assets/img/cat-gaming.svg" },

  { id: "p07", name: "Soporte para Casco", category: "home", shortDescription: "Soporte de pared o escritorio para casco de moto/gaming.", image: "assets/img/cat-home.svg" },
  { id: "p08", name: "Organizador de Especias Modular", category: "home", shortDescription: "Sistema apilable de organizadores de especias.", image: "assets/img/cat-home.svg" },
  { id: "p09", name: "Pasacables de Escritorio", category: "home", shortDescription: "Organizador de cables para escritorio.", image: "assets/img/cat-home.svg" },

  { id: "p10", name: "Comedero Antiansiedad", category: "pets", shortDescription: "Comedero lento para mascotas, reduce ansiedad al comer.", image: "assets/img/cat-pets.svg" },
  { id: "p11", name: "Placa de Identificación", category: "pets", shortDescription: "Placa personalizada para collar de mascota.", image: "assets/img/cat-pets.svg" },
  { id: "p12", name: "Dispensador de Premios", category: "pets", shortDescription: "Dispensador interactivo de premios para mascotas.", image: "assets/img/cat-pets.svg" },

  { id: "p13", name: "Soporte para Celular Articulado", category: "gadgets", shortDescription: "Soporte ajustable de escritorio para celular.", image: "assets/img/cat-gadgets.svg" },
  { id: "p14", name: "Soporte para Audífonos", category: "gadgets", shortDescription: "Soporte de escritorio para audífonos.", image: "assets/img/cat-gadgets.svg" },
  { id: "p15", name: "Clip Organizador de Bolsas", category: "gadgets", shortDescription: "Clips reutilizables para cerrar bolsas de cocina.", image: "assets/img/cat-gadgets.svg" },

  { id: "p16", name: "Anillo Geométrico", category: "jewelry", shortDescription: "Anillo de diseño geométrico minimalista.", image: "assets/img/cat-jewelry.svg" },
  { id: "p17", name: "Aretes Modulares", category: "jewelry", shortDescription: "Aretes ligeros de diseño modular intercambiable.", image: "assets/img/cat-jewelry.svg" },
  { id: "p18", name: "Dije Personalizado", category: "jewelry", shortDescription: "Dije personalizable con nombre o ícono.", image: "assets/img/cat-jewelry.svg" },
];
```

- [ ] **Step 2: Verify with a quick Node check (syntax only, no test framework needed)**

Run: `node -e "import('./data/products.js').then(m => console.log(m.products.length, m.categories.length))"`
Expected output: `18 6`

- [ ] **Step 3: Commit**

```bash
git add data/products.js
git commit -m "feat: add product and category data model"
```

---

### Task 4: Placeholder category SVG assets

**Files:**
- Create: `assets/img/cat-anime.svg`
- Create: `assets/img/cat-gaming.svg`
- Create: `assets/img/cat-home.svg`
- Create: `assets/img/cat-pets.svg`
- Create: `assets/img/cat-gadgets.svg`
- Create: `assets/img/cat-jewelry.svg`

- [ ] **Step 1: Create one simple geometric placeholder SVG per category (example for `cat-anime.svg`, repeat pattern with different shape/color per category)**

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
  <rect width="300" height="300" fill="#1a1a28"/>
  <polygon points="150,40 260,150 150,260 40,150" fill="none" stroke="#ff00aa" stroke-width="6"/>
  <circle cx="150" cy="150" r="40" fill="#ff00aa" opacity="0.3"/>
</svg>
```

Repeat with distinct shapes/colors for `cat-gaming.svg` (hexagon, cyan), `cat-home.svg` (rounded square, white), `cat-pets.svg` (paw-like circles cluster, orange), `cat-gadgets.svg` (chip/circuit lines, cyan), `cat-jewelry.svg` (gem facet shape, magenta). Each file is self-contained, no shared dependencies.

- [ ] **Step 2: Verify files render**

Open each SVG path directly in browser, e.g. `http://localhost:8000/assets/img/cat-anime.svg`
Expected: each renders a distinct flat-color geometric icon, no broken image.

- [ ] **Step 3: Commit**

```bash
git add assets/img/
git commit -m "feat: add placeholder category SVG illustrations"
```

---

### Task 5: Sprite frames for 360 viewer (featured product)

**Files:**
- Create: `assets/sprites/shuriken/frame-00.svg` through `frame-11.svg`

- [ ] **Step 1: Generate 12 SVG frames simulating rotation by rotating an inner `<g>` transform per frame**

```html
<!-- frame-00.svg through frame-11.svg: only the rotate() angle changes, in 30deg increments (0, 30, 60 ... 330) -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
  <rect width="300" height="300" fill="#0a0a0f"/>
  <g transform="translate(150,150) rotate(0)">
    <polygon points="0,-90 25,-25 90,0 25,25 0,90 -25,25 -90,0 -25,-25" fill="#cfd2da" stroke="#00f0ff" stroke-width="3"/>
    <circle r="12" fill="#00f0ff"/>
  </g>
</svg>
```

For `frame-01.svg` use `rotate(30)`, `frame-02.svg` use `rotate(60)`, continuing in 30° increments through `frame-11.svg` with `rotate(330)`.

- [ ] **Step 2: Verify a few frames render with different rotation**

Open `http://localhost:8000/assets/sprites/shuriken/frame-00.svg` and `frame-06.svg`
Expected: shuriken shape visibly rotated ~180° between the two frames.

- [ ] **Step 3: Commit**

```bash
git add assets/sprites/
git commit -m "feat: add shuriken sprite frames for 360 viewer demo"
```

---

### Task 6: Hero section markup and layer-build animation

**Files:**
- Modify: `index.html`
- Modify: `css/styles.css`

- [ ] **Step 1: Replace `index.html` body content with full section skeleton (hero only for now, other sections as empty placeholders to fill in later tasks)**

```html
<body>
  <header class="site-header">
    <div class="logo">GANIX</div>
  </header>

  <section id="hero" class="hero">
    <div class="hero-anim" aria-hidden="true">
      <div class="layer" style="--i:0"></div>
      <div class="layer" style="--i:1"></div>
      <div class="layer" style="--i:2"></div>
      <div class="layer" style="--i:3"></div>
      <div class="layer" style="--i:4"></div>
    </div>
    <h1>Ganix — Del diseño a lo real</h1>
    <p>Impresión 3D para ideas que antes solo existían en pantalla.</p>
    <a href="#catalog" class="cta">Ver catálogo</a>
  </section>

  <section id="catalog" class="catalog"></section>
  <section id="featured" class="featured"></section>
  <section id="process" class="process"></section>
  <section id="contact" class="contact"></section>

  <footer class="site-footer">
    <p>&copy; 2026 Ganix</p>
  </footer>

  <script type="module" src="js/main.js"></script>
</body>
```

- [ ] **Step 2: Add hero + layer animation CSS to `css/styles.css`**

```css
.site-header {
  display: flex;
  align-items: center;
  padding: var(--space-sm) var(--space-md);
}
.logo {
  font-weight: 800;
  letter-spacing: 0.1em;
  color: var(--color-accent-cyan);
}

.hero {
  text-align: center;
  padding-top: var(--space-xl);
}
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

.cta {
  display: inline-block;
  margin-top: var(--space-md);
  padding: var(--space-xs) var(--space-md);
  border: 1px solid var(--color-accent-cyan);
  border-radius: var(--radius);
  transition: background var(--transition-fast);
}
.cta:hover { background: rgba(0,240,255,0.1); }

.site-footer {
  text-align: center;
  padding: var(--space-md);
  color: var(--color-text-dim);
}
```

- [ ] **Step 3: Verify in browser**

Refresh `http://localhost:8000/`
Expected: header with "GANIX" logo, hero with 5 cyan bars animating upward in sequence on load, heading/tagline/CTA visible, empty sections below with no layout break.

- [ ] **Step 4: Commit**

```bash
git add index.html css/styles.css
git commit -m "feat: add hero section with layer-build animation"
```

---

### Task 7: Catalog rendering and category filter

**Files:**
- Create: `js/catalog.js`
- Modify: `js/main.js`
- Modify: `index.html`
- Modify: `css/styles.css`

- [ ] **Step 1: Add catalog markup scaffold inside `#catalog` in `index.html`**

```html
<section id="catalog" class="catalog">
  <h2>Catálogo</h2>
  <div class="filter-tabs" id="filter-tabs"></div>
  <div class="card-grid" id="card-grid"></div>
</section>
```

- [ ] **Step 2: Write `js/catalog.js`**

```js
import { categories, products } from "../data/products.js";

function renderTabs(container, onSelect) {
  const allTab = document.createElement("button");
  allTab.textContent = "Todos";
  allTab.className = "filter-tab active";
  allTab.dataset.category = "all";
  container.appendChild(allTab);

  categories.forEach((cat) => {
    const tab = document.createElement("button");
    tab.textContent = cat.label;
    tab.className = "filter-tab";
    tab.dataset.category = cat.id;
    container.appendChild(tab);
  });

  container.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-tab");
    if (!btn) return;
    container.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");
    onSelect(btn.dataset.category);
  });
}

function renderCards(container, list) {
  container.classList.add("fade-out");
  setTimeout(() => {
    container.innerHTML = "";
    list.forEach((p) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <h3>${p.name}</h3>
        <p>${p.shortDescription}</p>
      `;
      container.appendChild(card);
    });
    container.classList.remove("fade-out");
  }, 150);
}

export function initCatalog() {
  const tabsEl = document.getElementById("filter-tabs");
  const gridEl = document.getElementById("card-grid");

  renderCards(gridEl, products);
  renderTabs(tabsEl, (categoryId) => {
    const filtered = categoryId === "all" ? products : products.filter((p) => p.category === categoryId);
    renderCards(gridEl, filtered);
  });
}
```

- [ ] **Step 3: Wire into `js/main.js`**

```js
import { initCatalog } from "./catalog.js";

console.log("Ganix site init");
initCatalog();
```

- [ ] **Step 4: Add catalog/card/tab CSS to `css/styles.css`**

```css
.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs);
  margin-bottom: var(--space-md);
}
.filter-tab {
  background: transparent;
  color: var(--color-text-dim);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 0.4rem 0.9rem;
  cursor: pointer;
  transition: all var(--transition-fast);
}
.filter-tab:hover { color: var(--color-text); border-color: var(--color-accent-cyan); }
.filter-tab.active {
  color: var(--color-bg);
  background: var(--color-accent-cyan);
  border-color: var(--color-accent-cyan);
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-sm);
  transition: opacity var(--transition-fast);
}
.card-grid.fade-out { opacity: 0; }

.card {
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: var(--space-sm);
  transition: transform var(--transition-fast);
}
.card img { width: 100%; height: 140px; object-fit: cover; border-radius: var(--radius); }
.card h3 { font-size: 1rem; margin-top: var(--space-xs); }
.card p { font-size: 0.85rem; color: var(--color-text-dim); }

@media (hover: hover) {
  .card:hover { transform: translateY(-4px); border-color: var(--color-accent-magenta); }
}
```

- [ ] **Step 5: Verify in browser**

Refresh `http://localhost:8000/`
Expected: "Todos" + 6 category tabs render; grid shows 18 cards initially; clicking a category tab (e.g. "Mascotas") fades grid and re-renders with only that category's 3 cards; active tab highlighted cyan.

- [ ] **Step 6: Commit**

```bash
git add index.html js/catalog.js js/main.js css/styles.css
git commit -m "feat: render product catalog with category filtering"
```

---

### Task 8: 360° drag viewer for featured product

**Files:**
- Create: `js/viewer360.js`
- Modify: `js/main.js`
- Modify: `index.html`
- Modify: `css/styles.css`

- [ ] **Step 1: Add featured section markup in `index.html`**

```html
<section id="featured" class="featured">
  <h2>Producto Destacado — Vista 360°</h2>
  <p>Arrastra para girar la pieza.</p>
  <div class="viewer360" id="viewer-shuriken" data-folder="assets/sprites/shuriken" data-frames="12">
    <img id="viewer-shuriken-img" src="assets/sprites/shuriken/frame-00.svg" alt="Shuriken Naruto Imantado vista 360" draggable="false">
  </div>
</section>
```

- [ ] **Step 2: Write `js/viewer360.js`**

```js
export function initViewer360(rootId) {
  const root = document.getElementById(rootId);
  if (!root) return;
  const img = root.querySelector("img");
  const folder = root.dataset.folder;
  const frameCount = parseInt(root.dataset.frames, 10);

  let currentFrame = 0;
  let isDragging = false;
  let lastX = 0;

  function setFrame(index) {
    currentFrame = ((index % frameCount) + frameCount) % frameCount;
    const padded = String(currentFrame).padStart(2, "0");
    img.src = `${folder}/frame-${padded}.svg`;
  }

  function onDragStart(x) {
    isDragging = true;
    lastX = x;
  }
  function onDragMove(x) {
    if (!isDragging) return;
    const delta = x - lastX;
    if (Math.abs(delta) > 8) {
      setFrame(currentFrame + (delta > 0 ? 1 : -1));
      lastX = x;
    }
  }
  function onDragEnd() { isDragging = false; }

  root.addEventListener("mousedown", (e) => onDragStart(e.clientX));
  window.addEventListener("mousemove", (e) => onDragMove(e.clientX));
  window.addEventListener("mouseup", onDragEnd);

  root.addEventListener("touchstart", (e) => onDragStart(e.touches[0].clientX), { passive: true });
  root.addEventListener("touchmove", (e) => onDragMove(e.touches[0].clientX), { passive: true });
  root.addEventListener("touchend", onDragEnd);
}
```

- [ ] **Step 3: Wire into `js/main.js`**

```js
import { initCatalog } from "./catalog.js";
import { initViewer360 } from "./viewer360.js";

console.log("Ganix site init");
initCatalog();
initViewer360("viewer-shuriken");
```

- [ ] **Step 4: Add viewer CSS to `css/styles.css`**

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

- [ ] **Step 5: Verify in browser**

Refresh `http://localhost:8000/`, scroll to "Producto Destacado"
Expected: shuriken placeholder image shown in a square panel; click-dragging left/right inside the panel changes the rotation frame (image visibly rotates in 30° steps); same works with touch drag on a mobile-width browser window (use devtools device toolbar).

- [ ] **Step 6: Commit**

```bash
git add index.html js/viewer360.js js/main.js css/styles.css
git commit -m "feat: add drag-to-rotate 360 viewer for featured product"
```

---

### Task 9: Process timeline section

**Files:**
- Modify: `index.html`
- Modify: `css/styles.css`

- [ ] **Step 1: Add timeline markup in `index.html`**

```html
<section id="process" class="process">
  <h2>Cómo se hace</h2>
  <ol class="timeline">
    <li class="timeline-step"><span class="step-num">1</span><h3>Diseño</h3><p>Modelado 3D de tu idea o personaje.</p></li>
    <li class="timeline-step"><span class="step-num">2</span><h3>Slicing</h3><p>Preparación del modelo en capas para impresión.</p></li>
    <li class="timeline-step"><span class="step-num">3</span><h3>Impresión</h3><p>La impresora deposita material capa por capa.</p></li>
    <li class="timeline-step"><span class="step-num">4</span><h3>Acabado</h3><p>Lijado, pintura o ensamblado final.</p></li>
  </ol>
</section>
```

- [ ] **Step 2: Add timeline CSS to `css/styles.css`**

```css
.timeline {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-md);
}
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
.timeline-step.in-view { opacity: 1; transform: translateY(0); }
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

- [ ] **Step 3: Verify in browser**

Refresh, scroll to "Cómo se hace"
Expected: 4 steps render in a responsive grid (stacked on narrow viewport). They'll appear at full opacity for now since `.in-view` isn't toggled yet — that's added in Task 10.

- [ ] **Step 4: Commit**

```bash
git add index.html css/styles.css
git commit -m "feat: add process timeline section"
```

---

### Task 10: Scroll-reveal and hover-tilt animations

**Files:**
- Create: `js/animations.js`
- Modify: `js/main.js`
- Modify: `css/styles.css`

- [ ] **Step 1: Default timeline steps to hidden state in `css/styles.css` (change base rule)**

Confirm `.timeline-step` already has `opacity: 0; transform: translateY(20px);` as base and `.in-view` as the revealed state (already true from Task 9 — no change needed, just verifying the contract `animations.js` will rely on).

- [ ] **Step 2: Write `js/animations.js`**

```js
export function initScrollReveal(selector) {
  const elements = document.querySelectorAll(selector);
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  elements.forEach((el) => observer.observe(el));
}

export function initCardTilt(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  container.addEventListener("mousemove", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(600px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
  });

  container.addEventListener("mouseleave", (e) => {
    const card = e.target.closest(".card");
    if (card) card.style.transform = "";
  }, true);

  container.addEventListener("mouseout", (e) => {
    if (e.target.classList && e.target.classList.contains("card")) {
      e.target.style.transform = "";
    }
  });
}
```

- [ ] **Step 3: Wire into `js/main.js`**

```js
import { initCatalog } from "./catalog.js";
import { initViewer360 } from "./viewer360.js";
import { initScrollReveal, initCardTilt } from "./animations.js";

console.log("Ganix site init");
initCatalog();
initViewer360("viewer-shuriken");
initScrollReveal(".timeline-step");
initCardTilt("#card-grid");
```

- [ ] **Step 4: Remove the now-redundant hover transform from `.card:hover` in `css/styles.css`** (JS now drives the tilt transform directly; keep the border-color hover effect)

```css
@media (hover: hover) {
  .card:hover { border-color: var(--color-accent-magenta); }
}
```

- [ ] **Step 5: Verify in browser**

Refresh, scroll slowly past "Cómo se hace": each step should fade/slide into view as it enters viewport (not all at once on page load).
Then hover over catalog cards: each card should tilt following cursor position, and reset to flat when mouse leaves.

- [ ] **Step 6: Commit**

```bash
git add js/animations.js js/main.js css/styles.css
git commit -m "feat: add scroll-reveal timeline and card hover-tilt animations"
```

---

### Task 11: Contact/social section

**Files:**
- Modify: `index.html`
- Modify: `css/styles.css`

- [ ] **Step 1: Add contact markup in `index.html`** (replace the WhatsApp number placeholder with the real business number before going live)

```html
<section id="contact" class="contact">
  <h2>Contáctanos</h2>
  <p>¿Tienes una idea? Cotiza tu pieza por WhatsApp.</p>
  <a class="whatsapp-btn" href="https://wa.me/50200000000?text=Hola%2C%20quiero%20cotizar%20una%20pieza%20impresa%20en%203D" target="_blank" rel="noopener">
    Cotizar por WhatsApp
  </a>
  <div class="social-links">
    <a href="https://www.tiktok.com/@ganix" target="_blank" rel="noopener">TikTok</a>
    <a href="https://www.instagram.com/ganix" target="_blank" rel="noopener">Instagram</a>
  </div>
</section>
```

- [ ] **Step 2: Add contact CSS to `css/styles.css`**

```css
.contact { text-align: center; }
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

.social-links {
  margin-top: var(--space-md);
  display: flex;
  justify-content: center;
  gap: var(--space-md);
}
.social-links a { color: var(--color-text-dim); border-bottom: 1px solid transparent; transition: color var(--transition-fast), border-color var(--transition-fast); }
.social-links a:hover { color: var(--color-accent-cyan); border-color: var(--color-accent-cyan); }
```

- [ ] **Step 3: Verify in browser**

Refresh, scroll to "Contáctanos"
Expected: green WhatsApp button and two social links render; clicking WhatsApp button opens `wa.me` link in a new tab with pre-filled message text.

- [ ] **Step 4: Commit**

```bash
git add index.html css/styles.css
git commit -m "feat: add contact section with WhatsApp and social links"
```

---

### Task 12: Mobile responsive pass

**Files:**
- Modify: `css/styles.css`

- [ ] **Step 1: Add responsive breakpoint rules at the end of `css/styles.css`**

```css
@media (max-width: 600px) {
  section { padding: var(--space-md) var(--space-sm); }
  .hero { padding-top: var(--space-lg); }
  .card-grid { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }
  .viewer360 { width: 220px; height: 220px; }
  .timeline { grid-template-columns: 1fr; }
}
```

- [ ] **Step 2: Verify with browser devtools device emulation**

Open devtools, toggle device toolbar to a 375px-wide viewport, reload `http://localhost:8000/`
Expected: no horizontal scrollbar; catalog grid shows 1-2 narrower columns; timeline steps stack vertically; 360 viewer shrinks but stays draggable via touch emulation.

- [ ] **Step 3: Commit**

```bash
git add css/styles.css
git commit -m "feat: add mobile responsive breakpoint adjustments"
```

---

## Self-Review Notes

- **Spec coverage:** Hero (Task 6), catalog+filter (Task 7), 360 viewer (Task 8), process timeline (Task 9), scroll-reveal/hover-tilt (Task 10), contact/social (Task 11), responsive (Task 12), data model (Task 3), placeholder assets (Tasks 4-5), file/module structure (Tasks 1-11 collectively) — all spec sections covered. Domain/DNS setup is explicitly out of scope per the spec and is not a task here.
- **Placeholder scan:** WhatsApp number and social handles in Task 11 are marked with an inline instruction to replace before going live — this is real, working demo content (a placeholder number that still renders/functions), not a TBD/missing-code placeholder.
- **Type/name consistency:** `products`/`categories` exports from `data/products.js` (Task 3) are imported identically in `catalog.js` (Task 7). `initCatalog`, `initViewer360`, `initScrollReveal`, `initCardTilt` function names are introduced once and referenced identically in `main.js` across Tasks 7, 8, 10. `.in-view` class name introduced in Task 9 CSS and toggled by the exact same name in Task 10 JS.
