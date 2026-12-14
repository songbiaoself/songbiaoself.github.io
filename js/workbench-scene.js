import * as THREE from './libs/three.module.min.js';

function roundedCase(width, height, depth, radius) {
  const x = width / 2, y = height / 2, r = radius;
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  const bevel = Math.min(r * 0.45, depth * 0.23);
  return new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 3, steps: 1, curveSegments: 6,
  }).translate(0, 0, -(depth - bevel * 2) / 2);
}

const finish = (color, roughness = 0.62, metalness = 0.08) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

function addMesh(parent, shape, material, x, y, z) {
  const mesh = new THREE.Mesh(shape, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function plate(parent, material, width, height, depth, x, y, z, radius = 0.045) {
  return addMesh(parent, roundedCase(width, height, depth, radius), material, x, y, z);
}

function indicator(parent, material, x, y, z, radius) {
  const lens = addMesh(parent, new THREE.CylinderGeometry(radius, radius, 0.014, 12), material, x, y, z);
  lens.rotation.x = Math.PI / 2;
  return lens;
}

function screenDisplay() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });

  function draw(on) {
    const background = ctx.createLinearGradient(0, 0, 0, 400);
    background.addColorStop(0, on ? '#102923' : '#101a18');
    background.addColorStop(1, on ? '#071714' : '#080e0e');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 640, 400);
    if (on) {
      ctx.fillStyle = '#83d8a4';
      ctx.font = '22px monospace';
      ctx.fillText('SONGBIAO:~', 39, 60);
      ctx.fillStyle = '#70be9a';
      ctx.textAlign = 'right';
      ctx.fillText('TTY 01', 603, 60);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#3b745c';
      ctx.fillRect(38, 80, 565, 2);
      ctx.font = '34px monospace';
      ctx.fillStyle = '#b8fbd3';
      ctx.shadowColor = '#7aecad';
      ctx.shadowBlur = 11;
      ctx.fillText('> while(alive())', 39, 163);
      ctx.fillText('    study();', 39, 215);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#93e9b6';
      ctx.fillRect(40, 259, 20, 31);
      ctx.font = '19px monospace';
      ctx.fillStyle = '#74aa93';
      ctx.fillText('SYSTEM READY', 39, 352);
    }
    ctx.fillStyle = '#0002';
    for (let y = 0; y < 400; y += 5) ctx.fillRect(0, y, 640, 1);
    texture.needsUpdate = true;
  }

  draw(true);
  return { material, draw };
}

function keyboard(parent, materials) {
  const deck = new THREE.Group();
  deck.position.set(-0.16, 0.54, 1.28);
  deck.rotation.x = 0.08;
  parent.add(deck);
  const { graphite, shell, key, darkKey, orange, steel } = materials;
  plate(deck, graphite, 3.54, 0.18, 1.22, 0, 0, 0);
  plate(deck, steel, 3.48, 0.075, 1.15, 0, 0.115, 0);
  plate(deck, shell, 3.28, 0.022, 1.03, -0.02, 0.169, -0.015);
  const keyUnit = 0.22;
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6],
    [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.15],
    [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.9],
    [2.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.5],
    [1.2, 1.15, 1.2, 6.5, 1.15, 1.2, 1.1, 1.1],
  ];
  rows.forEach((row, y) => {
    let x = -1.61;
    row.forEach((units, index) => {
      const span = units * keyUnit;
      const z = -0.425 + y * 0.207;
      const center = x + span / 2;
      const modifier = index === 0 || index === row.length - 1;
      const accent = (y === 0 && index === 0) || (y === 2 && index === row.length - 1);
      const color = accent ? orange : (modifier ? darkKey : key);
      plate(deck, color, span - 0.028, 0.059, 0.165, center, 0.207, z, 0.021);
      if (!modifier && units === 1) {
        plate(deck, graphite, 0.038, 0.002, 0.015, center - 0.035, 0.248, z - 0.019, 0.002);
      }
      x += span;
    });
  });
}

function workstation(parent) {
  const materials = {
    shell: finish(0x677a72), steel: finish(0x9daf9c, 0.49),
    graphite: finish(0x2c3b39), black: finish(0x101d1c),
    key: finish(0xabbab0), darkKey: finish(0x70867c), orange: finish(0xdf7950),
  };
  const { shell, steel, graphite, black, orange } = materials;
  const glow = new THREE.MeshBasicMaterial({ color: 0xaaf3c1, toneMapped: false });
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext('2d');
  const shade = ctx.createRadialGradient(64, 64, 16, 64, 64, 62);
  shade.addColorStop(0, '#000c');
  shade.addColorStop(1, '#0000');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = addMesh(parent, new THREE.PlaneGeometry(7.5, 6.4), new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false, opacity: 0.8,
  }), 0.15, -0.06, 0.46);
  shadow.rotation.x = -Math.PI / 2;

  plate(parent, graphite, 5.8, 0.15, 3.7, 0, 0.12, 0.33, 0.065);
  plate(parent, shell, 5.76, 0.07, 3.68, 0, 0.247, 0.33, 0.033);
  plate(parent, black, 5.59, 0.045, 3.49, 0, 0.303, 0.33, 0.018);
  plate(parent, glow, 1.05, 0.013, 0.012, -1.76, 0.166, 2.19, 0.006);
  for (const x of [-2.62, 2.62]) {
    plate(parent, black, 0.25, 0.08, 0.25, x, 0.017, 1.9);
    plate(parent, black, 0.25, 0.08, 0.25, x, 0.017, -1.25);
  }

  plate(parent, graphite, 2.44, 0.21, 1.55, -0.10, 0.45, -0.45, 0.078);
  plate(parent, steel, 2.38, 0.06, 1.50, -0.10, 0.583, -0.45, 0.027);
  plate(parent, shell, 1.63, 0.42, 1.03, -0.10, 0.80, -0.55, 0.11);
  plate(parent, graphite, 3.27, 2.38, 1.27, -0.10, 2.29, -0.61, 0.18);
  plate(parent, shell, 3.61, 2.62, 1.17, -0.10, 2.29, -0.24, 0.19);
  plate(parent, steel, 3.56, 2.57, 0.26, -0.10, 2.29, 0.396, 0.15);
  plate(parent, graphite, 3.16, 2.01, 0.07, -0.10, 2.43, 0.55, 0.115);
  plate(parent, black, 2.93, 1.81, 0.042, -0.10, 2.43, 0.601, 0.079);
  const display = screenDisplay();
  const glass = plate(parent, display.material, 2.81, 1.70, 0.012, -0.10, 2.43, 0.632, 0.054);
  // The screen face uses planar UVs instead of the extruder's world-unit UVs.
  const positions = glass.geometry.attributes.position;
  const uv = glass.geometry.attributes.uv;
  for (let index = 0; index < uv.count; index++) {
    uv.setXY(index, positions.getX(index) / 2.83 + 0.5, positions.getY(index) / 1.72 + 0.5);
  }

  plate(parent, graphite, 0.47, 0.10, 0.019, -1.46, 1.19, 0.542, 0.018);
  plate(parent, orange, 0.245, 0.019, 0.01, -1.46, 1.19, 0.558, 0.007);
  indicator(parent, graphite, 1.49, 1.20, 0.544, 0.067);
  const lamp = indicator(parent, glow, 1.28, 1.20, 0.548, 0.029);
  for (let index = 0; index < 8; index++) {
    plate(parent, graphite, 0.016, 0.11, 0.50, 1.779, 2.60 - index * 0.09, -0.29, 0.013);
  }
  for (let index = 0; index < 9; index++) {
    plate(parent, graphite, 0.034, 0.013, 0.43, -0.33 + index * 0.12, 3.685, -0.58, 0.008);
  }

  keyboard(parent, materials);
  plate(parent, graphite, 0.66, 0.16, 0.85, 2.24, 0.43, 1.25, 0.079);
  plate(parent, shell, 0.61, 0.10, 0.80, 2.24, 0.543, 1.25, 0.071);
  plate(parent, black, 0.027, 0.017, 0.29, 2.24, 0.607, 1.11, 0.011);
  plate(parent, orange, 0.054, 0.035, 0.121, 2.24, 0.615, 1.12, 0.015);

  return (on) => {
    display.draw(on);
    lamp.visible = on;
  };
}

export async function mountScene() {
  const container = document.querySelector('#scene-canvas');
  const area = document.querySelector('#scene-area');
  const controls = document.querySelector('#scene-controls');
  const hero = container.closest('.hero');
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-6, 6, 3, -3, 0.1, 50);
  camera.position.set(0, 6.0, 11);
  camera.lookAt(0, 1.70, 0.10);
  scene.add(new THREE.HemisphereLight(0xc4eedc, 0x455951, 2.2));
  const key = new THREE.DirectionalLight(0xe0f5e9, 2.65);
  key.position.set(-3.5, 6, 5);
  const rim = new THREE.DirectionalLight(0x75caaf, 2.05);
  rim.position.set(5, 5, -4);
  const warm = new THREE.DirectionalLight(0xe2aa84, 0.65);
  warm.position.set(4, 1, 3);
  scene.add(key, rim, warm);

  const rig = new THREE.Group();
  scene.add(rig);
  const setPower = workstation(rig);
  let renderer;
  if ('WebGL2RenderingContext' in window) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (context) {
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
      renderer.setClearColor(0, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
    }
  }
  const software = !renderer;
  if (software) {
    const { canvasRenderer } = await import('./workbench-canvas.js');
    renderer = canvasRenderer(rig, camera);
  }
  if (!software) renderer.setPixelRatio(Math.min(1.65, window.devicePixelRatio || 1));
  container.append(renderer.domElement);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const homeAngle = -0.43;
  let yaw = homeAngle, tilt = 0, on = true, pointer = null, frame = 0, lost = false;
  rig.rotation.y = yaw;

  function render() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (lost) return;
    const step = reducedMotion.matches || software ? 1 : 0.22;
    const animate = Math.abs(yaw - rig.rotation.y) + Math.abs(tilt - rig.rotation.x) > 0.002;
    rig.rotation.y = animate ? THREE.MathUtils.lerp(rig.rotation.y, yaw, step) : yaw;
    rig.rotation.x = animate ? THREE.MathUtils.lerp(rig.rotation.x, tilt, step) : tilt;
    renderer.render(scene, camera);
    if (animate && step !== 1) requestRender();
  }

  function requestRender() {
    if (!frame && !lost) frame = requestAnimationFrame(render);
  }

  function sizeScene() {
    const bounds = container.getBoundingClientRect();
    const target = area.getBoundingClientRect();
    const mobile = matchMedia('(max-width: 760px)').matches;
    const centerX = target.left - bounds.left + target.width / 2;
    const centerY = target.top - bounds.top + (target.height - (mobile ? 49 : 56)) / 2;
    const scale = Math.max((mobile ? 7.20 : 7.15) / target.width, 5.38 / (target.height - 58));
    camera.left = -centerX * scale;
    camera.right = (bounds.width - centerX) * scale;
    camera.top = centerY * scale;
    camera.bottom = -(bounds.height - centerY) * scale;
    camera.updateProjectionMatrix();
    renderer.setSize(bounds.width, bounds.height, false);
    requestRender();
  }

  area.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || controls.contains(event.target)) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, tilt };
    area.setPointerCapture(event.pointerId);
    area.classList.add('is-dragging');
  });
  area.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer?.id) return;
    yaw = pointer.yaw + (event.clientX - pointer.x) * 0.012;
    tilt = THREE.MathUtils.clamp(pointer.tilt + (event.clientY - pointer.y) * 0.006, -0.25, 0.25);
    requestRender();
  });
  area.addEventListener('lostpointercapture', () => {
    pointer = null;
    area.classList.remove('is-dragging');
  });

  controls.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    switch (button?.dataset.scene) {
      case 'left': yaw -= Math.PI / 5; break;
      case 'right': yaw += Math.PI / 5; break;
      case 'reset':
        yaw = homeAngle + Math.round((yaw - homeAngle) / (2 * Math.PI)) * 2 * Math.PI;
        tilt = 0;
        break;
      case 'power':
        on = !on;
        button.setAttribute('aria-pressed', String(on));
        setPower(on);
        break;
      default: return;
    }
    requestRender();
  });

  renderer.domElement.addEventListener('webglcontextlost', () => {
    lost = true;
    hero.classList.remove('scene-ready');
    controls.hidden = true;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    lost = false;
    render();
    controls.hidden = false;
    hero.classList.add('scene-ready');
  });
  new ResizeObserver(sizeScene).observe(container);
  sizeScene();
  render();
  controls.hidden = false;
  hero.classList.add('scene-ready');
}
