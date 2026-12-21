import {loudness, RATE} from './audio.mjs';
import {ACTIONS, stompOver, wetOver} from './actions.mjs';
import {PEOPLE} from './people.mjs';
import {placeSound} from './places.mjs';
import {RECORDED_NAMES, recordedTake, takesOf} from './recorded.mjs';
import {TURNS} from './turns.mjs';

export {BED_NAMES} from './places.mjs';

const RECIPES = {...TURNS, ...ACTIONS, ...PEOPLE};
const VARIED = 4;

const SAME_AS = {step: 'step_stone'};
const LAYERED = {stomp: {under: 'step_stone', make: (under, take) => stompOver(under, take)}, step_wet: {under: 'step_stone', make: (under, take) => wetOver(under, take)}};

const sidesOf = (name, take) => {
	if (takesOf(name)) return recordedTake(name, take);
	const layers = LAYERED[name];
	return layers && takesOf(layers.under) ? layers.make(levelled(recordedTake(layers.under, take)).sides, take) : RECIPES[name](take);
};

export const SOUND_NAMES = [...new Set([...Object.keys(RECIPES), ...RECORDED_NAMES])];

const middle = ([left, right]) => left.map((v, i) => (v + right[i]) / 2);

const loudestMoment = (samples, seconds) => {
	const size = Math.round(RATE * seconds);
	let best = {level: 0, at: 0};
	for (let start = 0; start < samples.length; start += size >> 2) {
		const part = samples.subarray(start, start + size);
		const level = Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / size);
		if (level > best.level) best = {level, at: (start + part.length / 2) / RATE};
	}
	return best;
};

const levelled = (sides) => {
	const mid = middle(sides);
	const top = sides.reduce((most, side) => side.reduce((high, v) => Math.max(high, Math.abs(v)), most), 0);
	const {level, at} = loudestMoment(mid, 0.06);
	const scale = Math.min(1 / top, 0.3 / level);
	return {sides: sides.map((side) => side.map((v) => v * scale)), middle: mid.map((v) => v * scale), peak: at};
};

const made = new Map();

export const sound = (asked, variant = 0) => {
	const name = takesOf(SAME_AS[asked]) ? SAME_AS[asked] : asked;
	const take = variant % (takesOf(name) || VARIED);
	const key = `${name} ${take}`;
	if (!made.has(key)) made.set(key, levelled(sidesOf(name, take)));
	return made.get(key);
};

export const ownSound = (sides) => levelled(sides);

const BED_LOUDNESS = -24;

export const bed = (name, seconds) => {
	const sides = placeSound(name, Math.max(1, seconds));
	const scale = 10 ** ((BED_LOUDNESS - loudness(sides)) / 20);
	const count = Math.round(seconds * RATE);
	return sides.map((side) => side.subarray(0, count).map((v) => v * scale));
};
