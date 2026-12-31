/** Uniforms and view state shared by every custom world material and effect. */
export const worldUniforms = {
  night: { value: 0 },
  time: { value: 0 },
};

/** Set while the camera is inside the train, so rain is kept outside. */
export const viewState = { indoors: false };
