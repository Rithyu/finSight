// One camera waypoint per section (9 sections). The scene lerps between
// consecutive waypoints as scroll progress moves through each section's slice.
export const CAMERA_WAYPOINTS = [
  { pos: [0, 1.5, 9], look: [0, 0, 0] },      // hero
  { pos: [6, 2, 5], look: [2, 0, -2] },        // stock analysis
  { pos: [-6, 3, 7], look: [0, 1, 0] },        // portfolio
  { pos: [0, 6, 10], look: [0, 0, 0] },        // optimization (frontier cloud)
  { pos: [5, 0, 6], look: [0, 0, 0] },         // risk
  { pos: [-4, 2, 8], look: [2, 0, 0] },        // sector comparison
  { pos: [3, -1, 7], look: [0, 0, 0] },        // sentiment
  { pos: [0, 2, 12], look: [0, 0, -4] },       // forecasting
  { pos: [0, 8, 16], look: [0, 0, 0] },        // reports (pulled back)
];

export function lerpVec3(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export function cameraStateAt(progress, n = CAMERA_WAYPOINTS.length) {
  const scaled = Math.min(Math.max(progress, 0), 0.9999) * n;
  const idx = Math.floor(scaled);
  const t = scaled - idx;
  const a = CAMERA_WAYPOINTS[idx];
  const b = CAMERA_WAYPOINTS[Math.min(idx + 1, n - 1)];
  return {
    index: idx,
    localT: t,
    pos: lerpVec3(a.pos, b.pos, t),
    look: lerpVec3(a.look, b.look, t),
  };
}
