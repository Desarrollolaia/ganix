import { initCatalog } from "./catalog.js?v=6";
import { initScrollReveal, initCardTilt, initHeroParallax, initParticles } from "./animations.js";
import { initViewer3D, initRayGunViewer } from "./viewer3d.js?v=7";

console.log("Ganix site init");
initCatalog();
initScrollReveal(".timeline-step");
initCardTilt("#card-grid");
initHeroParallax("hero-parallax");
initParticles("hero-particles");
initViewer3D("viewer3d-canvas");
initRayGunViewer("raygun-viewer");
