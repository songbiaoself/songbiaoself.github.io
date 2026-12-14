import * as THREE from './libs/three.module.min.js';

// Render the same orthographic model on devices without WebGL.
export function canvasRenderer(rig, camera) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  const modelView = new THREE.Matrix4();
  const normalMatrix = new THREE.Matrix3();
  const point = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const shade = new THREE.Color();
  const key = new THREE.Vector3(-0.43, 0.80, 0.65).normalize();
  const rim = new THREE.Vector3(0.82, 0.65, -0.62).normalize();
  const textures = new WeakMap();
  const meshes = [];
  let frame, depth;

  rig.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry;
    geometry.computeBoundingBox();
    meshes.push({
      mesh,
      position: geometry.attributes.position,
      normals: geometry.attributes.normal,
      order: geometry.index?.array,
      box: geometry.boundingBox,
    });
  });

  function project(x, y, z) {
    point.set(x, y, z).applyMatrix4(modelView);
    return [
      (point.x - camera.left) * frame.width / (camera.right - camera.left),
      (camera.top - point.y) * frame.height / (camera.top - camera.bottom),
      point.z,
    ];
  }

  function rasterize(a, b, c, color, texture, secondHalf = false) {
    const bx = b[0] - a[0], by = b[1] - a[1];
    const cx = c[0] - a[0], cy = c[1] - a[1];
    const cross = bx * cy - by * cx;
    if (cross >= -0.005) return;
    const left = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
    const top = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
    const right = Math.min(frame.width - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const bottom = Math.min(frame.height - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const bz = b[2] - a[2], cz = c[2] - a[2];
    const red = (color >>> 16) & 255, green = (color >>> 8) & 255, blue = color & 255;
    const stepU = cy / cross, stepV = -by / cross;
    for (let y = top; y <= bottom; y++) {
      const dy = y + 0.5 - a[1];
      let u = ((left + 0.5 - a[0]) * cy - dy * cx) / cross;
      let v = (bx * dy - by * (left + 0.5 - a[0])) / cross;
      for (let x = left, index = y * frame.width + left; x <= right; x++, index++, u += stepU, v += stepV) {
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
        const z = a[2] + u * bz + v * cz;
        if (depth[index] > z) continue;
        const pixel = index * 4;
        if (texture) {
          const tx = Math.max(0, (secondHalf ? 1 - v : v) * (texture.width - 1)) | 0;
          const ty = Math.max(0, (secondHalf ? 1 - u : u) * (texture.height - 1)) | 0;
          const sample = (ty * texture.width + tx) * 4;
          frame.data[pixel] = texture.data[sample];
          frame.data[pixel + 1] = texture.data[sample + 1];
          frame.data[pixel + 2] = texture.data[sample + 2];
        } else {
          frame.data[pixel] = red;
          frame.data[pixel + 1] = green;
          frame.data[pixel + 2] = blue;
        }
        frame.data[pixel + 3] = 255;
        depth[index] = z;
      }
    }
  }

  function drawScreen({ material }, { min, max }) {
    if (material.transparent) return;
    const map = material.map;
    let texture = textures.get(map);
    if (texture?.version !== map.version) {
      const { width, height } = map.image;
      const pixels = map.image.getContext('2d').getImageData(0, 0, width, height);
      texture = { version: map.version, width, height, data: pixels.data };
      textures.set(map, texture);
    }
    const topLeft = project(min.x, max.y, max.z);
    const topRight = project(max.x, max.y, max.z);
    const bottomLeft = project(min.x, min.y, max.z);
    const bottomRight = project(max.x, min.y, max.z);
    rasterize(topLeft, bottomLeft, topRight, 0, texture);
    rasterize(bottomRight, topRight, bottomLeft, 0, texture, true);
  }

  function drawMesh({ mesh, position, normals, order }) {
    const projected = Array.from({ length: position.count }, (_, index) =>
      project(position.getX(index), position.getY(index), position.getZ(index)));
    const material = mesh.material;
    const steps = order?.length ?? position.count;
    normalMatrix.getNormalMatrix(mesh.matrixWorld);
    for (let index = 0; index < steps; index += 3) {
      const a = order ? order[index] : index;
      const b = order ? order[index + 1] : index + 1;
      const c = order ? order[index + 2] : index + 2;
      let color = material.color;
      if (!material.isMeshBasicMaterial) {
        normal.fromBufferAttribute(normals, a).applyNormalMatrix(normalMatrix);
        const diffuse = 0.49 + Math.max(0, normal.dot(key)) * 0.76 + Math.max(0, normal.dot(rim)) * 0.39;
        color = shade.copy(color).multiplyScalar(diffuse);
      }
      rasterize(projected[a], projected[b], projected[c], color.getHex());
    }
  }

  return {
    domElement: canvas,
    setSize(width, height) {
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      frame = context.createImageData(canvas.width, canvas.height);
      depth = new Float32Array(canvas.width * canvas.height);
    },
    render(scene) {
      frame.data.fill(0);
      depth.fill(-Infinity);
      scene.updateMatrixWorld();
      camera.updateMatrixWorld();
      for (const entry of meshes) {
        const { mesh, box } = entry;
        if (!mesh.visible) continue;
        modelView.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld);
        if (mesh.material.map) drawScreen(mesh, box);
        else drawMesh(entry);
      }
      context.putImageData(frame, 0, 0);
    },
  };
}
