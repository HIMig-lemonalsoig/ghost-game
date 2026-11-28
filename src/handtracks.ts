// Generated from the skeleton poses sent to PixelLab (scratchpad/tracks.py). Sprite px in a
// 128px east-facing frame, weapon angle in radians (0 = forward, negative = up), null = let go.
export type HandKey = [number, number, number | null];
export const HAND_TRACKS: Record<string, HandKey[]> = {
  Chop: [[59.9, 37.1, -2.2], [48.6, 26.5, -2.9], [48.6, 26.5, -2.9], [96.3, 54.9, -0.15], [92.4, 69.0, 0.55], [91.2, 67.4, 0.6], [80.6, 60.3, 0.1], [74.6, 59.5, -0.95]],
  Slash: [[51.5, 29.1, -2.4], [92.4, 57.7, -0.1], [81.6, 63.6, 1.1], [81.7, 62.1, 0.9], [78.2, 60.5, -0.3], [74.4, 59.3, -0.95]],
  Rise: [[77.5, 58.5, 2.5], [90.9, 45.4, -0.5], [67.4, 37.1, -1.6], [67.4, 41.0, -1.5], [71.6, 52.1, -1.2], [74.4, 59.3, -0.95]],
  Thrust: [[47.4, 60.7, -0.05], [47.4, 60.7, -0.05], [92.5, 53.0, 0.0], [102.2, 57.0, 0.05], [102.2, 57.0, 0.05], [84.3, 57.6, -0.3], [74.9, 59.6, -0.8], [74.0, 59.0, -0.95]],
  Bash: [[66.8, 46.1, 0], [66.8, 46.1, 0], [96.0, 48.9, 0], [100.2, 51.2, 0], [100.2, 51.2, 0], [81.1, 48.2, 0], [73.2, 50.8, 0], [70.5, 54.6, 0]],
  Flick: [[52.0, 38.8, -1.9], [52.0, 38.8, -1.9], [85.0, 48.5, -0.3], [87.0, 61.3, null], [82.2, 59.8, null], [74.6, 59.5, -0.5]],
  Toss: [[50.4, 73.4, 0], [50.4, 73.4, 0], [89.6, 53.6, null], [87.5, 38.9, null], [78.0, 53.2, null], [74.0, 59.0, 0]],
  Chain: [[65.8, 33.1, -1.4], [69.0, 29.5, -1.4], [70.5, 26.5, -1.4], [65.5, 26.5, -1.4], [56.2, 27.5, -1.4], [92.8, 45.7, null], [88.6, 56.8, null], [75.1, 60.0, -1.2]],
};
/** Where the held hand sits in the holding idle/run frames, relative to the frame's own anchor (cx, feet). */
export const HOLD_HAND = { side: [74, 59], front: [51, 58], back: [75, 58] } as const;
/** Each body's hand = the samurai's point scaled by k about the samurai pelvis (66.3, 64.7), then shifted
 *  (sprite px). Measured on each body's side holding idle; the poses are the same for every body. */
export const BODY_HAND_FIT: Record<string, [number, number, number]> = {
  samurai: [0, 0, 1], commander: [11, 17, 1], archer: [15, 26, 1], kitsune: [26.5, 11.9, 1.33], karasu: [19.1, 3.6, 1.63], ytengu: [11.5, 6.6, 1.45],
};
export function fitHand(body: string, x: number, y: number): [number, number] {
  const [dx, dy, k] = BODY_HAND_FIT[body] ?? [0, 0, 1];
  return [66.3 + (x - 66.3) * k + dx, 64.7 + (y - 64.7) * k + dy];
}
