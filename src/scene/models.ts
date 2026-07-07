import * as THREE from 'three';
import type { MaterialKind } from './constants';
import { tuneMaterial } from './materials';

export function prepareModelTemplate(
  source: THREE.Object3D,
  targetWidth: number,
  materialKind: MaterialKind
) {
  source.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(source);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  source.position.set(-center.x, -box.min.y, -center.z);

  const normScale = targetWidth / Math.max(size.x, size.z);
  source.scale.setScalar(normScale);

  source.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.castShadow = true;
    child.receiveShadow = true;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((m) => tuneMaterial(m, materialKind));
  });

  return source;
}

export function prepareLeafTemplate(source: THREE.Object3D, targetWidth: number) {
  source.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(source);
  let size = new THREE.Vector3();
  box.getSize(size);

  const dims = [
    { axis: 'x' as const, val: size.x },
    { axis: 'y' as const, val: size.y },
    { axis: 'z' as const, val: size.z },
  ].sort((a, b) => a.val - b.val);
  const minDim = dims[0].val;
  const maxDim = dims[2].val;
  if (maxDim > minDim * 1.25) {
    const thin = dims[0].axis;
    if (thin === 'x') {
      source.rotation.z = Math.PI / 2;
    } else if (thin === 'z') {
      source.rotation.x = -Math.PI / 2;
    }
    source.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(source);
    box.getSize(size);
  }

  const center = new THREE.Vector3();
  box.getCenter(center);
  source.position.set(-center.x, -box.min.y, -center.z);

  const normScale = targetWidth / Math.max(size.x, size.z);
  source.scale.setScalar(normScale);

  source.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.castShadow = true;
    child.receiveShadow = true;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((m) => tuneMaterial(m, 'leaf'));
  });

  return source;
}

export interface LotusSpawnInfo {
  name?: string;
  desc?: string;
  type?: 'white' | 'pink';
}

export function spawnLotus(
  scene: THREE.Scene,
  template: THREE.Object3D,
  x: number,
  z: number,
  scale: number,
  rotY: number,
  glowColor: number,
  glowStrength: number,
  info: LotusSpawnInfo,
  lotusInstances: THREE.Object3D[]
) {
  const lotus = template.clone(true);
  lotus.scale.multiplyScalar(scale);
  lotus.position.set(x, 0.02, z);
  lotus.rotation.y = rotY;
  lotus.userData.isLotusModel = true;
  lotus.userData.lotusName = info.name || '荷花';
  lotus.userData.lotusDesc = info.desc || '于幽夜莲池中静静绽放。';
  lotus.userData.lotusType = info.type || 'white';
  lotus.userData.phase = Math.random() * Math.PI * 2;
  lotus.userData.speed = 0.6 + Math.random() * 0.5;
  lotus.userData.origX = x;
  lotus.userData.origZ = z;
  lotus.userData.baseRotX = 0;
  lotus.userData.baseRotZ = 0;

  const glow = new THREE.PointLight(glowColor, glowStrength * scale, 5 * scale);
  glow.position.set(0, 0.6 * scale, 0);
  lotus.add(glow);
  lotus.userData.glow = glow;
  lotus.userData.glowBase = glowStrength;

  scene.add(lotus);
  lotusInstances.push(lotus);
  return lotus;
}

export function spawnLeaf(
  scene: THREE.Scene,
  template: THREE.Object3D,
  x: number,
  z: number,
  scale: number,
  rotY: number,
  leafInstances: THREE.Object3D[]
) {
  const leaf = template.clone(true);
  leaf.scale.multiplyScalar(scale);
  leaf.position.set(x, 0.02, z);
  leaf.rotation.y = rotY;
  leaf.userData.isLeaf = true;
  leaf.userData.phase = Math.random() * Math.PI * 2;
  leaf.userData.speed = 0.4 + Math.random() * 0.4;
  leaf.userData.origX = x;
  leaf.userData.origZ = z;
  leaf.userData.baseRotX = leaf.rotation.x;
  leaf.userData.baseRotY = leaf.rotation.y;
  leaf.userData.baseRotZ = leaf.rotation.z;

  scene.add(leaf);
  leafInstances.push(leaf);
  return leaf;
}

export function findLotusRoot(obj: THREE.Object3D): THREE.Object3D | null {
  let current: THREE.Object3D | null = obj;
  while (current) {
    if (current.userData?.isLotusModel) return current;
    current = current.parent;
  }
  return null;
}
