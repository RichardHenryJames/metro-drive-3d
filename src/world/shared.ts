/** Uniforms and view state shared by every custom world material and effect. */
import * as THREE from 'three';

export const worldUniforms = {
  night: { value: 0 },
  time: { value: 0 },
};

export const viewState = {
  /** Set while the camera is inside the train, so rain is kept outside. */
  indoors: false,
  /** What the camera saw last, for skipping moving things outside it. */
  frustum: new THREE.Frustum(),
};
