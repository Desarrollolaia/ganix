export const categories = [
  { id: "anime",   label: "Anime / Geek" },
  { id: "gaming",  label: "Gaming" },
  { id: "home",    label: "Hogar" },
  { id: "pets",    label: "Mascotas" },
  { id: "gadgets", label: "Gadgets" },
  { id: "jewelry", label: "Joyería" },
];

export const products = [
  // ── Anime ──
  { id:"p01", name:"Figura Madara Uchiha Bust", category:"anime", price:850, originalPrice:1100, isNew:true, likes:81, image:"assets/img/hero-anime.png", shortDescription:"Busto detallado estilo impresión 3D premium." },
  { id:"p02", name:"Tobi Red Wire Edition",     category:"anime", price:650, isHot:true,          likes:54, shortDescription:"Wireframe neon rojo en base negra." },
  { id:"p03", name:"Shuriken Naruto Imantado",  category:"anime", price:180, isNew:true,           likes:29, shortDescription:"Shuriken decorativo con imanes." },
  { id:"p04", name:"Katana Soporte de Pared",   category:"anime", price:320,                        likes:41, shortDescription:"Soporte mural para katana decorativa." },
  { id:"p05", name:"Figura Articulada Ninja",   category:"anime", price:490, originalPrice:620,    likes:37, shortDescription:"Posable con 12 puntos de articulación." },

  // ── Gaming ──
  { id:"p06", name:"McGregor Funko Wire",       category:"gaming", price:720, isHot:true,          likes:68, shortDescription:"Wireframe dorado en base hexagonal." },
  { id:"p07", name:"McGregor Funko Color",      category:"gaming", price:550, isNew:true,           likes:45, shortDescription:"Funko Pop completo a color." },
  { id:"p08", name:"Miniatura Dragón Flexi",    category:"gaming", price:290,                        likes:33, shortDescription:"Dragón articulado de una sola pieza." },
  { id:"p09", name:"Set Miniaturas D&D",        category:"gaming", price:480, originalPrice:600,    likes:22, shortDescription:"6 piezas para mesa de juego." },
  { id:"p10", name:"Organizador de Dados",      category:"gaming", price:220,                        likes:19, shortDescription:"Torre y bandeja en resina negra." },

  // ── Hogar ──
  { id:"p11", name:"Soporte para Casco Moto",  category:"home", price:350, isNew:true, likes:28, shortDescription:"Soporte pared o escritorio." },
  { id:"p12", name:"Organizador Especias",      category:"home", price:190, originalPrice:240, likes:15, shortDescription:"Sistema modular apilable." },
  { id:"p13", name:"Pasacables Escritorio",     category:"home", price:140, likes:12, shortDescription:"Organiza cables limpiamente." },

  // ── Mascotas ──
  { id:"p14", name:"Comedero Antiansiedad",     category:"pets", price:280, isNew:true, likes:36, shortDescription:"Comedero lento diseño laberinto." },
  { id:"p15", name:"Placa Personalizada",       category:"pets", price:120, originalPrice:160, likes:44, shortDescription:"Graba el nombre de tu mascota." },
  { id:"p16", name:"Dispensador de Premios",    category:"pets", price:340, likes:21, shortDescription:"Interactivo, estimula instinto cazador." },

  // ── Gadgets ──
  { id:"p17", name:"Soporte Celular 360°",      category:"gadgets", price:195, isHot:true, likes:31, shortDescription:"Ajustable, pesa 90g, ultra estable." },
  { id:"p18", name:"Soporte Audífonos",         category:"gadgets", price:165, likes:18, shortDescription:"Escritorio, cable management incluido." },
  { id:"p19", name:"Clip Bolsas Hermético",     category:"gadgets", price:85, originalPrice:110, likes:9, shortDescription:"4-pack reutilizable, fácil sellado." },

  // ── Joyería ──
  { id:"p20", name:"Anillo Geométrico v2",      category:"jewelry", price:230, isNew:true, likes:52, shortDescription:"Minimalismo geométrico en PLA plateado." },
  { id:"p21", name:"Aretes Modulares",          category:"jewelry", price:175, likes:38, shortDescription:"Intercambiables, 3 formatos." },
  { id:"p22", name:"Dije Personalizado",        category:"jewelry", price:150, originalPrice:200, likes:26, shortDescription:"Con tu nombre o ícono favorito." },
];
