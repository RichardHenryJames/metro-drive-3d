/** Loads the Blender models and textures and builds the shared materials. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bake, uberMaterial } from './batch';
import { facadeTextures, leafAtlas, roadPaint, shopSignAtlas, tunnelRings } from './textures';

export interface PropPart {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
  /** Takes a per-instance colour. */
  tint: boolean;
}

export type Prop = PropPart[];

export interface Assets {
  trainCab: THREE.Group;
  trainMid: THREE.Group;
  cab: THREE.Group;
  station: THREE.Group;
  stationUg: THREE.Group;
  pier: THREE.Group;
  props: Record<string, Prop>;
  materials: Materials;
}

export type Materials = ReturnType<typeof createMaterials>;

/** A prop baked to one painted mesh, plus its textured parts (foliage, billboard face). */
function prop(root: THREE.Object3D, foliage: THREE.MeshStandardMaterial): Prop {
  let tint = false;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && (mesh.material as THREE.Material).name === 'tint') tint = true;
  });
  const { solid, rest } = bake(root, (m) => m.name === 'foliage' || m.name === 'billboard_face');
  const parts: Prop = [];
  if (solid) parts.push({ geometry: solid, material: uberMaterial(), tint });
  for (const { geometry, material } of rest) {
    if (material.name === 'foliage') softenNormals(geometry);
    parts.push({ geometry, material: material.name === 'foliage' ? foliage : material, tint: material.name === 'foliage' });
  }
  for (const part of parts) part.geometry.userData.shared = true;
  return parts;
}

/** Point leaf normals outwards from the canopy so flat cards shade like a volume. */
function softenNormals(geometry: THREE.BufferGeometry): void {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const centre = new THREE.Vector3(0, box.min.y + (box.max.y - box.min.y) * 0.7, 0);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const normal = geometry.attributes.normal as THREE.BufferAttribute;
  const n = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    n.fromBufferAttribute(position, i).sub(centre);
    n.y = n.y * 0.7 + 0.6;
    n.normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
  }
}

function foliageMaterial(): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ name: 'foliage', map: leafAtlas(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
  material.onBeforeCompile = (shader) => {
    // Keep the outward normals on back faces too.
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
  };
  return material;
}

function createMaterials(load: (name: string, srgb: boolean) => THREE.Texture) {
  const pbr = (name: string, options: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ map: load(`${name}_color`, true), normalMap: load(`${name}_normal`, false), roughness: 0.92, ...options });
  const flat = (color: THREE.ColorRepresentation, options: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...options });

  const residential = facadeTextures(false);
  const glass = facadeTextures(true);
  const facade = (maps: { map: THREE.Texture; lit: THREE.Texture }, roughness: number, metalness: number) => {
    const m = new THREE.MeshStandardMaterial({ map: maps.map, emissiveMap: maps.lit, emissive: 0xffffff, emissiveIntensity: 0, roughness, metalness });
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vRoof;\nvarying float vSeed;')
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
          vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          float faceWidth = abs(normal.x) > 0.5 ? sc.z : sc.x;
          vRoof = step(0.5, normal.y);
          vec2 facadeUv = vec2(uv.x * max(1.0, floor(faceWidth / 3.2)), uv.y * max(1.0, floor(sc.y / 3.1)));
          vMapUv = facadeUv;
          vEmissiveMapUv = facadeUv;
          vSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vRoof;\nvarying float vSeed;')
        .replace(
          '#include <map_fragment>',
          `vec4 texel = vRoof > 0.5 ? vec4(0.45, 0.43, 0.41, 1.0) : texture2D(map, vMapUv);
          diffuseColor *= texel;`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `vec4 lit = texture2D(emissiveMap, vEmissiveMapUv);
          float pick = fract(sin(dot(floor(vEmissiveMapUv) + vSeed * 17.0, vec2(41.3, 289.1))) * 45758.5453);
          totalEmissiveRadiance *= (vRoof > 0.5 || pick > 0.42) ? vec3(0.0) : lit.rgb * (0.45 + pick * 1.6);`,
        );
    };
    return m;
  };

  return {
    concrete: pbr('concrete', { color: 0xdcd8d0 }),
    pierConcrete: pbr('concrete', { color: 0xc9c5bc }),
    asphalt: pbr('asphalt', { color: 0x9a9a9a }),
    ground: pbr('ground', { vertexColors: true, roughness: 1 }),
    paving: pbr('paving', { color: 0xbdb6aa }),
    rail: flat(0x9a9ea4, { metalness: 0.95, roughness: 0.32 }),
    railSide: flat(0x5d4638, { metalness: 0.6, roughness: 0.7 }),
    plinth: pbr('concrete', { color: 0xa6a29a }),
    thirdRail: flat(0xd9a400, { roughness: 0.5 }),
    fastener: flat(0x2e2e30, { metalness: 0.7, roughness: 0.5 }),
    tunnel: new THREE.MeshStandardMaterial({ map: tunnelRings(), roughness: 0.9, side: THREE.DoubleSide }),
    tunnelLight: new THREE.MeshBasicMaterial({ color: 0xfff1cf }),
    darkMetal: flat(0x2b2d31, { metalness: 0.6, roughness: 0.55 }),
    steel: flat(0x9ea3a8, { metalness: 0.85, roughness: 0.35 }),
    water: flat(0x2f5560, { metalness: 0.55, roughness: 0.08 }),
    park: flat(0x5b7f35, { roughness: 1 }),
    roadPaint: new THREE.MeshStandardMaterial({ map: roadPaint(), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false }),
    kerb: flat(0xbcb7ac),
    parapetRoof: flat(0xd8d2c6),
    houses: facade(residential, 0.85, 0),
    offices: facade(glass, 0.25, 0.45),
    sheds: flat(0x8d9399, { metalness: 0.5, roughness: 0.55 }),
    shopSigns: new THREE.MeshStandardMaterial({ map: shopSignAtlas(), emissive: 0xffffff, emissiveMap: shopSignAtlas(), emissiveIntensity: 0, roughness: 0.6 }),
    concourse: flat(0xcfd3d6, { roughness: 0.6, metalness: 0.2 }),
  };
}

export async function loadAssets(progress: (fraction: number) => void = () => {}): Promise<Assets> {
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_url, loaded, total) => progress(loaded / total);
  const gltf = new GLTFLoader(manager);
  const textureLoader = new THREE.TextureLoader(manager);
  const textures: Promise<unknown>[] = [];
  const load = (name: string, srgb: boolean) => {
    let resolve!: () => void;
    let reject!: (e: unknown) => void;
    textures.push(new Promise<void>((ok, fail) => ([resolve, reject] = [ok, fail])));
    const t = textureLoader.load(`textures/${name}.jpg`, () => resolve(), undefined, reject);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const materials = createMaterials(load);
  const model = async (name: string) => (await gltf.loadAsync(`models/${name}.glb`)).scene;
  const [trainCab, trainMid, cab, station, stationUg, pier, propsScene] = await Promise.all(
    ['train_cab', 'train_mid', 'cab', 'station', 'station_ug', 'pier', 'props'].map(model),
  );
  await Promise.all(textures);
  const props: Record<string, Prop> = {};
  const foliage = foliageMaterial();
  for (const child of propsScene.children) props[child.name] = prop(child, foliage);
  return { trainCab, trainMid, cab, station, stationUg, pier, props, materials };
}
