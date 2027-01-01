/** Famous landmarks from landmarks.glb, fetched only for lines whose data lists any. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { bake } from './batch';

export interface LandmarkModel {
  node: THREE.Object3D;
  /** Footprint in model space. */
  box: THREE.Box3;
}

let file: Promise<Map<string, LandmarkModel>> | undefined;
const baked = new Map<string, THREE.BufferGeometry>();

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
