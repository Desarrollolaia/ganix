# Ganix 3D Printing — Interactive Catalog Site Design

## Context

Ganix is a 3D printing business (domain: ganix.com.mx). An existing site was built using Hostinger's no-code builder by someone without technical experience; it will be replaced by a custom-coded site. This is a **demo/promotional site**, not a full e-commerce store: no cart, no online payment. Goal is to showcase an interactive, immersive product catalog that drives customers to contact via WhatsApp or social media (TikTok/Instagram).

## Goals

- Highly interactive, immersive single-page catalog experience
- Demo products across multiple categories (anime/geek, gaming, home, pets, gadgets, jewelry), inspired by real trending 3D-printed products (research: anime fridge magnets/props, articulated toys, tabletop miniatures, kitchen/organization gadgets, pet accessories, jewelry)
- "360° rotation" animation for demo products to simulate viewing a freshly printed piece
- No backend, no cart, no payment — contact happens via WhatsApp deep link and social icons
- Code must be well-structured and easy to modify (add/remove products, change colors, add categories) without touching unrelated code

## Non-Goals

- E-commerce checkout/cart/payment processing
- CMS or admin backend
- Real product photography (use illustrated/generic placeholders for this phase)
- Domain/DNS configuration (handled separately, after site is built)

## Tech Stack

Plain HTML/CSS/JS (no framework, no build step). Static files deployable to any host.

## File Structure

```
/
  index.html
  css/
    styles.css         (CSS variables, base styles, section styles, responsive)
  js/
    main.js             (init/orchestration)
    catalog.js           (renders product cards from data, category filter logic)
    viewer360.js          (drag-to-rotate sprite viewer)
    animations.js          (scroll-reveal via IntersectionObserver, hover-tilt)
  data/
    products.js           (single source of truth: array of product objects)
  assets/
    img/                   (placeholder/category images)
    sprites/                (frame sequences for 360 viewer, per featured product)
```

## Sections (single-page, scroll-driven)

1. **Hero** — CSS/SVG animation simulating a 3D printer depositing layers to "build" the logo/headline. Tagline + scroll-down CTA.
2. **Catalog** — category filter tabs (Anime/Geek, Gaming/Miniatures, Home/Organization, Pets, Gadgets, Jewelry). Cards rendered dynamically from `data/products.js`. Hover tilt effect. Filter switch animates with fade/slide.
3. **Featured 360° Viewer** — one or more demo products with a drag-to-rotate sprite-sheet viewer (mouse + touch), simulating turntable footage of a print.
4. **Process Timeline** — short scroll-triggered animated timeline: Design → Slicing → Printing → Finishing.
5. **Contact/Social** — WhatsApp button with pre-filled message (`https://wa.me/<number>?text=...`), TikTok/Instagram icon links. No contact form/backend.
6. **Footer** — minimal, brand mark + links.

## Data Model

`data/products.js` exports an array:

```js
{
  id, name, category, shortDescription, image, spriteFolder (optional, only for 360-viewer-enabled products)
}
```

Adding a product = adding one object to this array. Adding a category = adding a new category value + a filter tab entry.

## Interactivity Details

- **Catalog filter**: clicking a category tab re-renders the grid with a CSS transition; "all" tab shows everything.
- **360 viewer**: sprite-sheet of placeholder frames; horizontal drag/swipe changes frame index; optional idle auto-rotate.
- **Scroll-reveal**: IntersectionObserver toggles a `.in-view` class that triggers CSS transitions as sections enter viewport.
- **Hover-tilt**: CSS transform on card hover (perspective tilt following cursor position), desktop only (disabled/no-op on touch).

## Responsive Behavior

Mobile-first. Catalog grid collapses from multi-column to 1–2 columns on small screens. 360 viewer supports touch drag. Hero animation simplified/shortened on small viewports if needed for performance.

## Code Organization Principles

- CSS uses `:root` custom properties for color palette (dark theme, neon cyan/magenta accents) and spacing scale.
- CSS organized in clearly commented blocks per section.
- JS split by responsibility (catalog rendering, 360 viewer, animations, init) — no single large file mixing concerns.
- Product/category data isolated from rendering logic so content changes never require touching logic code.

## Out of Scope / Deferred

- Domain DNS pointing and hosting deployment — to be handled as a follow-up step once the site is built, with user assistance from Claude at that time.
- Replacing placeholder images/sprites with real product photography.
