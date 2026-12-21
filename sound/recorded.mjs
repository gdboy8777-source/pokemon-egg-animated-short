import {createHash} from 'node:crypto';
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {decode, RATE} from './audio.mjs';

const FOLDER = join(dirname(fileURLToPath(import.meta.url)), '..', 'library', 'sounds');
const LIST = join(FOLDER, 'sounds.json');
const QUIET = 0.006;
const LEAD = 96;
const FADE = 384;

const takes = existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')) : {};

export const RECORDED_NAMES = Object.keys(takes);
export const takesOf = (name) => takes[name]?.length ?? 0;

const trimmed = (sides) => {
	const loud = (i) => sides.some((side) => Math.abs(side[i]) > QUIET);
	const count = sides[0].length;
	let [first, last] = [0, count - 1];
	while (first < count && !loud(first)) first++;
	while (last > first && !loud(last)) last--;
	const cut = sides.map((side) => side.slice(Math.max(0, first - LEAD), Math.min(count, last + FADE)));
	return cut.map((side) => side.map((v, i) => v * Math.min(1, (side.length - i) / FADE)));
};

const fileOf = ({file, sha256}) => {
	const path = join(FOLDER, file);
	if (!existsSync(path)) throw new Error(`The kit's sound file ${file} is missing. Copy the folder library/sounds from a fresh copy of the kit.`);
	if (createHash('sha256').update(readFileSync(path)).digest('hex') !== sha256) throw new Error(`The kit's sound file ${file} was changed. Copy it from a fresh copy of the kit, or put a sound of your own in the Short's folder.`);
	return trimmed(decode(path, 2));
};

export const joined = (parts) => {
	const length = Math.max(...parts.map(({sides, start}) => start + sides[0].length));
	return [0, 1].map((c) => {
		const out = new Float32Array(length);
		for (const {sides, start, gain} of parts) sides[c].forEach((v, i) => (out[start + i] += v * gain));
		return out;
	});
};

export const recordedTake = (name, variant) => joined(takes[name][variant % takesOf(name)].map(({at, level, ...part}) => ({sides: fileOf(part), start: Math.round(at * RATE), gain: level})));
