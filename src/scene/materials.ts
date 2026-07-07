import * as THREE from 'three';
import type { MaterialKind } from './constants';

export const rimUniforms = { uTime: { value: 0 } };

export function applyShimmerRim(mat: THREE.Material, kind: MaterialKind = 'whiteLotus') {
  const isLeaf = kind === 'leaf';
  const isPink = kind === 'pinkLotus';
  const intensity = isLeaf ? 0.42 : isPink ? 0.38 : 0.36;
  const power = isLeaf ? 2.0 : isPink ? 2.5 : 2.6;
  const rimHex = isLeaf ? 0x55eeff : isPink ? 0xffbb88 : 0x55eeff;

  const meshMat = mat as THREE.MeshStandardMaterial;
  meshMat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: new THREE.Color(rimHex) };
    shader.uniforms.uRimIntensity = { value: intensity };
    shader.uniforms.uRimPower = { value: power };
    shader.uniforms.uTime = rimUniforms.uTime;

    shader.fragmentShader = `
      uniform vec3 uRimColor;
      uniform float uRimIntensity;
      uniform float uRimPower;
      uniform float uTime;
    ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float rimDot = 1.0 - saturate( dot( normalize( vNormal ), normalize( vViewPosition ) ) );
      float rim = pow( rimDot, uRimPower );
      float shimmer = 0.86 + 0.14 * sin( uTime * 1.6 + vViewPosition.y * 7.0 + vViewPosition.x * 5.0 );
      outgoingLight += uRimColor * rim * uRimIntensity * shimmer;
      #include <opaque_fragment>
      `
    );
  };
  meshMat.needsUpdate = true;
}

export function tuneMaterial(mat: THREE.Material, kind: MaterialKind = 'whiteLotus') {
  if (!mat) return;
  const meshMat = mat as THREE.MeshStandardMaterial;
  const isLeaf = kind === 'leaf';
  const isPink = kind === 'pinkLotus';

  if (isLeaf) {
    meshMat.metalness = 0.04;
    meshMat.roughness = 0.55;
    meshMat.envMapIntensity = 0.4;
  } else if (isPink) {
    meshMat.metalness = 0.06;
    meshMat.roughness = 0.42;
    meshMat.envMapIntensity = 0.48;
  } else {
    meshMat.metalness = 0.08;
    meshMat.roughness = 0.38;
    meshMat.envMapIntensity = 0.5;
  }

  if (meshMat.map) meshMat.map.colorSpace = THREE.SRGBColorSpace;
  if (meshMat.normalMap) meshMat.normalScale.set(1.2, 1.2);

  if (meshMat.color && isPink) {
    meshMat.color.lerp(new THREE.Color(0xffeedd), 0.18);
  }

  if (meshMat.emissive) {
    if (isLeaf) {
      meshMat.emissive.setHex(0x081820);
      meshMat.emissiveIntensity = 0.03;
    } else if (isPink) {
      meshMat.emissive.setHex(0x3a1810);
      meshMat.emissiveIntensity = 0.07;
    } else {
      meshMat.emissive.setHex(0x1a1018);
      meshMat.emissiveIntensity = 0.05;
    }
  }
  applyShimmerRim(meshMat, kind);
}
