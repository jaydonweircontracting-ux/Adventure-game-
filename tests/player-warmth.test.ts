import assert from 'node:assert/strict';
import {
  advancePlayerWarmth,
  effectivePlayerTemperatureC,
  nightTemperatureDeltaC,
} from '../src/game/engine3d/playerWarmth';

const afternoon = nightTemperatureDeltaC(15 * 60);
const midnight = nightTemperatureDeltaC(0);
assert.equal(afternoon, 0, 'afternoon should have no night cooling');
assert.ok(midnight < afternoon, 'night must be colder than afternoon');

const outside = effectivePlayerTemperatureC(10, 0, false);
const inside = effectivePlayerTemperatureC(10, 0, true);
assert.equal(inside - outside, 10, 'hut should add ten degrees of shelter warmth');

const coldOutside = advancePlayerWarmth(80, -5, 60, false);
const coldInside = advancePlayerWarmth(80, 5, 60, true);
assert.ok(coldInside > coldOutside, 'warmth should drain more slowly inside a hut');

const warm = advancePlayerWarmth(50, 25, 60, false);
assert.ok(warm > 50, 'warm conditions should restore player warmth');
assert.equal(advancePlayerWarmth(50, -50, 10000, false), 0, 'warmth is clamped at zero');
assert.equal(advancePlayerWarmth(50, 50, 10000, false), 100, 'warmth is clamped at one hundred');

console.log('Player warmth tests passed');
