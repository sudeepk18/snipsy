export const MAX_LEN = 4;
export const MIN_LEN = 0.3;

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

export function initialTrim(duration) {
  return { start: 0, end: Math.min(duration, MAX_LEN) };
}

// Dragging start past the 4 s limit pulls the end along.
export function moveStart(t, { end }, duration) {
  const min = Math.min(MIN_LEN, duration);
  const start = clamp(t, 0, Math.max(0, end - min));
  return { start, end: Math.min(end, start + MAX_LEN) };
}

export function moveEnd(t, { start }, duration) {
  const min = Math.min(MIN_LEN, duration);
  const end = clamp(t, Math.min(start + min, duration), duration);
  return { start: Math.max(start, end - MAX_LEN), end };
}

export function moveWindow(t, { start, end }, duration) {
  const len = end - start;
  const s = clamp(t, 0, duration - len);
  return { start: s, end: s + len };
}
