/**
 * iOS Banana — 3D Pose Editor (Three.js)
 * Mannequin 3D articulé, caméra orbitale, rotation joints, presets, export PNG/OpenPose.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const DEG = Math.PI / 180;

// ========================
// JOINT LABELS
// ========================
const JOINT_NAMES = {
  hips:'Hanches', spine:'Colonne', chest:'Poitrine', neck:'Cou', head:'Tête',
  upperArmL:'Bras G', forearmL:'Avant-bras G', handL:'Main G',
  upperArmR:'Bras D', forearmR:'Avant-bras D', handR:'Main D',
  upperLegL:'Cuisse G', lowerLegL:'Tibia G', footL:'Pied G',
  upperLegR:'Cuisse D', lowerLegR:'Tibia D', footR:'Pied D',
};

// ========================
// PRESETS (joint rotations in degrees [rx, ry, rz])
// ========================
const PRESETS = {
  'Debout': {
    upperArmL:[0,0,10], forearmL:[0,0,5],
    upperArmR:[0,0,-10], forearmR:[0,0,-5],
  },
  'Marche': {
    upperLegL:[25,0,0], lowerLegL:[15,0,0],
    upperLegR:[-25,0,0], lowerLegR:[40,0,0],
    upperArmL:[-20,0,15], forearmL:[30,0,0],
    upperArmR:[20,0,-15], forearmR:[15,0,0],
  },
  'Course': {
    hips:[-5,0,0], chest:[10,0,0],
    upperLegL:[50,0,0], lowerLegL:[60,0,0],
    upperLegR:[-30,0,0], lowerLegR:[80,0,0],
    upperArmL:[-40,0,20], forearmL:[80,0,0],
    upperArmR:[40,0,-20], forearmR:[80,0,0],
  },
  'Assis': {
    upperLegL:[90,5,0], lowerLegL:[90,0,0],
    upperLegR:[90,-5,0], lowerLegR:[90,0,0],
    upperArmL:[10,0,25], forearmL:[50,0,0],
    upperArmR:[10,0,-25], forearmR:[50,0,0],
  },
  'Combat': {
    hips:[0,20,0], chest:[5,15,0],
    upperLegL:[15,-15,10], lowerLegL:[25,0,0],
    upperLegR:[10,15,-10], lowerLegR:[20,0,0],
    upperArmL:[60,-30,40], forearmL:[110,0,0],
    upperArmR:[80,20,30], forearmR:[100,0,0],
  },
  'Danse': {
    hips:[0,-15,-5], chest:[0,-10,-5], head:[0,-15,5],
    upperLegL:[10,-10,15], lowerLegL:[10,0,0],
    upperLegR:[-10,10,-15], lowerLegR:[50,0,0],
    upperArmL:[40,0,130], forearmL:[0,0,30],
    upperArmR:[60,0,-140], forearmR:[0,30,20],
  },
  'Saut': {
    hips:[-5,0,0], chest:[10,0,0], head:[10,0,0],
    upperLegL:[20,-5,10], lowerLegL:[30,0,0],
    upperLegR:[20,5,-10], lowerLegR:[30,0,0],
    upperArmL:[30,0,150], forearmL:[0,0,10],
    upperArmR:[30,0,-150], forearmR:[0,0,-10],
  },
  'Accroupi': {
    hips:[-10,0,0],
    upperLegL:[110,-10,5], lowerLegL:[120,0,0],
    upperLegR:[110,10,-5], lowerLegR:[120,0,0],
    upperArmL:[20,0,25], forearmL:[60,0,0],
    upperArmR:[20,0,-25], forearmR:[60,0,0],
    chest:[10,0,0],
  },
  'Coup de pied': {
    hips:[0,10,0], chest:[0,10,-5],
    upperLegL:[10,0,0], lowerLegL:[15,0,0],
    upperLegR:[85,0,-15], lowerLegR:[10,0,0],
    upperArmL:[30,0,35], forearmL:[40,0,0],
    upperArmR:[-20,0,-50], forearmR:[20,0,0],
  },
  'Yoga (arbre)': {
    upperLegL:[0,0,0], lowerLegL:[5,0,0],
    upperLegR:[30,-40,30], lowerLegR:[120,0,0],
    upperArmL:[10,0,150], forearmL:[0,-90,-30],
    upperArmR:[10,0,-150], forearmR:[0,90,30],
    chest:[5,0,0], head:[5,0,0],
  },
  'Salut': {
    upperArmL:[0,0,10], forearmL:[0,0,5],
    upperArmR:[160,-10,20], forearmR:[20,0,0],
  },
  'T-Pose': {},
};

// ========================
// GLOBALS
// ========================
let scene, camera, renderer, controls, mannequin;
let joints = {};
let bodyMeshes = {};
let jointSpheres = {};
let selectedJoint = null;
let historyStack = [];
let gridHelper;
let initialized = false;

// ========================
// HELPERS
// ========================
function capsule(length, radius, color) {
  const geo = new THREE.CapsuleGeometry(radius, length, 6, 12);
  const mat = new THREE.MeshPhongMaterial({ color, shininess: 30 });
  return new THREE.Mesh(geo, mat);
}

function sphere(radius, color) {
  const geo = new THREE.SphereGeometry(radius, 16, 12);
  const mat = new THREE.MeshPhongMaterial({ color, shininess: 40 });
  return new THREE.Mesh(geo, mat);
}

function box(w, h, d, color) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshPhongMaterial({ color, shininess: 30 });
  return new THREE.Mesh(geo, mat);
}

// ========================
// BUILD MANNEQUIN
// ========================
function buildMannequin() {
  if (mannequin) scene.remove(mannequin);
  mannequin = new THREE.Group();
  joints = {};
  bodyMeshes = {};
  jointSpheres = {};

  const C = 0x7799bb; // body color
  const J = 0xccddee; // joint color
  const jR = 0.035;   // joint sphere radius

  function addJoint(name, parent, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    joints[name] = g;
    const s = sphere(jR, J);
    g.add(s);
    jointSpheres[name] = s;
    return g;
  }

  // HIPS (root) — at origin, mannequin stands on ground at y=0
  const hips = addJoint('hips', mannequin, 0, 0.95, 0);

  // Hip mesh (wide capsule)
  const hipMesh = capsule(0.08, 0.1, C);
  hipMesh.rotation.z = Math.PI / 2;
  hips.add(hipMesh);
  bodyMeshes.hips = hipMesh;

  // SPINE (goes UP from hips)
  const spine = addJoint('spine', hips, 0, 0.08, 0);
  const spineMesh = capsule(0.12, 0.07, C);
  spineMesh.position.y = 0.06;
  spine.add(spineMesh);
  bodyMeshes.spine = spineMesh;

  // CHEST
  const chest = addJoint('chest', spine, 0, 0.14, 0);
  const chestMesh = box(0.32, 0.22, 0.18, C);
  chestMesh.position.y = 0.11;
  chest.add(chestMesh);
  bodyMeshes.chest = chestMesh;

  // NECK
  const neck = addJoint('neck', chest, 0, 0.24, 0);
  const neckMesh = capsule(0.06, 0.035, C);
  neckMesh.position.y = 0.03;
  neck.add(neckMesh);
  bodyMeshes.neck = neckMesh;

  // HEAD
  const head = addJoint('head', neck, 0, 0.08, 0);
  const headMesh = sphere(0.1, C);
  headMesh.position.y = 0.1;
  head.add(headMesh);
  bodyMeshes.head = headMesh;
  jointSpheres.head.visible = false;

  // === LEFT ARM ===
  // Shoulder pivot at top of chest, offset to left
  const shoulderL = new THREE.Group();
  shoulderL.position.set(0.18, 0.21, 0);
  chest.add(shoulderL);

  // Upper arm (default: hangs down, -Y)
  const upperArmL = addJoint('upperArmL', shoulderL, 0, 0, 0);
  const uaL = capsule(0.24, 0.04, C);
  uaL.position.y = -0.12;
  upperArmL.add(uaL);
  bodyMeshes.upperArmL = uaL;

  // Forearm
  const forearmL = addJoint('forearmL', upperArmL, 0, -0.26, 0);
  const faL = capsule(0.22, 0.035, C);
  faL.position.y = -0.11;
  forearmL.add(faL);
  bodyMeshes.forearmL = faL;

  // Hand
  const handL = addJoint('handL', forearmL, 0, -0.24, 0);
  const hlMesh = box(0.06, 0.09, 0.03, C);
  hlMesh.position.y = -0.045;
  handL.add(hlMesh);
  bodyMeshes.handL = hlMesh;

  // === RIGHT ARM ===
  const shoulderR = new THREE.Group();
  shoulderR.position.set(-0.18, 0.21, 0);
  chest.add(shoulderR);

  const upperArmR = addJoint('upperArmR', shoulderR, 0, 0, 0);
  const uaR = capsule(0.24, 0.04, C);
  uaR.position.y = -0.12;
  upperArmR.add(uaR);
  bodyMeshes.upperArmR = uaR;

  const forearmR = addJoint('forearmR', upperArmR, 0, -0.26, 0);
  const faR = capsule(0.22, 0.035, C);
  faR.position.y = -0.11;
  forearmR.add(faR);
  bodyMeshes.forearmR = faR;

  const handR = addJoint('handR', forearmR, 0, -0.24, 0);
  const hrMesh = box(0.06, 0.09, 0.03, C);
  hrMesh.position.y = -0.045;
  handR.add(hrMesh);
  bodyMeshes.handR = hrMesh;

  // === LEFT LEG ===
  const upperLegL = addJoint('upperLegL', hips, 0.09, -0.02, 0);
  const ulL = capsule(0.32, 0.05, C);
  ulL.position.y = -0.16;
  upperLegL.add(ulL);
  bodyMeshes.upperLegL = ulL;

  const lowerLegL = addJoint('lowerLegL', upperLegL, 0, -0.34, 0);
  const llL = capsule(0.30, 0.042, C);
  llL.position.y = -0.15;
  lowerLegL.add(llL);
  bodyMeshes.lowerLegL = llL;

  const footL = addJoint('footL', lowerLegL, 0, -0.32, 0);
  const flMesh = box(0.08, 0.05, 0.16, C);
  flMesh.position.set(0, -0.025, 0.04);
  footL.add(flMesh);
  bodyMeshes.footL = flMesh;

  // === RIGHT LEG ===
  const upperLegR = addJoint('upperLegR', hips, -0.09, -0.02, 0);
  const ulR = capsule(0.32, 0.05, C);
  ulR.position.y = -0.16;
  upperLegR.add(ulR);
  bodyMeshes.upperLegR = ulR;

  const lowerLegR = addJoint('lowerLegR', upperLegR, 0, -0.34, 0);
  const llR = capsule(0.30, 0.042, C);
  llR.position.y = -0.15;
  lowerLegR.add(llR);
  bodyMeshes.lowerLegR = llR;

  const footR = addJoint('footR', lowerLegR, 0, -0.32, 0);
  const frMesh = box(0.08, 0.05, 0.16, C);
  frMesh.position.set(0, -0.025, 0.04);
  footR.add(frMesh);
  bodyMeshes.footR = frMesh;

  scene.add(mannequin);
}

// ========================
// SCENE
// ========================
function initScene() {
  const container = document.getElementById('pose-viewport');
  if (!container) return;

  const w = container.clientWidth;
  const h = Math.max(450, Math.round(w * 1.2));
  container.style.height = h + 'px';

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a2e);

  camera = new THREE.PerspectiveCamera(40, w / h, 0.01, 50);
  camera.position.set(0, 1.1, 3.5);

  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.9, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.1;
  controls.minDistance = 1.0;
  controls.maxDistance = 8;
  controls.update();

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const dir = new THREE.DirectionalLight(0xffffff, 1.0);
  dir.position.set(3, 5, 3);
  scene.add(dir);
  const back = new THREE.DirectionalLight(0x6688aa, 0.4);
  back.position.set(-2, 3, -3);
  scene.add(back);

  // Grid
  gridHelper = new THREE.GridHelper(6, 30, 0x444466, 0x2a2a44);
  scene.add(gridHelper);

  // Build
  buildMannequin();
  applyPreset('Debout');

  // Raycasting
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  renderer.domElement.addEventListener('pointerdown', (e) => {
    const sx = e.clientX, sy = e.clientY;
    const onUp = (e2) => {
      renderer.domElement.removeEventListener('pointerup', onUp);
      if (Math.abs(e2.clientX - sx) > 5 || Math.abs(e2.clientY - sy) > 5) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e2.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e2.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      const targets = [
        ...Object.entries(jointSpheres).filter(([,s]) => s.visible).map(([n,s]) => ({ name: n, mesh: s })),
        ...Object.entries(bodyMeshes).map(([n,s]) => ({ name: n, mesh: s })),
      ];
      const meshes = targets.map(t => t.mesh);
      const hits = raycaster.intersectObjects(meshes, false);

      if (hits.length) {
        const hit = hits[0].object;
        const found = targets.find(t => t.mesh === hit);
        if (found && joints[found.name]) selectJoint(found.name);
      } else {
        deselectJoint();
      }
    };
    renderer.domElement.addEventListener('pointerup', onUp);
  });

  // Resize
  window.addEventListener('resize', onResize);

  // Animate
  (function loop() { requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); })();
}

function onResize() {
  const c = document.getElementById('pose-viewport');
  if (!c || !renderer) return;
  const w = c.clientWidth;
  const h = Math.max(450, Math.round(w * 1.2));
  c.style.height = h + 'px';
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

// ========================
// JOINT SELECTION
// ========================
function selectJoint(name) {
  deselectJoint();
  selectedJoint = name;
  if (jointSpheres[name]) {
    jointSpheres[name].material.emissive.set(0xd4a017);
    jointSpheres[name].material.emissiveIntensity = 1;
  }
  document.getElementById('pose-joint-label').textContent = JOINT_NAMES[name] || name;
  document.getElementById('pose-selected-joint').textContent = JOINT_NAMES[name] || name;
  document.getElementById('pose-joint-controls').classList.remove('hidden');

  const j = joints[name];
  if (j) {
    const rx = Math.round(j.rotation.x / DEG);
    const ry = Math.round(j.rotation.y / DEG);
    const rz = Math.round(j.rotation.z / DEG);
    setSlider('rx', rx); setSlider('ry', ry); setSlider('rz', rz);
  }
}

function deselectJoint() {
  if (selectedJoint && jointSpheres[selectedJoint]) {
    jointSpheres[selectedJoint].material.emissive.set(0x000000);
    jointSpheres[selectedJoint].material.emissiveIntensity = 0;
  }
  selectedJoint = null;
  document.getElementById('pose-joint-label').textContent = 'Éditeur de poses 3D';
  document.getElementById('pose-joint-controls').classList.add('hidden');
}

function setSlider(axis, val) {
  const el = document.getElementById(`pose-${axis}`);
  const lb = document.getElementById(`pose-${axis}-val`);
  if (el) el.value = val;
  if (lb) lb.textContent = val + '°';
}

// ========================
// PRESETS
// ========================
function savePose() {
  const s = {};
  for (const [n, j] of Object.entries(joints)) s[n] = [j.rotation.x, j.rotation.y, j.rotation.z];
  historyStack.push(s);
  if (historyStack.length > 30) historyStack.shift();
}

function applyPreset(name) {
  savePose();
  const p = PRESETS[name];
  if (!p) return;
  // Reset all
  for (const j of Object.values(joints)) j.rotation.set(0, 0, 0);
  // Apply
  for (const [jn, [rx, ry, rz]] of Object.entries(p)) {
    if (joints[jn]) joints[jn].rotation.set(rx * DEG, ry * DEG, rz * DEG);
  }
  if (selectedJoint) selectJoint(selectedJoint);
}

function mirrorPose() {
  savePose();
  const swaps = [['upperArmL','upperArmR'],['forearmL','forearmR'],['handL','handR'],
    ['upperLegL','upperLegR'],['lowerLegL','lowerLegR'],['footL','footR']];
  for (const [a, b] of swaps) {
    if (!joints[a] || !joints[b]) continue;
    const [ax, ay, az] = [joints[a].rotation.x, joints[a].rotation.y, joints[a].rotation.z];
    const [bx, by, bz] = [joints[b].rotation.x, joints[b].rotation.y, joints[b].rotation.z];
    joints[a].rotation.set(bx, -by, -bz);
    joints[b].rotation.set(ax, -ay, -az);
  }
}

function undoPose() {
  if (!historyStack.length) return;
  const s = historyStack.pop();
  for (const [n, [rx, ry, rz]] of Object.entries(s)) {
    if (joints[n]) joints[n].rotation.set(rx, ry, rz);
  }
  if (selectedJoint) selectJoint(selectedJoint);
}

// ========================
// EXPORT
// ========================
function exportPNG() {
  renderer.render(scene, camera);
  const a = document.createElement('a');
  a.download = 'pose-3d.png';
  a.href = renderer.domElement.toDataURL('image/png');
  a.click();
}

function exportOpenPose() {
  const opScene = new THREE.Scene();
  opScene.background = new THREE.Color(0x000000);

  const wp = {};
  for (const [n, j] of Object.entries(joints)) {
    const v = new THREE.Vector3();
    j.getWorldPosition(v);
    wp[n] = v;
  }

  const links = [
    ['hips','spine',0xff0000],['spine','chest',0xff5500],['chest','neck',0xffaa00],['neck','head',0xffff00],
    ['chest','upperArmL',0x00ff00],['upperArmL','forearmL',0x00ff55],['forearmL','handL',0x00ffaa],
    ['chest','upperArmR',0x00ffff],['upperArmR','forearmR',0x0055ff],['forearmR','handR',0x0000ff],
    ['hips','upperLegL',0xaa00ff],['upperLegL','lowerLegL',0xff00ff],['lowerLegL','footL',0xff00aa],
    ['hips','upperLegR',0xff0055],['upperLegR','lowerLegR',0xaaff00],['lowerLegR','footR',0x55ff00],
  ];

  for (const [a, b, color] of links) {
    if (!wp[a] || !wp[b]) continue;
    const mat = new THREE.LineBasicMaterial({ color, linewidth: 2 });
    const geo = new THREE.BufferGeometry().setFromPoints([wp[a], wp[b]]);
    opScene.add(new THREE.Line(geo, mat));
  }

  for (const pos of Object.values(wp)) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    s.position.copy(pos);
    opScene.add(s);
  }

  renderer.render(opScene, camera);
  const a = document.createElement('a');
  a.download = 'pose-openpose.png';
  a.href = renderer.domElement.toDataURL('image/png');
  a.click();
  renderer.render(scene, camera);
}

function exportToSource() {
  renderer.render(scene, camera);
  const dataUrl = renderer.domElement.toDataURL('image/png');
  if (window.state) { window.state.sourceImages = [dataUrl]; window.state.sourceImage = dataUrl; }
  const previews = document.getElementById('source-previews');
  if (previews) previews.innerHTML = `<div class="source-thumb"><img src="${dataUrl}" style="width:60px;height:60px;object-fit:cover;border-radius:8px" /></div>`;
  const rb = document.getElementById('source-remove-btn');
  if (rb) rb.classList.remove('hidden');
  const h = document.getElementById('source-hint');
  if (h) { h.textContent = '1 image (pose 3D)'; h.classList.remove('hidden'); }
}

// ========================
// UI INIT
// ========================
function initUI() {
  // Sliders
  for (const axis of ['rx','ry','rz']) {
    const sl = document.getElementById(`pose-${axis}`);
    const lb = document.getElementById(`pose-${axis}-val`);
    if (!sl) continue;
    sl.oninput = () => {
      const v = +sl.value;
      lb.textContent = v + '°';
      if (selectedJoint && joints[selectedJoint]) {
        joints[selectedJoint].rotation[axis[1]] = v * DEG;
      }
    };
  }

  document.getElementById('pose-deselect-btn').onclick = deselectJoint;

  // Presets
  const pd = document.getElementById('pose-presets');
  for (const name of Object.keys(PRESETS)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.textContent = name;
    btn.onclick = () => applyPreset(name);
    pd.appendChild(btn);
  }

  // Show joints toggle
  document.getElementById('pose-show-joints').onchange = (e) => {
    for (const s of Object.values(jointSpheres)) s.visible = e.target.checked;
  };

  // Grid toggle
  document.getElementById('pose-show-grid').onchange = (e) => {
    if (gridHelper) gridHelper.visible = e.target.checked;
  };

  // Body type (rebuild mannequin)
  document.getElementById('pose-body-type').onchange = () => {
    // For now, just rebuild default. Future: different proportions.
    buildMannequin();
    applyPreset('Debout');
  };

  // Buttons
  document.getElementById('pose-undo-btn').onclick = undoPose;
  document.getElementById('pose-reset-cam-btn').onclick = () => {
    camera.position.set(0, 1.1, 3.5);
    controls.target.set(0, 0.9, 0);
    controls.update();
  };
  document.getElementById('pose-mirror-btn').onclick = mirrorPose;
  document.getElementById('pose-export-png').onclick = exportPNG;
  document.getElementById('pose-export-openpose').onclick = exportOpenPose;
  document.getElementById('pose-use-source').onclick = () => {
    exportToSource();
    if (window.showToast) window.showToast('Pose ajoutée comme image source');
    if (window.switchTab) window.switchTab('generate');
  };
}

// ========================
// BOOT
// ========================
function tryInit() {
  if (initialized) return;
  const c = document.getElementById('pose-viewport');
  if (!c || c.clientWidth === 0) return;
  initialized = true;
  initScene();
  initUI();
}

// Hook into tab switch
const orig = window.switchTab;
if (orig) {
  window.switchTab = function(tabId) {
    orig(tabId);
    if (tabId === 'poses') { tryInit(); onResize(); }
  };
}

window.addEventListener('load', () => setTimeout(tryInit, 500));
