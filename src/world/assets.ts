/** Loads the Blender models and textures and builds the shared materials. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bake, uberMaterial } from './batch';
import { facadeArray, facadeMaterial } from './facades';
import { groundTexture, leafAtlas, lightPool, tunnelRings } from './textures';
import { waterMaterial } from './water';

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

  const facades = facadeArray();

  return {
    concrete: pbr('concrete', { color: 0xdcd8d0 }),
    pierConcrete: pbr('concrete', { color: 0xc9c5bc }),
    // The texture is fresh tar; lifted to the sun-bleached grey of city roads.
    asphalt: pbr('asphalt', { color: new THREE.Color().setScalar(2.4) }),
    ground: new THREE.MeshStandardMaterial({ map: groundTexture(), vertexColors: true, roughness: 1 }),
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
    water: waterMaterial(),
    /** Nearby building walls; the app brightens their windows after dark. */
    houses: facadeMaterial(facades, 'houses'),
    /** Distant building walls, with dimmer windows. */
    offices: facadeMaterial(facades, 'offices'),
    shopSigns: new THREE.MeshStandardMaterial({ emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.6 }),
    lightPool: new THREE.MeshBasicMaterial({ map: lightPool(), color: 0xffb45a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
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
