export const MODEL_CAMERA_DISTANCE = 4.5;
export const MODEL_CAMERA_FOV = 45;

// Fit from the initial camera, never from a camera moved by the user.
export function modelScale(size: { x: number; y: number; z: number }, aspect: number) {
  const height = 2 * MODEL_CAMERA_DISTANCE * Math.tan((MODEL_CAMERA_FOV * Math.PI) / 360);
  return Math.min(3.6, height * aspect * 0.88) / Math.max(size.x, size.y, size.z, 1e-6);
}

export function wheelZoomFactor(deltaY: number, deltaMode: number) {
  const pixels = deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? 100 : 1);
  return Math.exp(-Math.max(-400, Math.min(400, pixels)) * 0.0015);
}

export function isModifiedWheelZoom(ctrlKey: boolean, metaKey: boolean) {
  return ctrlKey || metaKey;
}
