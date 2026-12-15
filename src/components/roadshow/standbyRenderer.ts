import type { RoadshowStandbyMode } from '../../data/roadshowDecks';

export type StandbySceneId = RoadshowStandbyMode;

export type StandbySceneMeta = {
  id: StandbySceneId;
  ambientRgb: readonly [number, number, number];
  ambientOpacity: number;
};

export const STANDBY_SCENES: readonly StandbySceneMeta[] = [
  {
    id: 'tree',
    ambientRgb: [36, 178, 128],
    ambientOpacity: 0.42
  },
  {
    id: 'earth',
    ambientRgb: [0, 122, 245],
    ambientOpacity: 0.42
  },
  {
    id: 'torus',
    ambientRgb: [0, 113, 227],
    ambientOpacity: 0.34
  }
] as const;

export const getStandbySceneMeta = (id: StandbySceneId): StandbySceneMeta =>
  STANDBY_SCENES.find((item) => item.id === id) ?? STANDBY_SCENES[0];

// 精确世界各大洲与主要岛屿经纬度多边形（[lon, lat]），运行时惰性光栅化为 8,300+ 陆地点云
const WORLD_CONTINENTS: readonly (readonly (readonly [number, number])[])[] = [
  // 欧亚大陆（加密东亚、中国沿海、渤海、山东半岛、长江口、杭州湾、东南沿海）
  [
    [-9.2, 38.7], [-8.9, 42.9], [-2.0, 43.3], [-4.5, 48.4], [2.0, 51.0],
    [4.8, 52.8], [8.5, 54.0], [8.5, 57.1], [10.6, 57.7], [10.5, 55.3],
    [12.0, 54.2], [14.5, 54.0], [18.5, 54.6], [21.0, 55.8], [24.0, 57.0],
    [24.5, 59.5], [28.0, 60.2], [21.5, 60.5], [21.0, 63.5], [25.0, 65.8],
    [21.5, 64.5], [18.0, 62.5], [18.0, 59.3], [16.5, 56.5], [13.0, 55.4],
    [11.0, 59.0], [5.5, 59.0], [5.0, 62.0], [10.0, 64.5], [14.0, 67.5],
    [20.0, 70.0], [28.0, 71.0], [33.0, 69.2], [41.0, 66.8], [44.0, 68.5],
    [52.0, 68.2], [60.0, 69.5], [68.0, 71.0], [74.0, 72.8], [86.0, 73.5],
    [104.0, 77.2], [114.0, 74.0], [126.0, 73.2], [140.0, 72.5], [158.0, 70.5],
    [172.0, 69.8], [179.0, 66.5], [175.0, 64.5], [168.0, 60.5],
    [162.0, 56.5], [157.0, 51.2], [156.0, 56.5], [160.0, 61.5], [150.0, 59.5],
    [140.0, 56.5], [136.0, 54.0], [141.0, 53.0], [139.0, 48.0], [135.5, 44.0],
    [131.5, 42.8],
    [129.5, 40.5], [127.5, 39.2], [129.5, 35.1], [126.3, 34.6], [126.4, 37.5],
    [125.0, 39.5],
    [124.2, 39.8], [121.6, 38.9], [122.0, 40.7], [119.8, 40.0], [117.7, 39.0],
    [118.9, 37.6], [120.5, 37.6], [122.6, 37.4], [121.5, 36.6], [120.3, 36.0],
    [119.3, 34.8], [120.9, 32.8], [121.9, 31.3], [121.0, 30.6], [120.4, 30.2],
    [121.8, 30.0], [122.1, 29.2], [121.3, 28.0], [120.6, 27.1], [119.7, 25.8],
    [118.4, 24.4], [116.7, 23.3], [114.4, 22.3], [113.4, 22.1], [111.0, 21.4],
    [110.2, 20.3], [109.7, 21.3], [108.3, 21.5],
    [106.7, 20.7], [105.8, 18.8], [108.2, 16.0], [109.3, 12.8], [106.8, 10.2],
    [104.8, 8.6], [103.5, 10.6], [100.5, 13.5], [100.0, 10.0], [102.2, 6.2],
    [104.2, 1.4], [102.5, 2.0], [100.0, 5.5], [98.5, 8.5], [98.0, 13.5],
    [96.5, 16.5], [94.3, 16.0], [92.3, 21.0],
    [89.0, 22.0], [86.8, 20.5], [82.0, 16.5], [80.2, 13.0], [77.5, 8.1],
    [75.5, 11.5], [73.0, 18.5], [72.5, 21.5], [69.0, 22.5], [67.0, 25.0],
    [61.5, 25.2], [56.5, 27.0], [50.0, 29.8], [51.5, 25.5], [56.2, 26.0],
    [59.8, 22.5], [54.0, 17.0], [45.0, 12.8], [43.3, 12.7], [40.5, 18.5],
    [37.0, 24.5], [34.8, 29.5], [32.5, 31.2],
    [35.5, 33.5], [36.0, 36.8], [30.5, 36.5], [26.8, 38.5], [26.2, 40.5],
    [29.0, 41.2], [35.0, 42.0], [41.5, 41.5], [38.0, 44.5], [33.5, 45.0],
    [30.5, 46.2], [28.0, 43.0], [26.0, 40.6], [23.8, 38.0], [22.5, 36.5],
    [20.2, 39.5], [18.5, 42.5], [14.0, 45.5], [12.5, 45.2], [14.5, 42.5],
    [18.2, 40.2], [16.0, 38.0], [13.5, 41.0], [9.5, 44.3], [5.5, 43.3],
    [3.2, 42.3], [0.0, 38.8], [-5.4, 36.0], [-9.0, 37.0]
  ],
  // 台湾岛
  [[121.5, 25.3], [122.0, 24.9], [121.6, 23.6], [120.9, 22.0], [120.2, 22.8], [120.2, 23.9], [120.9, 24.9]],
  // 海南岛
  [[110.2, 20.1], [111.0, 19.6], [110.4, 18.5], [109.5, 18.2], [108.7, 19.0], [109.3, 19.8]],
  // 日本列岛
  [[130.8, 33.9], [133.0, 35.5], [136.8, 37.3], [140.0, 40.2], [141.5, 41.4], [142.0, 39.6], [140.8, 36.0], [139.8, 35.0], [136.5, 33.5], [134.8, 34.4], [132.0, 34.0]],
  [[140.2, 41.6], [141.5, 45.4], [145.5, 43.3], [143.2, 42.0]],
  [[130.2, 33.6], [131.8, 33.2], [131.2, 31.1], [130.0, 31.5]],
  // 斯里兰卡
  [[80.0, 9.7], [81.8, 7.6], [80.6, 6.0], [79.8, 7.5]],
  // 菲律宾
  [[120.5, 18.4], [122.5, 16.5], [124.0, 12.8], [126.2, 7.2], [122.5, 6.8], [120.2, 14.5]],
  // 印尼与新几内亚
  [[95.3, 5.5], [99.5, 3.0], [105.8, -5.8], [104.0, -5.9], [98.0, 1.5]],
  [[105.5, -6.2], [114.4, -7.8], [114.2, -8.7], [106.0, -7.2]],
  [[115.0, 6.8], [118.8, 5.2], [117.5, -3.5], [111.5, -3.2], [109.0, 1.5], [113.0, 3.5]],
  [[131.0, -1.5], [141.0, -2.5], [150.5, -10.2], [147.0, -9.5], [141.0, -8.5], [136.0, -4.8], [132.5, -3.5]],
  // 英国、爱尔兰与冰岛
  [[-5.2, 50.1], [1.4, 51.3], [1.7, 52.8], [-1.5, 55.5], [-2.0, 57.7], [-5.5, 58.6], [-5.8, 55.5], [-3.2, 53.5], [-4.8, 51.6]],
  [[-9.8, 51.6], [-6.2, 52.3], [-5.8, 55.1], [-9.5, 54.4]],
  [[-24.0, 65.5], [-14.0, 66.0], [-14.5, 64.0], [-22.5, 63.9]],
  // 非洲与马达加斯加
  [
    [-5.6, 35.8], [10.5, 37.2], [11.5, 33.2], [20.0, 32.5], [25.0, 31.6],
    [32.4, 31.2], [34.5, 28.0], [37.5, 21.0], [43.2, 12.0], [51.3, 11.8],
    [49.0, 6.0], [41.5, -1.5], [40.5, -10.5], [35.0, -18.5], [32.8, -26.0],
    [27.8, -33.0], [20.0, -34.8], [18.3, -34.0], [14.5, -22.5], [12.0, -15.5],
    [13.0, -6.0], [9.5, 0.5], [9.0, 4.2], [2.5, 6.3], [-7.5, 4.5],
    [-13.5, 9.5], [-17.4, 14.7], [-16.0, 21.0], [-13.0, 28.0], [-9.5, 32.5]
  ],
  [[49.3, -12.0], [50.3, -15.5], [47.0, -25.1], [43.8, -25.0], [44.2, -19.0], [47.5, -14.5]],
  // 澳洲与新西兰
  [
    [114.0, -21.8], [122.2, -17.5], [130.8, -12.4], [136.8, -12.2], [137.0, -15.5],
    [141.0, -17.5], [142.5, -10.8], [145.5, -16.0], [150.5, -22.5], [153.6, -28.2],
    [151.2, -33.9], [149.8, -37.5], [144.8, -38.4], [138.5, -35.5], [131.0, -31.6],
    [122.0, -34.0], [115.0, -34.3], [113.5, -26.5]
  ],
  [[173.0, -34.5], [178.5, -37.7], [175.3, -41.5], [174.0, -39.5]],
  [[173.5, -41.0], [170.5, -45.8], [167.2, -46.2], [170.0, -43.0]],
  // 格陵兰
  [[-44.0, 60.0], [-36.0, 65.5], [-22.0, 70.5], [-18.0, 77.5], [-28.0, 82.5], [-52.0, 82.0], [-68.0, 78.0], [-58.0, 73.5], [-52.5, 67.0]],
  // 北美与古巴
  [
    [-168.0, 65.6], [-162.0, 70.5], [-156.5, 71.3], [-141.0, 69.8], [-126.0, 70.2],
    [-110.0, 68.8], [-94.0, 69.5], [-82.0, 66.0], [-92.0, 62.0], [-88.0, 56.5],
    [-79.5, 52.0], [-78.0, 62.0], [-64.5, 60.5], [-55.5, 52.2], [-60.0, 46.0],
    [-66.5, 44.5], [-70.0, 41.8], [-75.5, 35.2], [-81.0, 31.0], [-80.2, 25.3],
    [-82.8, 28.0], [-89.5, 29.5], [-97.2, 26.0], [-96.0, 19.2], [-91.0, 18.8],
    [-87.0, 21.3], [-88.2, 16.0], [-83.5, 15.0], [-83.0, 10.0], [-79.5, 9.0],
    [-77.5, 8.2], [-80.5, 7.5], [-85.5, 10.5], [-92.2, 14.5], [-100.0, 16.8],
    [-105.5, 20.5], [-109.5, 26.5], [-114.5, 31.5], [-110.0, 23.0], [-112.0, 24.5],
    [-117.1, 32.6], [-122.4, 37.8], [-124.5, 42.8], [-124.7, 48.4], [-131.0, 54.5],
    [-138.0, 59.0], [-147.0, 60.8], [-154.0, 58.0], [-162.0, 55.2], [-166.0, 60.5]
  ],
  [[-84.9, 21.9], [-74.2, 20.2], [-75.5, 19.9], [-83.8, 22.6]],
  // 南美
  [
    [-77.5, 8.2], [-75.5, 10.8], [-71.5, 12.2], [-62.0, 10.5], [-52.0, 4.5],
    [-49.0, 0.0], [-41.5, -2.8], [-35.0, -5.8], [-34.8, -8.5], [-38.8, -14.0],
    [-41.0, -22.8], [-48.5, -26.5], [-53.5, -34.2], [-58.0, -38.5], [-65.0, -43.0],
    [-68.0, -52.5], [-67.5, -55.0], [-73.5, -53.5], [-75.0, -46.0], [-73.2, -37.0],
    [-71.5, -30.0], [-70.5, -18.5], [-77.2, -12.0], [-81.3, -4.8], [-79.8, 1.0]
  ]
];

const createSeededRandom = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const latLonToXYZ = (latDeg: number, lonDeg: number): [number, number, number] => {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const cosLat = Math.cos(lat);
  return [cosLat * Math.sin(lon), -Math.sin(lat), cosLat * Math.cos(lon)];
};

type TreeData = {
  tX: Float32Array;
  tY: Float32Array;
  tZ: Float32Array;
  tTone: Uint8Array;
  tToneIndices: [Uint16Array, Uint16Array, Uint16Array, Uint16Array];
  tPhase: Float32Array;
  tSize: Float32Array;
  trX: Float32Array;
  trY: Float32Array;
  trZ: Float32Array;
  spU: Float32Array;
  spOffR: Float32Array;
  spOffY: Float32Array;
  spBand: Uint8Array;
  ornaments: { x: number; y: number; z: number; r: number; kind: number }[];
  starPts: [number, number, number][];
  snX: Float32Array;
  snY: Float32Array;
  snZ: Float32Array;
  snSpd: Float32Array;
  snPhase: Float32Array;
  snSize: Float32Array;
  grX: Float32Array;
  grZ: Float32Array;
  grPhase: Float32Array;
};

type EarthData = {
  count: number;
  eX: Float32Array;
  eY: Float32Array;
  eZ: Float32Array;
  eEastAsia: Uint8Array;
  gridPts: [number, number, number][];
  hangzhou: [number, number, number];
  arcs: { speed: number; offset: number; pts: [number, number, number][] }[];
  stars: { x: number; y: number; r: number; p: number }[];
};

type TorusData = {
  pU: Float32Array;
  pV: Float32Array;
  pSpd: Float32Array;
  pRad: Float32Array;
  pLen: Float32Array;
};

const TREE_COUNT = 8600;
const TRUNK_COUNT = 340;
const SPIRAL_COUNT = 1500;
const SNOW_COUNT = 300;
const GROUND_COUNT = 640;
const TORUS_COUNT = 7200;

const TREE_PALETTE = [
  'rgba(8, 128, 102, 0.58)',
  'rgba(18, 196, 142, 0.78)',
  'rgba(82, 238, 188, 0.88)',
  'rgba(238, 255, 246, 0.96)'
] as const;

const SPIRAL_BUCKETS = 8;
const SPIRAL_PALETTE_0 = Array.from({ length: SPIRAL_BUCKETS }, (_, idx) => {
  const a = 0.18 + (idx / (SPIRAL_BUCKETS - 1)) * 0.76;
  return `rgba(255, 236, 152, ${a.toFixed(2)})`;
});
const SPIRAL_PALETTE_1 = Array.from({ length: SPIRAL_BUCKETS }, (_, idx) => {
  const a = 0.12 + (idx / (SPIRAL_BUCKETS - 1)) * 0.5;
  return `rgba(255, 192, 82, ${a.toFixed(2)})`;
});
const SNOW_BUCKETS = 6;
const SNOW_PALETTE = Array.from({ length: SNOW_BUCKETS }, (_, idx) => {
  const a = 0.1 + (idx / (SNOW_BUCKETS - 1)) * 0.52;
  return `rgba(232, 246, 255, ${a.toFixed(2)})`;
});
const STAR_BUCKETS = 6;
const STAR_PALETTE = Array.from({ length: STAR_BUCKETS }, (_, idx) => {
  const a = 0.12 + (idx / (STAR_BUCKETS - 1)) * 0.36;
  return `rgba(195, 224, 255, ${a.toFixed(2)})`;
});

const TORUS_PALETTE = [
  'rgba(0, 74, 186, 0.62)',
  'rgba(0, 122, 255, 0.78)',
  'rgba(116, 206, 255, 0.86)',
  'rgba(248, 252, 255, 0.96)'
] as const;

let cachedTreeData: TreeData | null = null;
let cachedEarthData: EarthData | null = null;

function getTreeData(): TreeData {
  if (cachedTreeData) return cachedTreeData;
  const rand = createSeededRandom(20261225);

  const tX = new Float32Array(TREE_COUNT);
  const tY = new Float32Array(TREE_COUNT);
  const tZ = new Float32Array(TREE_COUNT);
  const tTone = new Uint8Array(TREE_COUNT);
  const tPhase = new Float32Array(TREE_COUNT);
  const tSize = new Float32Array(TREE_COUNT);

  const tiers = 10;
  for (let i = 0; i < TREE_COUNT; i += 1) {
    const u = Math.pow(rand(), 0.72);
    const tierPos = u * tiers;
    const tierIdx = Math.floor(tierPos);
    const tierFrac = tierPos - tierIdx;

    const baseRadius = 0.02 + Math.pow(u, 0.92) * 0.64;
    const skirtFlare = 0.72 + 0.36 * Math.pow(tierFrac, 0.74);
    const branchCount = 6 + Math.floor(u * 9);
    const angle = rand() * Math.PI * 2;
    const lobe = 0.85 + 0.21 * Math.sin(angle * branchCount + tierIdx * 1.9);

    const shell = rand() < 0.78 ? 0.72 + Math.pow(rand(), 0.55) * 0.33 : 0.16 + rand() * 0.64;
    const r = baseRadius * skirtFlare * lobe * shell;
    const droop = r * 0.12 * (0.4 + 0.6 * tierFrac);
    const y = 1.0 - u * 2.0 - droop + (rand() - 0.5) * 0.04;

    tX[i] = Math.cos(angle) * r;
    tY[i] = y;
    tZ[i] = Math.sin(angle) * r;
    tTone[i] = shell > 0.92 ? 3 : shell > 0.8 ? 2 : rand() < 0.5 ? 1 : 0;
    tPhase[i] = rand() * Math.PI * 2;
    tSize[i] = 0.85 + rand() * 1.65;
  }

  const trX = new Float32Array(TRUNK_COUNT);
  const trY = new Float32Array(TRUNK_COUNT);
  const trZ = new Float32Array(TRUNK_COUNT);
  for (let i = 0; i < TRUNK_COUNT; i += 1) {
    const a = rand() * Math.PI * 2;
    const rad = (0.048 + rand() * 0.028) * (0.85 + rand() * 0.3);
    trX[i] = Math.cos(a) * rad;
    trY[i] = -1.02 - rand() * 0.18;
    trZ[i] = Math.sin(a) * rad;
  }

  const spU = new Float32Array(SPIRAL_COUNT);
  const spOffR = new Float32Array(SPIRAL_COUNT);
  const spOffY = new Float32Array(SPIRAL_COUNT);
  const spBand = new Uint8Array(SPIRAL_COUNT);
  for (let i = 0; i < SPIRAL_COUNT; i += 1) {
    spU[i] = i / SPIRAL_COUNT;
    spOffR[i] = (rand() - 0.5) * 0.036;
    spOffY[i] = (rand() - 0.5) * 0.032;
    spBand[i] = i % 2;
  }

  const ornaments: TreeData['ornaments'] = [];
  for (let i = 0; i < 30; i += 1) {
    const u = 0.14 + (i / 30) * 0.8 + (rand() - 0.5) * 0.025;
    const angle = i * 2.39996 + rand() * 0.22;
    const r = (0.045 + Math.pow(u, 0.92) * 0.65) * (0.94 + rand() * 0.1);
    const y = 1.0 - u * 2.0 - r * 0.1;
    ornaments.push({
      x: Math.cos(angle) * r,
      y,
      z: Math.sin(angle) * r,
      r: 4.5 + rand() * 3.4,
      kind: i % 3
    });
  }

  const starPts: [number, number, number][] = [];
  const starVerts: [number, number][] = [];
  for (let k = 0; k < 10; k += 1) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rad = k % 2 === 0 ? 0.16 : 0.066;
    starVerts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  for (let k = 0; k < 10; k += 1) {
    const [x1, y1] = starVerts[k];
    const [x2, y2] = starVerts[(k + 1) % 10];
    for (let s = 0; s < 18; s += 1) {
      const f = s / 18;
      starPts.push([
        x1 + (x2 - x1) * f + (rand() - 0.5) * 0.008,
        y1 + (y2 - y1) * f + (rand() - 0.5) * 0.008,
        (rand() - 0.5) * 0.034
      ]);
    }
    if (k % 2 === 0) {
      for (let s = 1; s < 10; s += 1) {
        const f = s / 10;
        starPts.push([x1 * f, y1 * f, (1 - f) * 0.04 * (s % 2 === 0 ? 1 : -1)]);
      }
    }
  }

  const snX = new Float32Array(SNOW_COUNT);
  const snY = new Float32Array(SNOW_COUNT);
  const snZ = new Float32Array(SNOW_COUNT);
  const snSpd = new Float32Array(SNOW_COUNT);
  const snPhase = new Float32Array(SNOW_COUNT);
  const snSize = new Float32Array(SNOW_COUNT);
  for (let i = 0; i < SNOW_COUNT; i += 1) {
    snX[i] = rand();
    snY[i] = rand();
    snZ[i] = 0.25 + rand() * 0.95;
    snSpd[i] = 0.0004 + rand() * 0.0012;
    snPhase[i] = rand() * Math.PI * 2;
    snSize[i] = 0.9 + rand() * 2.6;
  }

  const grX = new Float32Array(GROUND_COUNT);
  const grZ = new Float32Array(GROUND_COUNT);
  const grPhase = new Float32Array(GROUND_COUNT);
  for (let i = 0; i < GROUND_COUNT; i += 1) {
    const a = rand() * Math.PI * 2;
    const rad = 0.18 + Math.pow(rand(), 0.58) * 1.48;
    grX[i] = Math.cos(a) * rad;
    grZ[i] = Math.sin(a) * rad * 0.58;
    grPhase[i] = rand() * Math.PI * 2;
  }

  const toneCounts = [0, 0, 0, 0];
  for (let i = 0; i < TREE_COUNT; i += 1) {
    toneCounts[tTone[i]] += 1;
  }
  const tToneIndices: [Uint16Array, Uint16Array, Uint16Array, Uint16Array] = [
    new Uint16Array(toneCounts[0]),
    new Uint16Array(toneCounts[1]),
    new Uint16Array(toneCounts[2]),
    new Uint16Array(toneCounts[3])
  ];
  const toneOffsets = [0, 0, 0, 0];
  for (let i = 0; i < TREE_COUNT; i += 1) {
    const tone = tTone[i];
    tToneIndices[tone][toneOffsets[tone]] = i;
    toneOffsets[tone] += 1;
  }

  cachedTreeData = {
    tX,
    tY,
    tZ,
    tTone,
    tToneIndices,
    tPhase,
    tSize,
    trX,
    trY,
    trZ,
    spU,
    spOffR,
    spOffY,
    spBand,
    ornaments,
    starPts,
    snX,
    snY,
    snZ,
    snSpd,
    snPhase,
    snSize,
    grX,
    grZ,
    grPhase
  };
  return cachedTreeData;
}

function getEarthData(): EarthData {
  if (cachedEarthData) return cachedEarthData;
  const rand = createSeededRandom(20260520);

  // 为每个大洲多边形预计算包围盒，加速点内判断至 <4ms
  const polysWithBox = WORLD_CONTINENTS.map((poly) => {
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (const [lon, lat] of poly) {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
    return { poly, minLon, maxLon, minLat, maxLat };
  });

  const isLand = (lon: number, lat: number) => {
    for (const { poly, minLon, maxLon, minLat, maxLat } of polysWithBox) {
      if (lon < minLon || lon > maxLon || lat < minLat || lat > maxLat) continue;
      let inside = false;
      const n = poly.length;
      for (let i = 0, j = n - 1; i < n; j = i, i += 1) {
        const xi = poly[i][0];
        const yi = poly[i][1];
        const xj = poly[j][0];
        const yj = poly[j][1];
        if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi) {
          inside = !inside;
        }
      }
      if (inside) return true;
    }
    return false;
  };

  const landCoords: number[] = [];
  const totalSamples = 26000;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < totalSamples; i += 1) {
    const y = 1 - (i / (totalSamples - 1)) * 2;
    const lat = (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI;
    if (lat < -58 || lat > 83) continue;
    const theta = (goldenAngle * i) % (Math.PI * 2);
    const lon = (theta * 180) / Math.PI - 180;
    if (isLand(lon, lat)) {
      landCoords.push(lon, lat);
    }
  }

  for (const poly of WORLD_CONTINENTS) {
    const n = poly.length;
    for (let idx = 0; idx < n; idx += 1) {
      const [lon1, lat1] = poly[idx];
      const [lon2, lat2] = poly[(idx + 1) % n];
      const dist = Math.hypot((lon2 - lon1) * Math.cos((((lat1 + lat2) * 0.5) * Math.PI) / 180), lat2 - lat1);
      const steps = Math.max(1, Math.floor(dist / 1.18));
      for (let s = 0; s < steps; s += 1) {
        const t = s / steps;
        landCoords.push(lon1 + (lon2 - lon1) * t, lat1 + (lat2 - lat1) * t);
      }
    }
  }

  const count = landCoords.length / 2;
  const eX = new Float32Array(count);
  const eY = new Float32Array(count);
  const eZ = new Float32Array(count);
  const eEastAsia = new Uint8Array(count);

  for (let i = 0; i < count; i += 1) {
    const lon = landCoords[i * 2];
    const lat = landCoords[i * 2 + 1];
    const [x, y, z] = latLonToXYZ(lat, lon);
    eX[i] = x;
    eY[i] = y;
    eZ[i] = z;
    eEastAsia[i] = lon >= 98 && lon <= 126 && lat >= 18 && lat <= 44 ? 1 : 0;
  }

  const gridPts: [number, number, number][] = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lon = -180; lon < 180; lon += 5) gridPts.push(latLonToXYZ(lat, lon));
  }
  for (let lon = -180; lon < 180; lon += 30) {
    for (let lat = -75; lat <= 75; lat += 5) gridPts.push(latLonToXYZ(lat, lon));
  }

  const hangzhou = latLonToXYZ(30.27, 120.15);
  const hubs = [
    { lat: 37.77, lon: -122.42, height: 0.26, speed: 0.24, offset: 0.0 },
    { lat: 51.51, lon: -0.13, height: 0.24, speed: 0.21, offset: 0.35 },
    { lat: 1.35, lon: 103.82, height: 0.16, speed: 0.28, offset: 0.68 },
    { lat: 35.68, lon: 139.69, height: 0.14, speed: 0.31, offset: 0.18 }
  ];

  const arcs = hubs.map((hub) => {
    const a = latLonToXYZ(hub.lat, hub.lon);
    const pts: [number, number, number][] = [];
    const steps = 48;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] * (1 - t) + hangzhou[0] * t;
      const y = a[1] * (1 - t) + hangzhou[1] * t;
      const z = a[2] * (1 - t) + hangzhou[2] * t;
      const len = Math.hypot(x, y, z) || 1;
      const lift = 1 + Math.sin(t * Math.PI) * hub.height;
      pts.push([(x / len) * lift, (y / len) * lift, (z / len) * lift]);
    }
    return { speed: hub.speed, offset: hub.offset, pts };
  });

  const stars = Array.from({ length: 200 }, () => ({
    x: rand(),
    y: rand(),
    r: 0.5 + rand() * 1.4,
    p: rand() * Math.PI * 2
  }));

  cachedEarthData = { count, eX, eY, eZ, eEastAsia, gridPts, hangzhou, arcs, stars };
  return cachedEarthData;
}

function createTorusData(): TorusData {
  const rand = createSeededRandom(20260711);
  const pU = new Float32Array(TORUS_COUNT);
  const pV = new Float32Array(TORUS_COUNT);
  const pSpd = new Float32Array(TORUS_COUNT);
  const pRad = new Float32Array(TORUS_COUNT);
  const pLen = new Float32Array(TORUS_COUNT);
  for (let i = 0; i < TORUS_COUNT; i += 1) {
    pU[i] = rand() * Math.PI * 2;
    pV[i] = rand() * Math.PI * 2;
    pSpd[i] = 0.0018 + rand() * 0.0028;
    pRad[i] = 1.0 + (rand() + rand() - 1.0) * 0.34;
    pLen[i] = 3.2 + rand() * 6.5;
  }
  return { pU, pV, pSpd, pRad, pLen };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export type StandbyFrameInput = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  time: number;
  sceneElapsed: number;
  stride: number;
  userYawOffset: number;
  smoothPointerX: number;
  smoothPointerY: number;
};

export type StandbyRendererInstance = {
  draw: (scene: StandbySceneId, input: StandbyFrameInput) => void;
};

type SpriteCache = {
  ornamentHalos: HTMLCanvasElement[];
  ornamentBalls: HTMLCanvasElement[];
  bokehSprite: HTMLCanvasElement;
};

function createOffscreenSprite(size: number, paint: (ctx: CanvasRenderingContext2D, c: number) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const c2d = canvas.getContext('2d');
  if (c2d) paint(c2d, size * 0.5);
  return canvas;
}

function createTreeSprites(): SpriteCache {
  const haloSpecs = [
    'rgba(255, 80, 115, 0.34)',
    'rgba(255, 216, 110, 0.36)',
    'rgba(104, 212, 255, 0.34)'
  ];
  const ballSpecs: [string, string][] = [
    ['#ff4d6d', '#9e112c'],
    ['#ffe588', '#c68314'],
    ['#68d4ff', '#1066b8']
  ];

  const ornamentHalos = haloSpecs.map((color) =>
    createOffscreenSprite(64, (g, c) => {
      const grad = g.createRadialGradient(c, c, c * 0.14, c, c, c);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, c * 2, c * 2);
    })
  );

  const ornamentBalls = ballSpecs.map(([hi, lo]) =>
    createOffscreenSprite(48, (g, c) => {
      const r = c - 1;
      const grad = g.createRadialGradient(c - r * 0.32, c - r * 0.32, r * 0.1, c, c, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.28, hi);
      grad.addColorStop(1, lo);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(c, c, r, 0, Math.PI * 2);
      g.fill();
    })
  );

  const bokehSprite = createOffscreenSprite(48, (g, c) => {
    const grad = g.createRadialGradient(c, c, 0.5, c, c, c);
    grad.addColorStop(0, 'rgba(255, 224, 140, 0.42)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, c * 2, c * 2);
  });

  return { ornamentHalos, ornamentBalls, bokehSprite };
}

export function createStandbyRenderer(): StandbyRendererInstance {
  let torusData: TorusData | null = null;
  let treeSprites: SpriteCache | null = null;

  // 缓存与尺寸相关的静态渐变，避免每帧重复创建
  let cachedTreeGradKey = '';
  let cachedTreeBg: CanvasGradient | null = null;
  let cachedTreeGlow: CanvasGradient | null = null;
  let cachedEarthGradKey = '';
  let cachedEarthBg: CanvasGradient | null = null;
  let cachedEarthAtmo: CanvasGradient | null = null;

  // 复用的单帧地球陆地分桶缓冲区（避免每帧 3 次重复投影与 25,000 次数组分配）
  let earthCap = 0;
  let earthBackX = new Float32Array(0);
  let earthBackY = new Float32Array(0);
  let earthBackS = new Float32Array(0);
  let earthFrontX = new Float32Array(0);
  let earthFrontY = new Float32Array(0);
  let earthFrontS = new Float32Array(0);
  let earthAsiaX = new Float32Array(0);
  let earthAsiaY = new Float32Array(0);
  let earthAsiaS = new Float32Array(0);

  // 复用的螺旋丝带分桶缓冲区，按透明桶合批绘制（零 rgba 字符串分配）
  const spBucketX: Float32Array[] = Array.from({ length: SPIRAL_BUCKETS * 2 }, () => new Float32Array(SPIRAL_COUNT));
  const spBucketY: Float32Array[] = Array.from({ length: SPIRAL_BUCKETS * 2 }, () => new Float32Array(SPIRAL_COUNT));
  const spBucketS: Float32Array[] = Array.from({ length: SPIRAL_BUCKETS * 2 }, () => new Float32Array(SPIRAL_COUNT));
  const spBucketCount = new Int32Array(SPIRAL_BUCKETS * 2);

  // 单点投影复用对象（零每粒子数组分配）
  const pt = { x: 0, y: 0, z: 0, p: 1 };

  const drawEmeraldTree = ({ ctx, w, h, time, stride: lodStep, userYawOffset, smoothPointerX, smoothPointerY }: StandbyFrameInput) => {
    const data = getTreeData();
    if (!treeSprites && typeof document !== 'undefined') {
      treeSprites = createTreeSprites();
    }

    const cx = w * 0.5;
    const cy = h * 0.535;
    const gradKey = `${w}x${h}`;
    if (cachedTreeGradKey !== gradKey || !cachedTreeBg || !cachedTreeGlow) {
      cachedTreeGradKey = gradKey;
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, h * 0.04, w * 0.5, h * 0.5, w * 0.76);
      bg.addColorStop(0, '#041b20');
      bg.addColorStop(0.54, '#020b12');
      bg.addColorStop(1, '#010307');
      cachedTreeBg = bg;

      const glow = ctx.createRadialGradient(cx, cy + h * 0.05, h * 0.03, cx, cy + h * 0.04, h * 0.68);
      glow.addColorStop(0, 'rgba(20, 210, 140, 0.23)');
      glow.addColorStop(0.45, 'rgba(248, 196, 76, 0.10)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      cachedTreeGlow = glow;
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = cachedTreeBg;
    ctx.fillRect(0, 0, w, h);

    const fov = 640;
    const camZ = 320;
    const treeScaleH = h * 0.545;
    const treeScaleR = h * 0.72;

    const yaw = time * 0.26 + userYawOffset + smoothPointerX * 0.24;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const pitch = 0.075 + smoothPointerY * 0.05;
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const project = (x3: number, y3: number, z3: number) => {
      const rx = x3 * cosY - z3 * sinY;
      const rz0 = x3 * sinY + z3 * cosY;
      const ry = y3 * cosP - rz0 * sinP;
      const rz = y3 * sinP + rz0 * cosP;
      const p = fov / (fov + rz + camZ);
      pt.x = cx + rx * p;
      pt.y = cy - ry * p;
      pt.z = rz;
      pt.p = p;
    };

    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = cachedTreeGlow;
    ctx.fillRect(0, 0, w, h);

    const lodSizeBoost = 1 + (lodStep - 1) * 0.18;

    ctx.fillStyle = 'rgba(116, 232, 190, 0.26)';
    const groundY = -1.13 * treeScaleH;
    const groundScaleX = treeScaleR * 1.4;
    const groundScaleZ = treeScaleR * 1.15;
    for (let i = 0; i < GROUND_COUNT; i += lodStep) {
      project(data.grX[i] * groundScaleX, groundY, data.grZ[i] * groundScaleZ);
      const tw = 0.5 + 0.5 * Math.sin(time * 2.2 + data.grPhase[i]);
      const sz = (0.85 + tw * 1.1) * pt.p * lodSizeBoost;
      ctx.fillRect(pt.x, pt.y, sz, sz);
    }

    ctx.fillStyle = 'rgba(182, 118, 56, 0.56)';
    for (let i = 0; i < TRUNK_COUNT; i += lodStep) {
      project(data.trX[i] * treeScaleR, data.trY[i] * treeScaleH, data.trZ[i] * treeScaleR);
      const sz = 1.5 * pt.p * lodSizeBoost;
      ctx.fillRect(pt.x, pt.y, sz, sz);
    }

    // 按预分组的 tone 索引单遍遍历（总计 8,600 次而非 34,400 次；移动端自动减半）
    const cullBackZ = treeScaleR * 0.55;
    for (let tone = 0; tone < 4; tone += 1) {
      ctx.fillStyle = TREE_PALETTE[tone];
      const indices = data.tToneIndices[tone];
      const len = indices.length;
      for (let j = 0; j < len; j += lodStep) {
        const i = indices[j];
        const phase = data.tPhase[i];
        const sway = Math.sin(time * 1.4 + phase) * 0.007;
        project((data.tX[i] + sway) * treeScaleR, data.tY[i] * treeScaleH, data.tZ[i] * treeScaleR);
        if (tone === 0 && pt.z > cullBackZ) continue;
        const tw = 0.68 + 0.42 * Math.sin(time * 3.1 + phase);
        const sz = data.tSize[i] * pt.p * tw * lodSizeBoost;
        ctx.fillRect(pt.x, pt.y, sz, sz);
      }
    }

    // 用三层叠加半透明描边替代高开销 shadowBlur，保留完全一致的金色光晕质感
    const turns = 5.5;
    const flowPhase = time * 1.45;
    ctx.beginPath();
    let started = false;
    const segs = 220;
    for (let s = 0; s <= segs; s += 1) {
      const u = s / segs;
      const ang = u * Math.PI * 2 * turns - flowPhase * 0.35;
      const rad = (0.048 + Math.pow(u, 0.92) * 0.685) * treeScaleR;
      const y = (1.0 - u * 2.02) * treeScaleH;
      project(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
      if (pt.z < 38) {
        if (!started) {
          ctx.moveTo(pt.x, pt.y);
          started = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      } else {
        started = false;
      }
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 198, 68, 0.14)';
    ctx.lineWidth = 10.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 208, 88, 0.42)';
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 244, 198, 0.88)';
    ctx.lineWidth = 1.9;
    ctx.stroke();

    // 两条螺旋交替存放。按对抽样，偶数步长也保留两条光带。
    spBucketCount.fill(0);
    for (let k = 0; k < SPIRAL_COUNT / lodStep; k += 1) {
      const i = (k >> 1) * 2 * lodStep + (k & 1);
      const u = data.spU[i];
      const band = data.spBand[i];
      const ang = u * Math.PI * 2 * turns - flowPhase * 0.35 + band * Math.PI;
      const rad = (0.048 + Math.pow(u, 0.92) * 0.685 + data.spOffR[i]) * treeScaleR;
      const y = (1.0 - u * 2.02 + data.spOffY[i]) * treeScaleH;
      project(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
      const pulse = 0.55 + 0.45 * Math.sin(u * 28 - time * 4.5 + i);
      const norm = Math.max(0, Math.min(1, ((pt.z < 0 ? 0.94 : 0.36) * pulse - 0.18) / 0.76));
      const bIdx = Math.min(SPIRAL_BUCKETS - 1, (norm * SPIRAL_BUCKETS) | 0) + (band === 0 ? 0 : SPIRAL_BUCKETS);
      const pos = spBucketCount[bIdx];
      spBucketX[bIdx][pos] = pt.x;
      spBucketY[bIdx][pos] = pt.y;
      spBucketS[bIdx][pos] = 2.4 * pt.p * lodSizeBoost;
      spBucketCount[bIdx] = pos + 1;
    }
    for (let b = 0; b < SPIRAL_BUCKETS * 2; b += 1) {
      const count = spBucketCount[b];
      if (!count) continue;
      ctx.fillStyle = b < SPIRAL_BUCKETS ? SPIRAL_PALETTE_0[b] : SPIRAL_PALETTE_1[b - SPIRAL_BUCKETS];
      const bx = spBucketX[b];
      const by = spBucketY[b];
      const bs = spBucketS[b];
      for (let j = 0; j < count; j += 1) {
        const s = bs[j];
        ctx.fillRect(bx[j], by[j], s, s);
      }
    }

    // 30 颗装饰球使用预渲染离屏贴图（消除 60 次 createRadialGradient + 30 次 save/restore）
    if (treeSprites) {
      for (const o of data.ornaments) {
        project(o.x * treeScaleR, o.y * treeScaleH, o.z * treeScaleR);
        const depthFade = pt.z < 0 ? 1.0 : 0.34;
        const rad = o.r * pt.p * 1.18;
        const haloR = rad * 2.1;
        ctx.globalAlpha = depthFade;
        ctx.drawImage(treeSprites.ornamentHalos[o.kind], pt.x - haloR, pt.y - haloR, haloR * 2, haloR * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
      for (const o of data.ornaments) {
        project(o.x * treeScaleR, o.y * treeScaleH, o.z * treeScaleR);
        const depthFade = pt.z < 0 ? 1.0 : 0.34;
        const rad = o.r * pt.p * 1.18;
        ctx.globalAlpha = depthFade;
        ctx.drawImage(treeSprites.ornamentBalls[o.kind], pt.x - rad, pt.y - rad, rad * 2, rad * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'lighter';
    }

    project(0, 1.11 * treeScaleH, 0);
    const topX = pt.x;
    const topY = pt.y;
    const topP = pt.p;
    const starGlow = ctx.createRadialGradient(topX, topY, 1, topX, topY, h * 0.19);
    starGlow.addColorStop(0, 'rgba(255, 254, 240, 1)');
    starGlow.addColorStop(0.24, 'rgba(255, 218, 118, 0.58)');
    starGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = starGlow;
    ctx.beginPath();
    ctx.arc(topX, topY, h * 0.19, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 248, 220, 0.98)';
    const starSz = 1.65 * topP;
    for (const [sx0, sy0, sz0] of data.starPts) {
      project(sx0 * treeScaleR * 0.72, (1.11 + sy0 * 0.66) * treeScaleH, sz0 * treeScaleR * 0.72);
      ctx.fillRect(pt.x, pt.y, starSz, starSz);
    }

    // 雪花 & 金色散景：散景用预渲染贴图，雪花按 6 档透明度合批绘制
    for (let i = 0; i < SNOW_COUNT; i += 8 * lodStep) {
      const yNorm = (data.snY[i] + time * data.snSpd[i] * 24) % 1;
      const xNorm = (data.snX[i] + Math.sin(time * 0.65 + data.snPhase[i]) * 0.015 + 1) % 1;
      const sx = xNorm * w;
      const sy = yNorm * h;
      const tw = 0.4 + 0.6 * Math.sin(time * 2.4 + data.snPhase[i]);
      if (treeSprites) {
        const br = data.snSize[i] * 4.4;
        ctx.globalAlpha = Math.max(0.05, Math.min(1, tw * 0.92));
        ctx.drawImage(treeSprites.bokehSprite, sx - br, sy - br, br * 2, br * 2);
      }
    }
    ctx.globalAlpha = 1;
    for (let bucket = 0; bucket < SNOW_BUCKETS; bucket += 1) {
      ctx.fillStyle = SNOW_PALETTE[bucket];
      for (let i = 0; i < SNOW_COUNT; i += lodStep) {
        if (i % 8 === 0) continue;
        const tw = 0.4 + 0.6 * Math.sin(time * 2.4 + data.snPhase[i]);
        const alpha = 0.54 * tw * data.snZ[i];
        const b = Math.min(SNOW_BUCKETS - 1, Math.max(0, Math.floor(((alpha - 0.08) / 0.54) * SNOW_BUCKETS)));
        if (b !== bucket) continue;
        const yNorm = (data.snY[i] + time * data.snSpd[i] * 24) % 1;
        const xNorm = (data.snX[i] + Math.sin(time * 0.65 + data.snPhase[i]) * 0.015 + 1) % 1;
        const sz = data.snSize[i] * 1.44;
        ctx.fillRect(xNorm * w - sz * 0.5, yNorm * h - sz * 0.5, sz, sz);
      }
    }
  };

  const drawParticleEarth = ({
    ctx,
    w,
    h,
    time,
    sceneElapsed,
    stride,
    userYawOffset,
    smoothPointerY
  }: StandbyFrameInput) => {
    const data = getEarthData();
    const cx = w * 0.5;
    const cy = h * 0.505;
    const fov = 820;
    const camZ = 340;
    const R = Math.min(w * 0.33, h * 0.535);
    const screenR = R * (fov / (fov + camZ));

    const gradKey = `${w}x${h}`;
    if (cachedEarthGradKey !== gradKey || !cachedEarthBg || !cachedEarthAtmo) {
      cachedEarthGradKey = gradKey;
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.08, w * 0.5, h * 0.5, w * 0.74);
      bg.addColorStop(0, '#041022');
      bg.addColorStop(0.55, '#02060e');
      bg.addColorStop(1, '#000000');
      cachedEarthBg = bg;

      const atmo = ctx.createRadialGradient(cx, cy, screenR * 0.7, cx, cy, screenR * 1.36);
      atmo.addColorStop(0, 'rgba(0, 96, 224, 0.03)');
      atmo.addColorStop(0.58, 'rgba(20, 138, 255, 0.25)');
      atmo.addColorStop(0.78, 'rgba(104, 202, 255, 0.16)');
      atmo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      cachedEarthAtmo = atmo;
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = cachedEarthBg;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'lighter';
    for (let bucket = 0; bucket < STAR_BUCKETS; bucket += 1) {
      ctx.fillStyle = STAR_PALETTE[bucket];
      for (const s of data.stars) {
        const a = 0.16 + 0.3 * Math.sin(time * 1.4 + s.p);
        const b = Math.min(STAR_BUCKETS - 1, Math.max(0, Math.floor(((a - 0.1) / 0.38) * STAR_BUCKETS)));
        if (b === bucket) ctx.fillRect(s.x * w, s.y * h, s.r, s.r);
      }
    }

    const hangzhouCenterYaw = -(120.15 * Math.PI) / 180;
    const yaw = hangzhouCenterYaw + sceneElapsed * 0.105 + userYawOffset;
    const tiltX = -0.26 + smoothPointerY * 0.16;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);

    const projectSphere = (nx: number, ny: number, nz: number, scale = R) => {
      const x1 = nx * cosY + nz * sinY;
      const z1 = -nx * sinY + nz * cosY;
      const y2 = ny * cosX - z1 * sinX;
      const z2 = ny * sinX + z1 * cosX;
      const p = fov / (fov - z2 * scale + camZ);
      pt.x = cx + x1 * scale * p;
      pt.y = cy + y2 * scale * p;
      pt.z = z2;
      pt.p = p;
    };

    ctx.fillStyle = cachedEarthAtmo;
    ctx.beginPath();
    ctx.arc(cx, cy, screenR * 1.36, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i <= 160; i += 1) {
      const a = (i / 160) * Math.PI * 2;
      projectSphere(Math.cos(a) * 1.18, Math.sin(a) * 0.2, Math.sin(a) * 1.18);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = 'rgba(72, 178, 255, 0.16)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(56, 138, 236, 0.22)';
    for (const gp of data.gridPts) {
      projectSphere(gp[0], gp[1], gp[2]);
      if (pt.z < -0.14) continue;
      const sz = 1.05 * pt.p;
      ctx.fillRect(pt.x, pt.y, sz, sz);
    }

    // 单遍投影陆地粒子并分桶，减少 66% 三角/透视计算与 25,000 次数组分配
    if (earthCap < data.count) {
      earthCap = data.count;
      earthBackX = new Float32Array(earthCap);
      earthBackY = new Float32Array(earthCap);
      earthBackS = new Float32Array(earthCap);
      earthFrontX = new Float32Array(earthCap);
      earthFrontY = new Float32Array(earthCap);
      earthFrontS = new Float32Array(earthCap);
      earthAsiaX = new Float32Array(earthCap);
      earthAsiaY = new Float32Array(earthCap);
      earthAsiaS = new Float32Array(earthCap);
    }
    let backLen = 0;
    let frontLen = 0;
    let asiaLen = 0;
    const pointScale = 1 + (stride - 1) * 0.18;
    for (let i = 0; i < data.count; i += stride) {
      projectSphere(data.eX[i], data.eY[i], data.eZ[i]);
      if (pt.z < 0) {
        earthBackX[backLen] = pt.x;
        earthBackY[backLen] = pt.y;
        earthBackS[backLen] = 1.15 * pt.p * 0.76 * pointScale;
        backLen += 1;
      } else if (data.eEastAsia[i] === 1) {
        earthAsiaX[asiaLen] = pt.x;
        earthAsiaY[asiaLen] = pt.y;
        earthAsiaS[asiaLen] = 2.05 * pt.p * (0.76 + 0.34 * pt.z) * pointScale;
        asiaLen += 1;
      } else {
        earthFrontX[frontLen] = pt.x;
        earthFrontY[frontLen] = pt.y;
        earthFrontS[frontLen] = 1.85 * pt.p * (0.76 + 0.34 * pt.z) * pointScale;
        frontLen += 1;
      }
    }
    ctx.fillStyle = 'rgba(18, 76, 158, 0.22)';
    for (let i = 0; i < backLen; i += 1) {
      const s = earthBackS[i];
      ctx.fillRect(earthBackX[i], earthBackY[i], s, s);
    }
    ctx.fillStyle = 'rgba(62, 172, 255, 0.78)';
    for (let i = 0; i < frontLen; i += 1) {
      const s = earthFrontS[i];
      ctx.fillRect(earthFrontX[i], earthFrontY[i], s, s);
    }
    ctx.fillStyle = 'rgba(226, 246, 255, 0.96)';
    for (let i = 0; i < asiaLen; i += 1) {
      const s = earthAsiaS[i];
      ctx.fillRect(earthAsiaX[i], earthAsiaY[i], s, s);
    }

    for (const arc of data.arcs) {
      ctx.beginPath();
      let started = false;
      for (const ap of arc.pts) {
        projectSphere(ap[0], ap[1], ap[2]);
        if (pt.z > -0.12) {
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          started = false;
        }
      }
      ctx.strokeStyle = 'rgba(104, 204, 255, 0.36)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      const headT = (time * arc.speed + arc.offset) % 1;
      for (let tail = 0; tail < 7; tail += 1) {
        const t = headT - tail * 0.016;
        if (t < 0 || t > 1) continue;
        const idx = Math.min(arc.pts.length - 1, Math.floor(t * (arc.pts.length - 1)));
        const arcPt = arc.pts[idx];
        projectSphere(arcPt[0], arcPt[1], arcPt[2]);
        if (pt.z < -0.05) continue;
        const a = (1 - tail / 7) * 0.96;
        ctx.fillStyle = `rgba(224, 248, 255, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, (2.6 - tail * 0.28) * pt.p, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    projectSphere(data.hangzhou[0], data.hangzhou[1], data.hangzhou[2]);
    const hx = pt.x;
    const hy = pt.y;
    const hz = pt.z;
    const hp = pt.p;
    if (hz > -0.05) {
      const vis = Math.min(1, (hz + 0.05) / 0.28);
      projectSphere(
        data.hangzhou[0] * 1.14,
        data.hangzhou[1] * 1.14,
        data.hangzhou[2] * 1.14
      );
      const hTopX = pt.x;
      const hTopY = pt.y;

      for (let ring = 0; ring < 3; ring += 1) {
        const prog = (time * 0.68 + ring / 3) % 1;
        const rr = (5 + prog * 30) * hp;
        const alpha = (1 - prog) * 0.86 * vis;
        ctx.strokeStyle = `rgba(124, 218, 255, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(hx, hy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }

      const beam = ctx.createLinearGradient(hx, hy, hTopX, hTopY);
      beam.addColorStop(0, `rgba(255, 255, 255, ${(0.96 * vis).toFixed(2)})`);
      beam.addColorStop(1, 'rgba(41, 151, 255, 0)');
      ctx.strokeStyle = beam;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hTopX, hTopY);
      ctx.stroke();

      const coreGlow = ctx.createRadialGradient(hx, hy, 1, hx, hy, 18 * hp);
      coreGlow.addColorStop(0, `rgba(255, 255, 255, ${vis.toFixed(2)})`);
      coreGlow.addColorStop(0.38, `rgba(41, 151, 255, ${(0.9 * vis).toFixed(2)})`);
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(hx, hy, 18 * hp, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = vis;
      const compact = w < 460;
      const boxW = compact ? 116 : 148;
      const boxH = compact ? 34 : 42;
      const side = hx < cx + w * 0.14 ? 1 : -1;
      const lx1 = hx + side * (compact ? 14 : 20);
      const ly1 = hy - (compact ? 16 : 22);
      const rawLx2 = lx1 + side * (compact ? 22 : 38);
      const rawBx = side > 0 ? rawLx2 + 4 : rawLx2 - boxW - 4;
      const rawBy = ly1 - boxH * 0.5;
      const bx = Math.max(6, Math.min(w - boxW - 6, rawBx));
      const by = Math.max(6, Math.min(h - boxH - 6, rawBy));
      const leaderEndX = bx + boxW * 0.5 >= hx ? bx : bx + boxW;
      const leaderEndY = by + boxH * 0.5;

      ctx.strokeStyle = 'rgba(138, 214, 255, 0.76)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(Math.max(6, Math.min(w - 6, lx1)), leaderEndY);
      ctx.lineTo(leaderEndX, leaderEndY);
      ctx.stroke();

      ctx.fillStyle = 'rgba(6, 16, 32, 0.84)';
      ctx.strokeStyle = 'rgba(98, 196, 255, 0.5)';
      ctx.lineWidth = 1.1;
      drawRoundedRectPath(ctx, bx, by, boxW, boxH, compact ? 7 : 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2997ff';
      ctx.beginPath();
      ctx.arc(bx + (compact ? 10 : 13), by + (compact ? 13 : 15.5), compact ? 2.6 : 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = compact
        ? '600 10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
        : '600 12.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText('下一站 · 杭州', bx + (compact ? 17 : 22), by + (compact ? 16 : 19.5));

      ctx.fillStyle = 'rgba(170, 218, 255, 0.82)';
      ctx.font = compact
        ? '500 8px ui-monospace, SFMono-Regular, Menlo, monospace'
        : '500 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('30.27°N · 120.15°E', bx + (compact ? 17 : 22), by + (compact ? 27 : 33.5));
      ctx.restore();
    }
  };

  const drawClassicTorus = ({ ctx, w, h, time, stride, userYawOffset }: StandbyFrameInput) => {
    if (!torusData) torusData = createTorusData();
    const { pU, pV, pSpd, pRad, pLen } = torusData;
    const t = time * 0.53;

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const R = Math.min(w * 0.275, h * 0.41);
    const rTube = R * 0.38;
    const tilt = 0.78 + Math.sin(t * 0.35) * 0.035;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);

    const ext = R + rTube * 1.18;
    const pTop = 620 / (620 + ext * sinT + 210);
    const pBot = 620 / (620 - ext * sinT + 210);
    const yTop = -ext * cosT * pTop * 1.02;
    const yBot = ext * cosT * pBot * 1.02;
    const cy = h * 0.5 - (yTop + yBot) * 0.5;

    const halo = ctx.createRadialGradient(cx, h * 0.5, R * 0.42, cx, h * 0.5, R * 1.45);
    halo.addColorStop(0, 'rgba(0, 0, 0, 0)');
    halo.addColorStop(0.55, 'rgba(0, 113, 227, 0.18)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'lighter';
    const rotZ = t * 0.16 + userYawOffset;
    const twist = t * 0.72;

    for (let tone = 0; tone < 4; tone += 1) {
      ctx.beginPath();
      ctx.strokeStyle = TORUS_PALETTE[tone];
      ctx.lineWidth = (tone === 3 ? 1.05 : tone === 2 ? 1.15 : 1.3) * (1 + (stride - 1) * 0.18);

      for (let i = tone; i < TORUS_COUNT; i += 4 * stride) {
        const u = pU[i] + pSpd[i] * t * 60 + rotZ;
        const v = pV[i] + twist + Math.sin(u * 3.0) * 0.25;
        const rl = rTube * pRad[i];

        const cosU = Math.cos(u);
        const sinU = Math.sin(u);
        const cosV = Math.cos(v);
        const sinV = Math.sin(v);

        const x3 = (R + rl * cosV) * cosU;
        const y3 = (R + rl * cosV) * sinU;
        const z3 = rl * sinV;

        const yR = y3 * cosT - z3 * sinT;
        const zR = -y3 * sinT + z3 * cosT;
        const p = 620 / (620 + zR + 210);
        if (zR > rTube * 0.85 && tone < 2) continue;

        const sx = cx + x3 * p * 1.2;
        const sy = cy + yR * p * 1.02;
        const nx = cosV * cosU;
        const ny = cosV * sinU * cosT - sinV * sinT;
        const seg = pLen[i] * p * (0.7 + 0.5 * (1 - Math.abs(sinV)));

        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + nx * seg, sy + ny * seg);
      }
      ctx.stroke();
    }
  };

  return {
    draw(scene, input) {
      if (scene === 'tree') drawEmeraldTree(input);
      else if (scene === 'earth') drawParticleEarth(input);
      else drawClassicTorus(input);
    }
  };
}
