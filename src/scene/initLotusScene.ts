import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LEAF_COUNT, LOTUS_PLACEMENTS, MODELS } from './constants';
import { rimUniforms } from './materials';
import {
  findLotusRoot,
  prepareLeafTemplate,
  prepareModelTemplate,
  spawnLeaf,
  spawnLotus,
} from './models';

export interface LotusTooltipData {
  name: string;
  desc: string;
  type: 'white' | 'pink';
  x: number;
  y: number;
}

export interface LotusSceneCallbacks {
  onLoadStatus: (text: string) => void;
  onTooltip: (data: LotusTooltipData | null) => void;
}

interface WaterVertex {
  x: number;
  z: number;
  origY: number;
}

interface FireflyData {
  radius: number;
  angle: number;
  height: number;
  phase: number;
  speed: number;
  wander: number;
}

export function initLotusScene(container: HTMLElement, callbacks: LotusSceneCallbacks) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080a1a);
  scene.fog = new THREE.FogExp2(0x080a1a, 0.025);

  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(7, 6, 9.5);
  camera.lookAt(0, 0.4, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.7, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.6;
  controls.minDistance = 5.0;
  controls.maxDistance = 28.0;
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.update();

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(container.clientWidth, container.clientHeight),
    0.75,
    0.45,
    0.12
  );
  composer.addPass(bloomPass);

  scene.add(new THREE.AmbientLight(0x223355, 0.4));

  const moonLight = new THREE.DirectionalLight(0x8888ff, 0.55);
  moonLight.position.set(-3, 5, 2);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.width = 1024;
  moonLight.shadow.mapSize.height = 1024;
  scene.add(moonLight);

  const warmLight = new THREE.DirectionalLight(0xffccaa, 0.78);
  warmLight.position.set(2, 4, 3);
  scene.add(warmLight);

  const lotusLight = new THREE.PointLight(0xffddbb, 0.65, 12);
  lotusLight.position.set(0, 1.5, 0);
  scene.add(lotusLight);

  const rimLight = new THREE.DirectionalLight(0x55eeff, 0.55);
  rimLight.position.set(2, 5, -4);
  scene.add(rimLight);

  const rimLight2 = new THREE.DirectionalLight(0x44ccff, 0.35);
  rimLight2.position.set(-4, 3, 3);
  scene.add(rimLight2);

  const pointLight = new THREE.PointLight(0xffaa77, 0.55, 10);
  pointLight.position.set(0, 2.5, 0);
  scene.add(pointLight);

  scene.add(new THREE.HemisphereLight(0x665566, 0x224422, 0.55));

  const waterGeometry = new THREE.CircleGeometry(16, 80);
  const waterMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x0a0e2a,
    transparent: true,
    opacity: 0.65,
    roughness: 0.2,
    metalness: 0.1,
    envMapIntensity: 0.4,
    clearcoat: 0.3,
    clearcoatRoughness: 0.5,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const water = new THREE.Mesh(waterGeometry, waterMaterial);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.05;
  water.receiveShadow = true;
  scene.add(water);

  const waterPos = waterGeometry.attributes.position;
  const waterVerts: WaterVertex[] = [];
  for (let i = 0; i < waterPos.count; i++) {
    waterVerts.push({
      x: waterPos.getX(i),
      z: waterPos.getZ(i),
      origY: 0,
    });
  }

  const lotusInstances: THREE.Object3D[] = [];
  const leafInstances: THREE.Object3D[] = [];

  async function loadAllModels() {
    callbacks.onLoadStatus('✦ 加载模型... ✦');

    const loader = new GLTFLoader();
    const [whiteGltf, pinkGltf, leafGltf] = await Promise.all([
      loader.loadAsync(MODELS.whiteLotus),
      loader.loadAsync(MODELS.pinkLotus),
      loader.loadAsync(MODELS.leaf),
    ]);

    const whiteTemplate = prepareModelTemplate(whiteGltf.scene, 3.6, 'whiteLotus');
    const pinkTemplate = prepareModelTemplate(pinkGltf.scene, 2.6, 'pinkLotus');
    const leafTemplate = prepareLeafTemplate(leafGltf.scene, 2.2);

    LOTUS_PLACEMENTS.forEach((p) => {
      const tpl = p.type === 'pink' ? pinkTemplate : whiteTemplate;
      const info = { name: p.name, desc: p.desc, type: p.type };
      if (p.type === 'pink') {
        spawnLotus(scene, tpl, p.x, p.z, p.scale, p.rot, 0xffaa88, 0.48, info, lotusInstances);
      } else {
        spawnLotus(scene, tpl, p.x, p.z, p.scale, p.rot, 0xffccaa, 0.35, info, lotusInstances);
      }
    });

    const lotusCenters = LOTUS_PLACEMENTS.map((p) => ({ x: p.x, z: p.z }));
    for (let i = 0; i < LEAF_COUNT; i++) {
      let x: number;
      let z: number;
      let tooClose: boolean;
      let tries = 0;
      do {
        x = (Math.random() - 0.5) * 11;
        z = (Math.random() - 0.5) * 11;
        tooClose = lotusCenters.some((c) => (x - c.x) ** 2 + (z - c.z) ** 2 < 2.8);
        tries++;
      } while (tooClose && tries < 30);

      const scale = 0.42 + Math.random() * 0.55;
      const rot = Math.random() * Math.PI * 2;
      spawnLeaf(scene, leafTemplate, x, z, scale, rot, leafInstances);
    }

    callbacks.onLoadStatus('✦ 空 灵 荷 韵 ✦');
  }

  loadAllModels().catch((err) => {
    console.error('模型加载失败:', err);
    callbacks.onLoadStatus('✦ 模型加载失败 ✦');
  });

  const fireflyCount = 120;
  const ffGeo = new THREE.BufferGeometry();
  const ffPos = new Float32Array(fireflyCount * 3);
  const ffSizes = new Float32Array(fireflyCount);
  const ffData: FireflyData[] = [];

  for (let i = 0; i < fireflyCount; i++) {
    const r = 1.5 + Math.sqrt(Math.random()) * 11;
    const angle = Math.random() * Math.PI * 2;
    const height = 0.05 + Math.random() * 1.6;
    ffPos[i * 3] = Math.cos(angle) * r;
    ffPos[i * 3 + 1] = height;
    ffPos[i * 3 + 2] = Math.sin(angle) * r;
    ffSizes[i] = 0.05 + Math.random() * 0.08;
    ffData.push({
      radius: r,
      angle,
      height,
      phase: Math.random() * Math.PI * 2,
      speed: 0.3 + Math.random() * 0.7,
      wander: 0.6 + Math.random() * 1.2,
    });
  }
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  ffGeo.setAttribute('size', new THREE.BufferAttribute(ffSizes, 1));

  const fireflies = new THREE.Points(
    ffGeo,
    new THREE.PointsMaterial({
      color: 0xffdd88,
      size: 0.09,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  scene.add(fireflies);

  const starCount = 800;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 25 + Math.random() * 30;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = Math.abs(r * Math.cos(phi));
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(
    new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        color: 0x8888cc,
        size: 0.16,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      })
    )
  );

  const clock = new THREE.Clock();
  let animationId = 0;

  function animate() {
    const t = clock.getElapsedTime();
    rimUniforms.uTime.value = t;

    const wPos = water.geometry.attributes.position;
    for (let i = 0; i < wPos.count; i++) {
      const v = waterVerts[i];
      const dist = Math.sqrt(v.x * v.x + v.z * v.z);
      const wave1 = 0.015 * Math.sin(dist * 2.5 - t * 0.6 + v.x * 0.5);
      const wave2 = 0.01 * Math.sin(dist * 1.8 + t * 0.4 + v.z * 0.7);
      const wave3 = 0.008 * Math.sin(v.x * 3 + v.z * 2 + t * 0.3);
      wPos.setZ(i, wave1 + wave2 + wave3);
    }
    wPos.needsUpdate = true;
    water.geometry.computeVertexNormals();

    lotusInstances.forEach((lotus) => {
      const phase = lotus.userData.phase as number;
      const speed = lotus.userData.speed as number;
      const sway = Math.sin(t * speed + phase) * 0.012;
      const sway2 = Math.sin(t * speed * 0.7 + phase * 1.3) * 0.008;
      lotus.rotation.x = (lotus.userData.baseRotX as number) + sway;
      lotus.rotation.z = (lotus.userData.baseRotZ as number) + sway2;
      lotus.position.x = (lotus.userData.origX as number) + sway * 0.25;
      lotus.position.z = (lotus.userData.origZ as number) + sway2 * 0.25;
      const glow = lotus.userData.glow as THREE.PointLight | undefined;
      if (glow) {
        const base = (lotus.userData.glowBase as number) ?? 0.35;
        glow.intensity = base * 0.55 + base * 0.35 * Math.sin(t * 0.8 + phase);
      }
    });

    leafInstances.forEach((leaf) => {
      const phase = leaf.userData.phase as number;
      const speed = leaf.userData.speed as number;
      const sway = Math.sin(t * speed + phase) * 0.006;
      const sway2 = Math.sin(t * speed * 0.8 + phase * 1.2) * 0.004;
      leaf.rotation.x = (leaf.userData.baseRotX as number) + sway;
      leaf.rotation.z = (leaf.userData.baseRotZ as number) + sway2;
      leaf.rotation.y = (leaf.userData.baseRotY as number) + sway * 0.3;
      leaf.position.x = (leaf.userData.origX as number) + sway * 0.15;
      leaf.position.z = (leaf.userData.origZ as number) + sway2 * 0.15;
    });

    const ffPosAttr = fireflies.geometry.attributes.position;
    for (let i = 0; i < fireflyCount; i++) {
      const data = ffData[i];
      const angle = data.angle + t * 0.025 * data.speed;
      const radius = data.radius + data.wander * Math.sin(t * 0.18 * data.speed + data.phase);
      const height = data.height + 0.35 * Math.sin(t * 0.35 * data.speed + data.phase * 1.5);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      ffPosAttr.setXYZ(i, x, Math.max(0.05, height), z);
    }
    ffPosAttr.needsUpdate = true;
    (fireflies.material as THREE.PointsMaterial).opacity = 0.4 + 0.4 * Math.sin(t * 1.5 + 0.5);

    controls.update();
    composer.render();
    animationId = requestAnimationFrame(animate);
  }

  animate();

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let hoveredLotus: THREE.Object3D | null = null;
  let autoRotateEnabled = true;

  function hideTooltip() {
    hoveredLotus = null;
    renderer.domElement.style.cursor = 'default';
    controls.autoRotate = autoRotateEnabled;
    callbacks.onTooltip(null);
  }

  function showTooltip(lotus: THREE.Object3D, clientX: number, clientY: number) {
    callbacks.onTooltip({
      name: lotus.userData.lotusName as string,
      desc: lotus.userData.lotusDesc as string,
      type: lotus.userData.lotusType as 'white' | 'pink',
      x: clientX,
      y: clientY,
    });
    renderer.domElement.style.cursor = 'pointer';
    controls.autoRotate = false;
  }

  function onMouseMove(event: MouseEvent) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(lotusInstances, true);

    if (hits.length > 0) {
      const lotus = findLotusRoot(hits[0].object);
      if (lotus) {
        if (hoveredLotus !== lotus) hoveredLotus = lotus;
        showTooltip(lotus, event.clientX, event.clientY);
        return;
      }
    }
    if (hoveredLotus) hideTooltip();
  }

  function toggleAutoRotate() {
    autoRotateEnabled = !autoRotateEnabled;
    if (!hoveredLotus) controls.autoRotate = autoRotateEnabled;
  }

  function onResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  }

  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(container);

  renderer.domElement.addEventListener('mousemove', onMouseMove);
  renderer.domElement.addEventListener('mouseleave', hideTooltip);
  renderer.domElement.addEventListener('click', toggleAutoRotate);
  renderer.domElement.addEventListener('touchstart', toggleAutoRotate);

  console.log('✦ 空灵荷韵 · 白荷 / 粉荷 / 荷叶 GLB ✦');
  console.log('点击画面切换自动旋转');

  return () => {
    cancelAnimationFrame(animationId);
    resizeObserver.disconnect();
    renderer.domElement.removeEventListener('mousemove', onMouseMove);
    renderer.domElement.removeEventListener('mouseleave', hideTooltip);
    renderer.domElement.removeEventListener('click', toggleAutoRotate);
    renderer.domElement.removeEventListener('touchstart', toggleAutoRotate);
    controls.dispose();
    renderer.dispose();
    waterGeometry.dispose();
    waterMaterial.dispose();
    ffGeo.dispose();
    (fireflies.material as THREE.Material).dispose();
    starGeo.dispose();
    container.removeChild(renderer.domElement);
  };
}
