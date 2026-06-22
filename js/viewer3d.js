import * as THREE from "three";
import { OrbitControls } from "https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js";

// Generates a small canvas texture with horizontal banding to simulate
// visible 3D-print layer lines on matte plastic parts.
function createPrintLayerTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const stripeHeight = 3;
  for (let y = 0; y < canvas.height; y += stripeHeight) {
    const shade = y % (stripeHeight * 2) === 0 ? 222 : 245;
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    ctx.fillRect(0, y, canvas.width, stripeHeight);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 6);
  return texture;
}

function makePlasticMaterial(layerTexture, color, opts = {}) {
  const map = layerTexture.clone();
  map.needsUpdate = true;
  if (opts.repeat) map.repeat.set(opts.repeat[0], opts.repeat[1]);
  return new THREE.MeshStandardMaterial({
    color,
    map,
    roughness: opts.roughness ?? 0.8,
    metalness: opts.metalness ?? 0.07,
  });
}

function buildFunkoNaruto() {
  const group = new THREE.Group();
  const layerTexture = createPrintLayerTexture();

  const bodyMat = makePlasticMaterial(layerTexture, 0xff7a18, { repeat: [1, 8] });
  const skinMat = makePlasticMaterial(layerTexture, 0xf0c08a, { repeat: [1, 6] });
  const clothMat = makePlasticMaterial(layerTexture, 0x1d3050, { repeat: [1, 3] });
  const metalMat = makePlasticMaterial(layerTexture, 0xc9cdd3, {
    repeat: [1, 2],
    roughness: 0.4,
    metalness: 0.5,
  });
  const hairMat = makePlasticMaterial(layerTexture, 0x1a1a1a, { repeat: [1, 6] });

  // --- Torso ---
  const torsoGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.85, 20);
  const torso = new THREE.Mesh(torsoGeo, bodyMat);
  torso.position.y = 0;
  torso.castShadow = true;
  group.add(torso);

  // --- Head ---
  const headGeo = new THREE.SphereGeometry(0.55, 32, 32);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.y = 0.85;
  head.castShadow = true;
  group.add(head);

  // --- Headband cloth band ---
  const bandGeo = new THREE.BoxGeometry(0.75, 0.16, 0.5);
  const band = new THREE.Mesh(bandGeo, clothMat);
  band.position.set(0, 0.95, 0.18);
  band.rotation.x = -0.15;
  band.castShadow = true;
  group.add(band);

  // --- Headband metal plate ---
  const plateGeo = new THREE.BoxGeometry(0.32, 0.2, 0.06);
  const plate = new THREE.Mesh(plateGeo, metalMat);
  plate.position.set(0, 0.97, 0.42);
  plate.rotation.x = -0.15;
  plate.castShadow = true;
  group.add(plate);

  // --- Hair spikes ---
  const hairSpikeData = [
    { pos: [0, 1.35, 0.05], rot: [0.1, 0, 0], scale: [1, 1.2, 1] },
    { pos: [-0.25, 1.3, -0.1], rot: [0.2, -0.3, 0.2], scale: [0.9, 1.1, 0.9] },
    { pos: [0.25, 1.3, -0.1], rot: [0.2, 0.3, -0.2], scale: [0.9, 1.1, 0.9] },
    { pos: [-0.4, 1.15, -0.3], rot: [0.5, -0.5, 0.3], scale: [0.85, 1, 0.85] },
    { pos: [0.4, 1.15, -0.3], rot: [0.5, 0.5, -0.3], scale: [0.85, 1, 0.85] },
    { pos: [0, 1.2, -0.45], rot: [0.7, 0, 0], scale: [0.9, 1.05, 0.9] },
  ];
  const hairConeGeo = new THREE.ConeGeometry(0.16, 0.45, 10);
  hairSpikeData.forEach((s) => {
    const spike = new THREE.Mesh(hairConeGeo, hairMat);
    spike.position.set(...s.pos);
    spike.rotation.set(...s.rot);
    spike.scale.set(...s.scale);
    spike.castShadow = true;
    group.add(spike);
  });

  // --- Arms ---
  const armGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.55, 12);

  // Hanging arm (side, viewer's right)
  const armSide = new THREE.Mesh(armGeo, bodyMat);
  armSide.position.set(0.5, -0.05, 0);
  armSide.rotation.z = 0.12;
  armSide.castShadow = true;
  group.add(armSide);

  // Forward/angled arm holding the Rasengan
  const armForward = new THREE.Mesh(armGeo, bodyMat);
  armForward.position.set(-0.45, 0.15, 0.35);
  armForward.rotation.z = -1.1;
  armForward.rotation.x = -0.5;
  armForward.castShadow = true;
  group.add(armForward);

  // Hand/Rasengan anchor position — roughly the end of the forward arm
  const rasenganPos = new THREE.Vector3(-0.78, 0.55, 0.62);

  // --- Rasengan core ---
  const coreGeo = new THREE.SphereGeometry(0.26, 24, 24);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x7ec8ff,
    emissive: 0x4fb8ff,
    emissiveIntensity: 1.1,
    transparent: true,
    opacity: 0.85,
  });
  const rasenganCore = new THREE.Mesh(coreGeo, coreMat);
  rasenganCore.position.copy(rasenganPos);
  group.add(rasenganCore);

  // --- Rasengan rings ---
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xeafcff,
    emissive: 0x9fe8ff,
    emissiveIntensity: 1.4,
    transparent: true,
    opacity: 0.7,
  });
  const ringGeo = new THREE.TorusGeometry(0.34, 0.025, 12, 48);

  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.position.copy(rasenganPos);
  ring1.rotation.x = Math.PI / 2;
  group.add(ring1);

  const ring2 = new THREE.Mesh(ringGeo, ringMat.clone());
  ring2.position.copy(rasenganPos);
  ring2.rotation.y = Math.PI / 2;
  group.add(ring2);

  // --- Centering: shift all children so the group's bounding-box center sits at origin ---
  const box = new THREE.Box3().setFromObject(group);
  const center = new THREE.Vector3();
  box.getCenter(center);
  group.children.forEach((child) => {
    child.position.sub(center);
  });

  group.userData.rasenganRings = { ring1, ring2 };
  group.userData.bodyMat = bodyMat;

  return group;
}

function buildRayGun() {
  const group = new THREE.Group();

  const redMat   = new THREE.MeshStandardMaterial({ color:0xcc1a1a, roughness:.35, metalness:.6 });
  const darkMat  = new THREE.MeshStandardMaterial({ color:0x1a1a1a, roughness:.55, metalness:.3 });
  const chromeMat= new THREE.MeshStandardMaterial({ color:0xd0d8e0, roughness:.2,  metalness:.9 });
  const glowMat  = new THREE.MeshStandardMaterial({ color:0x00ff88, emissive:0x00ff88, emissiveIntensity:1.8, roughness:.1 });
  const glassMat = new THREE.MeshStandardMaterial({ color:0x88eeff, emissive:0x44ccff, emissiveIntensity:1.2, transparent:true, opacity:.75 });

  // ── Main body: large oblate sphere ──
  const bodyGeo = new THREE.SphereGeometry(.72, 32, 24);
  const body = new THREE.Mesh(bodyGeo, redMat);
  body.scale.set(1, .78, .88);
  body.position.set(0, .05, 0);
  body.castShadow = true;
  group.add(body);

  // ── Barrel sleeve (wide front section) ──
  const sleeveGeo = new THREE.CylinderGeometry(.38, .44, .55, 24);
  const sleeve = new THREE.Mesh(sleeveGeo, redMat);
  sleeve.rotation.z = Math.PI/2;
  sleeve.position.set(.9, .08, 0);
  sleeve.castShadow = true;
  group.add(sleeve);

  // ── Barrel tube ──
  const barrelGeo = new THREE.CylinderGeometry(.18, .22, .7, 20);
  const barrel = new THREE.Mesh(barrelGeo, chromeMat);
  barrel.rotation.z = Math.PI/2;
  barrel.position.set(1.55, .08, 0);
  barrel.castShadow = true;
  group.add(barrel);

  // ── Barrel muzzle ring ──
  const muzzleGeo = new THREE.TorusGeometry(.26, .045, 12, 32);
  const muzzle = new THREE.Mesh(muzzleGeo, chromeMat);
  muzzle.rotation.y = Math.PI/2;
  muzzle.position.set(1.9, .08, 0);
  group.add(muzzle);

  // ── Muzzle glow disc ──
  const glowDiscGeo = new THREE.CircleGeometry(.18, 24);
  const glowDisc = new THREE.Mesh(glowDiscGeo, glassMat);
  glowDisc.rotation.y = Math.PI/2;
  glowDisc.position.set(1.92, .08, 0);
  group.add(glowDisc);

  // ── Back dome ──
  const domeGeo = new THREE.SphereGeometry(.32, 20, 16, 0, Math.PI*2, 0, Math.PI/2);
  const dome = new THREE.Mesh(domeGeo, chromeMat);
  dome.rotation.z = -Math.PI/2;
  dome.position.set(-.72, .08, 0);
  group.add(dome);

  // ── Energy chamber window ──
  const chamberGeo = new THREE.CylinderGeometry(.22, .22, .18, 20);
  const chamber = new THREE.Mesh(chamberGeo, glassMat);
  chamber.rotation.z = Math.PI/2;
  chamber.position.set(.1, .28, .45);
  group.add(chamber);

  // ── Green alien glow rings on body ──
  const ringGeo = new THREE.TorusGeometry(.5, .03, 8, 40);
  [-0.25, 0.15].forEach(x => {
    const ring = new THREE.Mesh(ringGeo, glowMat);
    ring.rotation.y = Math.PI/2;
    ring.position.set(x, .05, 0);
    group.add(ring);
  });

  // ── Grip ──
  const gripGeo = new THREE.BoxGeometry(.22, .55, .18);
  const grip = new THREE.Mesh(gripGeo, darkMat);
  grip.position.set(.05, -.52, 0);
  grip.rotation.z = .15;
  grip.castShadow = true;
  group.add(grip);

  // ── Trigger guard ──
  const guardGeo = new THREE.TorusGeometry(.14, .025, 8, 20, Math.PI);
  const guard = new THREE.Mesh(guardGeo, chromeMat);
  guard.rotation.z = Math.PI/2;
  guard.position.set(.18, -.32, 0);
  group.add(guard);

  // ── Trigger ──
  const trigGeo = new THREE.BoxGeometry(.04, .12, .04);
  const trig = new THREE.Mesh(trigGeo, darkMat);
  trig.position.set(.2, -.28, 0);
  trig.rotation.z = .3;
  group.add(trig);

  // ── Scope on top ──
  const scopeBaseGeo = new THREE.BoxGeometry(.55, .08, .1);
  const scopeBase = new THREE.Mesh(scopeBaseGeo, darkMat);
  scopeBase.position.set(.05, .52, 0);
  group.add(scopeBase);

  const scopeGeo = new THREE.CylinderGeometry(.06, .06, .42, 14);
  const scope = new THREE.Mesh(scopeGeo, darkMat);
  scope.rotation.z = Math.PI/2;
  scope.position.set(.05, .62, 0);
  group.add(scope);

  const scopeLensGeo = new THREE.CylinderGeometry(.065, .05, .04, 14);
  [-1,1].forEach(dir => {
    const lens = new THREE.Mesh(scopeLensGeo, glassMat);
    lens.rotation.z = Math.PI/2;
    lens.position.set(.05 + dir*.23, .62, 0);
    group.add(lens);
  });

  // Center the group
  const box = new THREE.Box3().setFromObject(group);
  const center = new THREE.Vector3();
  box.getCenter(center);
  group.children.forEach(c => c.position.sub(center));

  group.userData.glowMat = glowMat;
  group.userData.glassMat = glassMat;
  return group;
}

export function initRayGunViewer(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, .5, 4.5);

  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = .08;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.8;
  controls.target.set(0, 0, 0);

  const gun = buildRayGun();
  gun.rotation.x = .2;
  gun.rotation.y = -.3;
  scene.add(gun);

  const keyLight = new THREE.DirectionalLight(0xfff0d0, 1.6);
  keyLight.position.set(3, 4, 3);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x003366, .9);
  rimLight.position.set(-3, 1, -2);
  scene.add(rimLight);

  const greenLight = new THREE.PointLight(0x00ff88, 1.2, 5);
  greenLight.position.set(.2, .3, 1.5);
  scene.add(greenLight);

  scene.add(new THREE.AmbientLight(0xffffff, .35));

  const { glowMat } = gun.userData;
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += .04;
    glowMat.emissiveIntensity = 1.4 + Math.sin(t) * .6;
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const w = container.clientWidth, h = container.clientHeight;
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

export function initViewer3D(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.3, 5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enableZoom = true;
  controls.minDistance = 2.5;
  controls.maxDistance = 8;
  controls.enablePan = false;
  controls.target.set(0, 0, 0);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.2;

  // Chibi Funko-style Naruto figure holding a glowing Rasengan
  const figureGroup = buildFunkoNaruto();
  figureGroup.rotation.x = 0.15;
  scene.add(figureGroup);

  const swatchContainer = document.getElementById("material-swatches");
  if (swatchContainer) {
    const bodyMat = figureGroup.userData.bodyMat;
    swatchContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch");
      if (!btn || !bodyMat) return;
      bodyMat.color.set(btn.dataset.color);
      swatchContainer.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
      btn.classList.add("active");
    });
  }

  const { ring1, ring2 } = figureGroup.userData.rasenganRings;

  // Shadow-catcher plane beneath the object
  const shadowPlaneGeo = new THREE.PlaneGeometry(6, 6);
  const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.35 });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.1;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  // Key light (warm white) + rim light (orange-tinted) + soft ambient fill
  const keyLight = new THREE.DirectionalLight(0xfff0e0, 1.4);
  keyLight.position.set(3, 4, 3);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xff3d00, 0.8);
  rimLight.position.set(-3, 1, -2);
  scene.add(rimLight);

  const ambient = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambient);

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    ring1.rotation.z += 0.05;
    ring2.rotation.x += 0.04;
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
