import { categories, products } from "../data/products.js";

const CAT_COLOR = {
  anime:"#e8001c", gaming:"#f59e0b", home:"#3b82f6",
  pets:"#22c55e",  gadgets:"#a855f7", jewelry:"#ec4899"
};
const CAT_LABELS = {
  anime:"Anime / Geek", gaming:"Gaming", home:"Hogar",
  pets:"Mascotas",      gadgets:"Gadgets", jewelry:"Joyería"
};
const CAT_ICONS = {
  anime:"⚔️", gaming:"🎮", home:"🏠", pets:"🐾", gadgets:"🔧", jewelry:"💎"
};

const AUTHORS = [
  {name:"Ganix Studio",init:"G"},{name:"@ganix3d",init:"G"},
  {name:"GanixMX",init:"G"},{name:"Studio3D",init:"S"},
  {name:"PrintMX",init:"P"},{name:"GanixArt",init:"G"},
];

const BANNER_SLIDES = [
  {
    bg:"linear-gradient(135deg,#1a0a00 0%,#3d1500 40%,#1a0a00 100%)",
    accent:"#e8521c",
    tag:"OFERTA ESPECIAL",
    headline:"Hasta<br><span class='bn-pct'>40%</span> OFF",
    sub:"En figuras anime y coleccionables",
    cta:"Ver ofertas",
    img:"assets/img/tobi.png"
  },
  {
    bg:"linear-gradient(135deg,#0a001a 0%,#1e0050 40%,#0a001a 100%)",
    accent:"#7c3aed",
    tag:"NUEVO",
    headline:"Impresión<br><span class='bn-pct'>3D Pro</span>",
    sub:"Modelos en resina de ultra alta fidelidad",
    cta:"Explorar",
    img:"assets/img/mcgregor.png"
  },
  {
    bg:"linear-gradient(135deg,#001a10 0%,#003d20 40%,#001a10 100%)",
    accent:"#22c55e",
    tag:"DESTACADO",
    headline:"Diseños<br><span class='bn-pct'>Custom</span>",
    sub:"Tu idea convertida en modelo 3D",
    cta:"Solicitar",
    img:"assets/img/hero-chars.png"
  }
];

function bookSvg(){
  return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
}
function heartSvg(){
  return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
}

function badgesHtml(p){
  let h = '';
  if(p.isNew) h += `<span class="gc-badge gc-badge-new">NUEVO</span>`;
  if(p.originalPrice){ const pct = Math.round((1-p.price/p.originalPrice)*100); h += `<span class="gc-badge gc-badge-offer">-${pct}%</span>`; }
  if(p.isHot) h += `<span class="gc-badge gc-badge-hot">HOT</span>`;
  return h ? `<div class="gc-badges">${h}</div>` : '';
}

function artBg(cat){
  const c = CAT_COLOR[cat] || '#e8001c';
  const r=parseInt(c.slice(1,3),16), g=parseInt(c.slice(3,5),16), b=parseInt(c.slice(5,7),16);
  return `style="background:radial-gradient(ellipse 85% 75% at 50% 65%,rgba(${r},${g},${b},.28) 0%,rgba(${r},${g},${b},.08) 45%,transparent 75%)"`;
}

function buildBannerCard(){
  const slides = BANNER_SLIDES.map((s,i)=>`
    <div class="bn-slide${i===0?' active':''}" style="background:${s.bg}">
      <span class="bn-tag" style="background:${s.accent}22;color:${s.accent};border-color:${s.accent}44">${s.tag}</span>
      <h3 class="bn-headline">${s.headline}</h3>
      <p class="bn-sub">${s.sub}</p>
      <button class="bn-cta" style="background:${s.accent}">${s.cta}</button>
    </div>`).join('');

  const dots = BANNER_SLIDES.map((_,i)=>`<button class="bn-dot${i===0?' active':''}" data-idx="${i}"></button>`).join('');

  return `
<div class="gc-card gc-card-banner" id="gc-banner">
  <div class="bn-slides">${slides}</div>
  <div class="bn-dots">${dots}</div>
</div>`;
}

function buildQuadCard(catList){
  const quads = catList.slice(0,4).map(cat=>{
    const c = CAT_COLOR[cat.id] || '#e8001c';
    return `
    <button class="gc-quad-item" data-cat="${cat.id}" style="--qc:${c}">
      <span class="gc-quad-icon">${CAT_ICONS[cat.id]||'📦'}</span>
      <span class="gc-quad-label">${CAT_LABELS[cat.id]||cat.label}</span>
    </button>`;
  }).join('');
  return `<div class="gc-card gc-card-quad">${quads}</div>`;
}

function buildCard(p, i){
  const author = AUTHORS[i % AUTHORS.length];
  const likes  = p.likes || Math.floor(Math.random()*80+10);
  const oldPrice = p.originalPrice ? `<s class="gc-old-price">$${p.originalPrice}</s>` : '';
  const media = p.image
    ? `<img class="gc-img" src="${p.image}" alt="${p.name}" loading="lazy">`
    : `<div class="gc-art" ${artBg(p.category)}></div>`;
  return `
<article class="gc-card" data-id="${p.id}">
  <button class="gc-save" title="Guardar">${bookSvg()}</button>
  ${badgesHtml(p)}
  <div class="gc-media">${media}</div>
  <div class="gc-footer">
    <div class="gc-author">
      <div class="gc-avatar">${author.init}</div>
      <span class="gc-username">${author.name}</span>
    </div>
    <button class="gc-like-btn" aria-label="Me gusta">
      ${heartSvg()}<span class="gc-like-count">${likes}</span>
    </button>
  </div>
  <div class="gc-hover-overlay">
    <div class="gc-hover-price-row">${oldPrice}<strong class="gc-hover-price">$${p.price}</strong></div>
    <button class="gc-hover-view">Ver modelo</button>
  </div>
</article>`;
}

function renderFilterBar(container, onSelect){
  const pills = [{id:'all', label:'Todo'}, ...categories.map(c=>({id:c.id, label:CAT_LABELS[c.id]||c.label}))];
  container.innerHTML = `
    <div class="gc-filter-wrap">
      <button class="gc-filter-btn">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
        Filtro
      </button>
      <div class="gc-pills">
        ${pills.map((p,i)=>`<button class="gc-pill${i===0?' active':''}" data-cat="${p.id}">${p.label}</button>`).join('')}
      </div>
    </div>`;
  container.querySelectorAll('.gc-pill').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      container.querySelectorAll('.gc-pill').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      onSelect(btn.dataset.cat);
    });
  });
}

function renderCards(grid, list, showSpecial=true){
  grid.className = 'gc-grid';
  grid.id = 'card-grid';
  grid.style.opacity = '0';
  setTimeout(()=>{
    let html = '';
    if(showSpecial){
      html += buildBannerCard();
    }
    list.forEach((p,i)=>{
      // insert quad card after 7th normal card
      if(showSpecial && i === 7) html += buildQuadCard(categories);
      html += buildCard(p, i);
    });
    grid.innerHTML = html;
    grid.style.transition = 'opacity .18s';
    grid.style.opacity = '1';
    initBanner();
  }, 130);
}

function initBanner(){
  const banner = document.getElementById('gc-banner');
  if(!banner) return;
  const slides = banner.querySelectorAll('.bn-slide');
  const dots   = banner.querySelectorAll('.bn-dot');
  let current  = 0;

  function goTo(idx){
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  dots.forEach(d=>d.addEventListener('click', ()=>goTo(+d.dataset.idx)));
  const timer = setInterval(()=>goTo(current+1), 4000);
  banner.addEventListener('mouseenter', ()=>clearInterval(timer));
}

export function initCatalog(){
  const tabsEl = document.getElementById('filter-tabs');
  const gridEl = document.getElementById('card-grid');

  renderCards(gridEl, products, true);
  renderFilterBar(tabsEl, cat=>{
    const filtered = cat==='all' ? products : products.filter(p=>p.category===cat);
    renderCards(gridEl, filtered, cat==='all');
  });

  document.addEventListener('click', e=>{
    const btn = e.target.closest('.gc-like-btn');
    if(btn){
      btn.classList.toggle('is-liked');
      const span = btn.querySelector('.gc-like-count');
      const n = parseInt(span.textContent);
      span.textContent = btn.classList.contains('is-liked') ? n+1 : n-1;
    }
    const quad = e.target.closest('.gc-quad-item');
    if(quad){
      const cat = quad.dataset.cat;
      document.querySelectorAll('.gc-pill').forEach(b=>{
        b.classList.toggle('active', b.dataset.cat===cat);
      });
      const filtered = products.filter(p=>p.category===cat);
      const gridEl = document.getElementById('card-grid');
      renderCards(gridEl, filtered, false);
    }
  });
}
