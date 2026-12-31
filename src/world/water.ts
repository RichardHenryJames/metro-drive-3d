/** Water with moving ripples that reflect the sky. */
import * as THREE from 'three';
import { worldUniforms } from './shared';

export function waterMaterial(): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ name: 'water', color: 0x2b4a47, metalness: 0.3, roughness: 0.08, envMapIntensity: 1.5 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = worldUniforms.time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vGround;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec2 vGround;')
      .replace(
        '#include <normal_fragment_maps>',
        `{
          // Ripples too fine for the pixels they cover are faded out to avoid shimmer.
          float fw = length(fwidth(vGround));
          vec2 slope = vec2(0.0);
          vec2 d; float k;
          d = vec2(0.8, 0.6); k = 0.55; slope += d * cos(dot(d, vGround) * k + uTime * 1.3) * 0.045 * (1.0 - smoothstep(0.8, 2.4, k * fw));
          d = vec2(-0.5, 0.87); k = 1.3; slope += d * cos(dot(d, vGround) * k + uTime * 2.1) * 0.03 * (1.0 - smoothstep(0.8, 2.4, k * fw));
          d = vec2(0.2, -0.98); k = 2.9; slope += d * cos(dot(d, vGround) * k + uTime * 3.4 + sin(vGround.x * 0.7)) * 0.022 * (1.0 - smoothstep(0.8, 2.4, k * fw));
          d = vec2(-0.97, -0.24); k = 6.1; slope += d * cos(dot(d, vGround) * k + uTime * 4.6) * 0.012 * (1.0 - smoothstep(0.8, 2.4, k * fw));
          normal = normalize((viewMatrix * vec4(-slope.x, 1.0, -slope.y, 0.0)).xyz);
        }`,
      );
  };
  return material;
}
