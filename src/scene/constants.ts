export const MODELS = {
  whiteLotus: '/Meshy_AI_White_Lotus_Bloom_0705135439_texture.glb',
  pinkLotus: '/Meshy_AI_Pink_Lotus_Bloom_0705141638_texture.glb',
  leaf: '/Meshy_AI_Blue_Green_Lotus_Leaf_0705142250_texture.glb',
} as const;

export type MaterialKind = 'whiteLotus' | 'pinkLotus' | 'leaf';

export interface LotusPlacement {
  x: number;
  z: number;
  scale: number;
  rot: number;
  type: 'white' | 'pink';
  name: string;
  desc: string;
}

export const LOTUS_PLACEMENTS: LotusPlacement[] = [
  {
    x: 0,
    z: 0,
    scale: 1.0,
    rot: 0,
    type: 'white',
    name: '白荷 · 凌波仙子',
    desc: '池心绽放，素瓣如雪，边缘映着薄荷绿光，是这片莲境的主花。',
  },
  {
    x: 4.0,
    z: 3.0,
    scale: 0.52,
    rot: 1.1,
    type: 'pink',
    name: '粉荷 · 胭脂初放',
    desc: '初绽的粉荷，色如晨霞，在东南隅低语着夏日的温柔。',
  },
  {
    x: -4.2,
    z: 2.6,
    scale: 0.75,
    rot: 2.4,
    type: 'white',
    name: '白荷 · 清涟照影',
    desc: '西北水面上的白荷，瓣影随波，似将月光拢入花心。',
  },
  {
    x: 3.2,
    z: -3.6,
    scale: 0.48,
    rot: 0.6,
    type: 'pink',
    name: '粉荷 · 浅露轻红',
    desc: '最小的粉荷，含露而立，于西南角守着一方静水。',
  },
  {
    x: -3.8,
    z: -3.4,
    scale: 0.68,
    rot: 3.8,
    type: 'white',
    name: '白荷 · 静夜听风',
    desc: '西南的白荷，瓣缘微颤，仿佛能听见夜风穿过叶间的声响。',
  },
];

export const LEAF_COUNT = 12;
