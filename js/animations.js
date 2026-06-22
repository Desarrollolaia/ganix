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
