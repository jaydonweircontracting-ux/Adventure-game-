/**
 * Player exposure and warmth for the 3D survival simulation.
 * Ambient temperature follows the existing season/tile climate, with a
 * diurnal cooling curve. A hut is a real shelter modifier, not merely a
 * visual interior: it raises effective temperature and reduces heat loss.
 */
export const NIGHT_COOLING_C = 8;
export const HUT_SHELTER_WARMTH_C = 10;
export const COMFORT_TEMPERATURE_C = 12;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Smooth day/night temperature swing: warmest mid-afternoon, coldest pre-dawn. */
export function nightTemperatureDeltaC(minutes: number): number {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  // 15:00 = 0°C; 03:00 = -8°C, with a smooth cosine transition.
  return -NIGHT_COOLING_C * (1 - Math.cos(((m - 900) / 1440) * Math.PI * 2)) / 2;
}

/** Temperature the player actually experiences after shelter is applied. */
export function effectivePlayerTemperatureC(
  outdoorTemperatureC: number,
  minutes: number,
  sheltered: boolean,
): number {
  const outside = outdoorTemperatureC + nightTemperatureDeltaC(minutes);
  return outside + (sheltered ? HUT_SHELTER_WARMTH_C : 0);
}

/**
 * Advance warmth by elapsed in-game minutes. Cold exposure drains warmth;
 * warm conditions restore it slowly. A hut cuts cold loss to 20%.
 */
export function advancePlayerWarmth(
  warmth: number,
  effectiveTemperatureC: number,
  elapsedMinutes: number,
  sheltered: boolean,
): number {
  const elapsed = Math.max(0, Number.isFinite(elapsedMinutes) ? elapsedMinutes : 0);
  if (elapsed === 0) return clamp(warmth, 0, 100);
  const cold = Math.max(0, COMFORT_TEMPERATURE_C - effectiveTemperatureC);
  const heatGain = Math.max(0, effectiveTemperatureC - COMFORT_TEMPERATURE_C);
  const shelterFactor = sheltered ? 0.2 : 1;
  const changePerMinute = heatGain * 0.012 - cold * 0.018 * shelterFactor;
  return clamp(warmth + changePerMinute * elapsed, 0, 100);
}
