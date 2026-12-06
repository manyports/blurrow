/* The blurrow mark: one key, seen from the corner the way every part
   on the landing page is, with a dish sunk into its top. Raised to
   press, sunken to fill, in a single key. Drawn once here, so the
   header, the footer, the icons and the link previews all show the
   same key.

   The drawing is on a 24-unit grid. The light is overhead, so the top
   is the brightest face, the left side next and the front-right side
   darkest. In the dish the back wall is in shadow, the floor catches
   some light, and the front lip catches a line of it.            */

export const MARK_VIEWBOX = "0 1.5 24 18";
export const MARK_RATIO = 18 / 24;

/** how tall the key stands */
export const MARK_HEIGHT = 4.5;
const H = MARK_HEIGHT;
const R = 4.9; // the dish's radius, along the top
const D = 1.9; // how deep the dish goes
/** how far the top goes down when the key is pressed */
export const MARK_TRAVEL = 1.6;

const n = (v: number) => +v.toFixed(2);

export function markPaths(press = 0) {
  const t = 3 + press; // the top's back corner
  const cy = t + 5; // the top's middle, where the dish is centred
  const ry = R / 2;
  // where the dish floor's back edge meets the rim's front edge
  const iy = cy + D / 2;
  const ix = R * Math.sqrt(1 - (D / R) ** 2);
  return {
    top: `M12,${n(t)} L22,${n(t + 5)} L12,${n(t + 10)} L2,${n(t + 5)} Z`,
    left: `M2,${n(t + 5)} L12,${n(t + 10)} L12,${13 + H} L2,${8 + H} Z`,
    right: `M12,${n(t + 10)} L22,${n(t + 5)} L22,${8 + H} L12,${13 + H} Z`,
    outline: `M12,${n(t)} L22,${n(t + 5)} L22,${8 + H} L12,${13 + H} L2,${8 + H} L2,${n(t + 5)} Z`,
    dish: `M${n(12 - R)},${n(cy)} A${R},${ry} 0 1 0 ${n(12 + R)},${n(cy)} A${R},${ry} 0 1 0 ${n(12 - R)},${n(cy)} Z`,
    floor: `M${n(12 - ix)},${n(iy)} A${R},${ry} 0 0 1 ${n(12 + ix)},${n(iy)} A${R},${ry} 0 0 1 ${n(12 - ix)},${n(iy)} Z`,
    lip: `M${n(12 - R)},${n(cy)} A${R},${ry} 0 0 0 ${n(12 + R)},${n(cy)}`,
  };
}

/* The key's colours under each lamp: an ink key on the light page, a
   white one on the dark page, as the ink of the wordmark beside it
   turns. The site sets these as css variables; the generated images
   use the light set.                                             */
export const markInk = {
  top: "#2f2f2f",
  left: "#1c1c1c",
  right: "#111111",
  wall: "#050505",
  floor: "#7a7a7a",
  lip: "rgba(255,255,255,0.85)",
};
export const markWhite = {
  top: "#f7f7f7",
  left: "#cfcfcf",
  right: "#a6a6a6",
  wall: "#8c8c8c",
  floor: "#d4d4d4",
  lip: "#ffffff",
};
