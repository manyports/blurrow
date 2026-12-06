/* The cut the docs' previews are shown in: astana, the kit's default,
   until the reader picks tokyo on any preview. One choice for every
   preview, kept in localStorage like the theme.                    */

export type Cut = "astana" | "tokyo";

const KEY = "blurrow-demo-cut";
const listeners = new Set<() => void>();

export function readCut(): Cut {
  try {
    return localStorage.getItem(KEY) === "tokyo" ? "tokyo" : "astana";
  } catch {
    return "astana";
  }
}

export function writeCut(cut: Cut) {
  try {
    localStorage.setItem(KEY, cut);
  } catch {
    // private windows can refuse storage; the choice still holds for this visit
  }
  listeners.forEach((l) => l());
}

export function subscribeCut(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
