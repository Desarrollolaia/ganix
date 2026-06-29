import * as THREE from "three";
import { OrbitControls } from "https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "https://unpkg.com/three@0.160.0/examples/jsm/libs/meshopt_decoder.module.js";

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

  const redMat      = new THREE.MeshStandardMaterial({ color:0xcc1010, roughness:.26, metalness:.48 });
  const darkRedMat  = new THREE.MeshStandardMaterial({ color:0x880808, roughness:.4,  metalness:.4  });
  const darkMat     = new THREE.MeshStandardMaterial({ color:0x0c0c0c, roughness:.7,  metalness:.22 });
  const whiteMat    = new THREE.MeshStandardMaterial({ color:0xe0e5ea, roughness:.28, metalness:.52 });
  const chromeMat   = new THREE.MeshStandardMaterial({ color:0xd8e2ea, roughness:.1,  metalness:.96 });
  const glowGreenMat = new THREE.MeshStandardMaterial({ color:0x33ff77, emissive:0x22ff66, emissiveIntensity:2.2, roughness:.08 });
  const glowCyanMat  = new THREE.MeshStandardMaterial({ color:0x99eeff, emissive:0x55ddff, emissiveIntensity:1.6, transparent:true, opacity:.9 });

  // ══ BODY ══
  const bodyGeo = new THREE.SphereGeometry(.74, 48, 36);
  const body = new THREE.Mesh(bodyGeo, redMat);
  body.scale.set(1.0, .88, .84);
  body.castShadow = true;
  group.add(body);

  // Back face green glow
  const bkGlow = new THREE.Mesh(new THREE.CircleGeometry(.27, 32), glowGreenMat);
  bkGlow.position.set(-.738, 0, 0); bkGlow.rotation.y = -Math.PI/2;
  group.add(bkGlow);
  const bkRing = new THREE.Mesh(new THREE.TorusGeometry(.27, .024, 10, 44), chromeMat);
  bkRing.position.set(-.738, 0, 0); bkRing.rotation.y = Math.PI/2;
  group.add(bkRing);
  const bkDot = new THREE.Mesh(new THREE.CircleGeometry(.09, 16), darkRedMat);
  bkDot.position.set(-.74, 0, 0); bkDot.rotation.y = -Math.PI/2;
  group.add(bkDot);

  // ══ FRONT VENT GRILLES (horizontal white slots on front face) ══
  // Back plate (red)
  const vpGeo = new THREE.BoxGeometry(.06, .46, .46);
  const vPlate = new THREE.Mesh(vpGeo, redMat);
  vPlate.position.set(.72, -.06, 0);
  group.add(vPlate);
  // White horizontal slats
  for (let i = 0; i < 5; i++) {
    const sy = -.22 + i * .1;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(.08, .028, .38), whiteMat);
    slat.position.set(.72, sy, 0);
    group.add(slat);
  }

  // ══ CONNECTOR DOME (body→drum) ══
  const connGeo = new THREE.SphereGeometry(.32, 28, 22);
  const conn = new THREE.Mesh(connGeo, redMat);
  conn.scale.set(.95, .82, .82);
  conn.position.set(.9, -.02, 0);
  group.add(conn);

  // ══ RIDGED DRUM ══
  const drumGeo = new THREE.CylinderGeometry(.25, .28, .62, 26);
  const drum = new THREE.Mesh(drumGeo, redMat);
  drum.rotation.z = Math.PI/2;
  drum.position.set(1.32, -.02, 0);
  drum.castShadow = true;
  group.add(drum);
  // Ridges
  for (let i = 0; i < 7; i++) {
    const rx = 1.04 + i * .095;
    const rg = new THREE.TorusGeometry(.27, .017, 8, 30);
    const rm = new THREE.Mesh(rg, darkRedMat);
    rm.rotation.y = Math.PI/2; rm.position.set(rx, -.02, 0);
    group.add(rm);
  }

  // ══ CYAN GLOWING BARREL CHAMBER ══
  const cyanGeo = new THREE.CylinderGeometry(.205, .235, .74, 24);
  const cyan = new THREE.Mesh(cyanGeo, glowCyanMat);
  cyan.rotation.z = Math.PI/2;
  cyan.position.set(1.99, -.02, 0);
  group.add(cyan);
  // White collar rings around cyan
  [1.65, 1.82, 1.99, 2.16, 2.34].forEach(x => {
    const rg = new THREE.TorusGeometry(.24, .033, 10, 32);
    const rm = new THREE.Mesh(rg, whiteMat);
    rm.rotation.y = Math.PI/2; rm.position.set(x, -.02, 0);
    group.add(rm);
  });

  // ══ NARROW TAPER SECTION ══
  const tapGeo = new THREE.CylinderGeometry(.145, .21, .36, 20);
  const tap = new THREE.Mesh(tapGeo, redMat);
  tap.rotation.z = Math.PI/2;
  tap.position.set(2.54, -.02, 0);
  group.add(tap);
  // Two small rings on taper
  [2.4, 2.62].forEach(x => {
    const rg = new THREE.TorusGeometry(.215, .026, 8, 28);
    const rm = new THREE.Mesh(rg, whiteMat);
    rm.rotation.y = Math.PI/2; rm.position.set(x, -.02, 0);
    group.add(rm);
  });

  // ══ MUZZLE: large disc + white stem + red ball + chrome tip ══
  // Large disc
  const mdGeo = new THREE.CylinderGeometry(.235, .235, .058, 32);
  const md = new THREE.Mesh(mdGeo, redMat);
  md.rotation.z = Math.PI/2; md.position.set(2.75, -.02, 0);
  group.add(md);
  const mdRim = new THREE.Mesh(new THREE.TorusGeometry(.235, .026, 8, 32), whiteMat);
  mdRim.rotation.y = Math.PI/2; mdRim.position.set(2.75, -.02, 0);
  group.add(mdRim);
  // Stem
  const stGeo = new THREE.CylinderGeometry(.058, .058, .22, 12);
  const st = new THREE.Mesh(stGeo, whiteMat);
  st.rotation.z = Math.PI/2; st.position.set(2.88, -.02, 0);
  group.add(st);
  // Red tip ball
  const tb = new THREE.Mesh(new THREE.SphereGeometry(.095, 16, 12), redMat);
  tb.position.set(3.01, -.02, 0);
  group.add(tb);
  // Chrome cap
  const tc = new THREE.Mesh(new THREE.SphereGeometry(.042, 10, 8), chromeMat);
  tc.position.set(3.11, -.02, 0);
  group.add(tc);

  // ══ TOP ANTENNA FRAME (rectangular ladder ⊓) ══
  const postR2 = .027;
  const postH2 = .74;
  [-1, 1].forEach(s => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(postR2, postR2, postH2, 10), whiteMat);
    p.position.set(-.16, .8, s * .2);
    group.add(p);
  });
  // Three horizontal rungs
  [1.17, .8, .43].forEach(y => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .4, 10), whiteMat);
    b.rotation.x = Math.PI/2; b.position.set(-.16, y, 0);
    group.add(b);
  });
  // Base block
  const fbk = new THREE.Mesh(new THREE.BoxGeometry(.1, .065, .42), whiteMat);
  fbk.position.set(-.16, .43, 0);
  group.add(fbk);

  // ══ SIDE DISH ANTENNA ══
  const sdRod = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .48, 8), redMat);
  sdRod.position.set(-.06, .3, .62); sdRod.rotation.x = Math.PI * .1;
  group.add(sdRod);
  const sdDisk = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .023, 26), whiteMat);
  sdDisk.position.set(-.06, .5, .77);
  group.add(sdDisk);
  const sdDot = new THREE.Mesh(new THREE.CircleGeometry(.04, 14), darkRedMat);
  sdDot.position.set(-.06, .514, .77); sdDot.rotation.x = -Math.PI/2;
  group.add(sdDot);

  // ══ GRIP ══
  const gripGeo = new THREE.BoxGeometry(.16, .56, .148);
  const grip = new THREE.Mesh(gripGeo, darkMat);
  grip.position.set(.03, -.58, 0); grip.rotation.z = .13;
  grip.castShadow = true;
  group.add(grip);
  // Grip lower curve
  const gcG = new THREE.TorusGeometry(.165, .076, 10, 22, Math.PI * .56);
  const gc = new THREE.Mesh(gcG, darkMat);
  gc.rotation.z = Math.PI * .72; gc.position.set(.14, -.83, 0);
  group.add(gc);

  // ══ BOTTOM WHEEL ══
  const wh = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .072, 32), darkMat);
  wh.position.set(.09, -.97, 0); wh.castShadow = true;
  group.add(wh);
  const wi = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .088, 24), darkRedMat);
  wi.position.set(.09, -.97, 0);
  group.add(wi);

  // Trigger
  const tr = new THREE.Mesh(new THREE.BoxGeometry(.03, .14, .036), darkMat);
  tr.position.set(.22, -.24, 0); tr.rotation.z = .22;
  group.add(tr);

  // Center
  const box3 = new THREE.Box3().setFromObject(group);
  const ctr = new THREE.Vector3();
  box3.getCenter(ctr);
  group.children.forEach(c => c.position.sub(ctr));

  group.userData.glowGreenMat = glowGreenMat;
  group.userData.glowCyanMat  = glowCyanMat;
  return group;
}

export function initRayGunViewer(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(36, container.clientWidth / container.clientHeight, 0.1, 200);
  camera.position.set(0, 1, 6);

  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = .08;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.8;
  controls.target.set(0, 0, 0);

  const keyLight = new THREE.DirectionalLight(0xfff0d0, 2.2);
  keyLight.position.set(4, 5, 4);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x8888ff, .8);
  rimLight.position.set(-4, 2, -3);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, .6);
  fillLight.position.set(0, -2, 4);
  scene.add(fillLight);

  scene.add(new THREE.AmbientLight(0xffffff, .5));

  // Loading indicator
  const loadDiv = document.createElement('div');
  loadDiv.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.5);font-size:13px;font-family:sans-serif;pointer-events:none';
  loadDiv.textContent = 'Cargando modelo…';
  container.style.position = 'relative';
  container.appendChild(loadDiv);

  const loader = new GLTFLoader();
  MeshoptDecoder.ready.then(() => loader.setMeshoptDecoder(MeshoptDecoder));
  loader.load('assets/models/raygun-opt.glb', (gltf) => {
    console.log('GLB loaded OK', gltf);
    const model = gltf.scene;

    // Fit model in view
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 3.2 / maxDim;
    model.scale.setScalar(scale);

    // Center at origin
    box.setFromObject(model);
    const center = new THREE.Vector3();
    box.getCenter(center);
    model.position.sub(center);

    model.rotation.y = Math.PI * .15;
    model.castShadow = true;
    model.receiveShadow = true;
    scene.add(model);
    loadDiv.remove();
  }, undefined, (err) => {
    console.error('GLB load error:', err);
    loadDiv.textContent = 'Error cargando modelo';
  });

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += .035;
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
