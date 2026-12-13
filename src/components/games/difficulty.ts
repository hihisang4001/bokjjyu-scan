// Ease toward a playable limit. A long run can always continue, and moving
// to the next scenery or song never resets the difficulty.
export function ramp(progress: number, scale: number) {
  return 1 - Math.exp(-Math.max(0, progress) / scale);
}

export function oceanPace(distance: number) {
  const level = Math.floor(distance / 80);
  const intensity = ramp(distance, 360);
  return {
    level,
    zone: level % 3,
    speed: 44 + 60 * intensity,
    gap: 94 - 35 * ramp(distance, 250),
    spacing: 12 - 1.6 * intensity,
    sway: 5 * ramp(distance - 240, 200),
    shift: 37 - 12 * intensity,
  };
}

export const orderSeconds = (dish: number) => Math.ceil(36 - 20 * ramp(dish, 7));
export const linkSeconds = (moves: number) => 10 - 7 * ramp(moves, 25);
export const songSpeed = (round: number) => 1 + 0.42 * ramp(round - 1, 4);
