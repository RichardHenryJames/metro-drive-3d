/** Famous landmarks from landmarks.glb, fetched only for lines whose data lists any. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { bake, uberMaterial } from './batch';

export interface LandmarkModel {
  node: THREE.Object3D;
  /** Footprint in model space. */
  box: THREE.Box3;
}

let file: Promise<Map<string, LandmarkModel>> | undefined;
const baked = new Map<string, THREE.BufferGeometry>();
let material: THREE.MeshStandardMaterial | undefined;

/** The city material, except that haze never hides a landmark completely. */
export function landmarkMaterial(): THREE.MeshStandardMaterial {
  if (!material) {
    const uber = uberMaterial();
    material = new THREE.MeshStandardMaterial({ name: 'landmark' });
    material.onBeforeCompile = (shader, renderer) => {
      uber.onBeforeCompile(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <fog_fragment>',
        '#ifdef USE_FOG\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, min(0.8, smoothstep(fogNear, fogFar, vFogDepth)));\n#endif',
      );
    };
    material.customProgramCacheKey = () => 'landmark';
  }
  return material;
}

export function loadLandmarks(): Promise<Map<string, LandmarkModel>> {
  file ??= new GLTFLoader()
    .loadAsync('models/landmarks.glb')
    .then((gltf) => new Map(gltf.scene.children.map((node) => [node.name, { node, box: new THREE.Box3().setFromObject(node) }])));
  file.catch(() => (file = undefined));
  return file;
}

/** One painted geometry per landmark; the file has no normals, so they are creased here. */
export function landmarkGeometry(id: string, model: LandmarkModel): THREE.BufferGeometry {
  let geometry = baked.get(id);
  if (!geometry) {
    model.node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) mesh.geometry = toCreasedNormals(mesh.geometry, Math.PI / 4.5);
    });
    geometry = bake(model.node).solid!;
    geometry.userData.shared = true;
    baked.set(id, geometry);
  }
  return geometry;
}
