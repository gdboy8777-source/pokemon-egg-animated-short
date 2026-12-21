import {air, bubble, driven, grains, inRoom, passing, rolls, silence, tone} from './blocks.mjs';

const GLASS = [1, 2.76, 5.4, 8.9];
const SCALE = [1046.5, 1174.7, 1396.9, 1568, 1760, 2093, 2349.3, 2793.8, 3136, 3520];

const glass = (out, at, pitch, seconds, level) => {
	GLASS.forEach((ratio, i) => {
		if (pitch * ratio < 15000) tone(out, {at, length: seconds / (1 + i * 0.9), level: (level * [1, 0.34, 0.2, 0.09][i]), pitch: pitch * ratio, decay: 5.5, attack: 0.002});
	});
	return out;
};

const hit = () => {
	const out = silence(1.5);
	tone(out, {length: 1.3, level: 1.5, pitch: [[0, 190], [0.05, 92], [0.25, 52], [1, 36]], decay: 5, attack: 0.002, warm: 0.5});
	tone(out, {length: 0.22, level: 0.8, pitch: [[0, 420], [1, 150]], decay: 6, attack: 0.004, warm: 0.6});
	air(out, {length: 0.07, level: 1.6, seed: 3, pitch: [[0, 6500], [1, 2400]], shape: [[0, 1], [1, 0]], q: 0.8});
	air(out, {length: 0.9, level: 0.9, seed: 4, pitch: [[0, 1700], [0.3, 500], [1, 160]], shape: [[0, 1], [0.15, 0.5], [1, 0]], q: 0.7});
	[2093, 3136, 4186].forEach((pitch, i) => glass(out, 0.004 + i * 0.012, pitch, 0.8, 0.12));
	return inRoom(driven(out, 1.6), {seconds: 0.9, wet: 0.28, dull: 0.5});
};

const swoop = () => {
	const out = silence(0.56);
	const arch = [[0, 190], [0.45, 820], [1, 210]];
	const swell = [[0, 0], [0.42, 1], [0.6, 0.75], [1, 0]];
	air(out, {length: 0.54, level: 2.4, seed: 11, pitch: arch, shape: swell, q: 4.5});
	air(out, {length: 0.54, level: 0.9, seed: 12, pitch: arch.map(([u, f]) => [u, f * 2.6]), shape: swell, q: 5});
	tone(out, {length: 0.54, level: 0.5, pitch: arch.map(([u, f]) => [u, f * 0.5]), shape: swell, warm: 0.5});
	return passing(inRoom(out, {seconds: 0.3, wet: 0.22}), -0.6, 0.6);
};

const zip = () => {
	const out = silence(0.3);
	const swell = [[0, 0], [0.55, 1], [0.78, 0.65], [1, 0]];
	air(out, {length: 0.28, level: 2, seed: 21, pitch: [[0, 700], [0.65, 5200], [1, 3000]], shape: swell, q: 2.2, flutter: 0.45});
	air(out, {length: 0.28, level: 1.9, seed: 22, pitch: [[0, 330], [0.65, 1500], [1, 900]], shape: swell, q: 3.2});
	tone(out, {length: 0.28, level: 0.5, pitch: [[0, 240], [0.65, 1150], [1, 820]], shape: swell, warm: 0.7});
	return passing(inRoom(out, {seconds: 0.16, wet: 0.14, dull: 0.3}), 0.7, -0.7);
};

const thump = () => {
	const out = silence(0.36);
	tone(out, {length: 0.32, level: 1.2, pitch: [[0, 330], [0.15, 170], [1, 85]], decay: 3.4, attack: 0.012, warm: 0.8});
	tone(out, {length: 0.16, level: 0.6, pitch: [[0, 760], [0.3, 460], [1, 300]], decay: 4, attack: 0.006, warm: 0.6});
	air(out, {length: 0.1, level: 1.3, seed: 31, pitch: [[0, 1700], [1, 500]], shape: [[0, 1], [1, 0]], q: 0.9});
	return inRoom(driven(out, 1.5), {seconds: 0.2, wet: 0.2});
};

const flick = () => {
	const out = silence(0.22);
	tone(out, {length: 0.2, level: 0.9, pitch: [[0, 210], [0.35, 720], [0.6, 560], [1, 330]], shape: [[0, 0], [0.12, 1], [0.5, 0.7], [1, 0]], warm: 0.8, wobble: 0.07, rate: 26});
	air(out, {length: 0.03, level: 0.7, seed: 41, pitch: 2300, shape: [[0, 1], [1, 0]], q: 1});
	return passing(inRoom(out, {seconds: 0.14, wet: 0.14}), -0.4, 0.3);
};

const dive = () => {
	const out = silence(0.78);
	const swell = [[0, 0], [0.3, 1], [0.55, 0.7], [1, 0]];
	tone(out, {length: 0.75, level: 1.1, pitch: [[0, 96], [0.3, 210], [1, 46]], shape: swell, warm: 0.8});
	air(out, {length: 0.75, level: 1.7, seed: 51, pitch: [[0, 260], [0.3, 1500], [1, 190]], shape: swell, q: 1.4});
	air(out, {at: 0.12, length: 0.3, level: 0.6, seed: 52, pitch: [[0, 2600], [1, 6200]], shape: [[0, 0], [0.4, 1], [1, 0]], q: 1.6});
	return passing(inRoom(driven(out, 1.3), {seconds: 0.5, wet: 0.28}), 0.5, -0.5);
};

const whip = () => {
	const out = silence(0.3);
	for (const [at, level, pitch] of [[0, 0.75, 1100], [0.11, 1, 1700]]) {
		air(out, {at, length: 0.12, level: level * 1.9, seed: 61 + pitch, pitch: [[0, pitch], [0.7, pitch * 2.6], [1, pitch * 1.5]], shape: [[0, 0], [0.7, 1], [1, 0]], q: 2.6});
		air(out, {at, length: 0.12, level: level * 1.6, seed: 62 + pitch, pitch: [[0, 380], [0.7, 1250], [1, 700]], shape: [[0, 0], [0.7, 1], [1, 0]], q: 2.4});
		tone(out, {at: at + 0.06, length: 0.08, level: level * 0.75, pitch: [[0, 620], [1, 200]], decay: 4, attack: 0.02, warm: 0.6});
	}
	return passing(inRoom(out, {seconds: 0.14, wet: 0.14, dull: 0.4}), 0.5, -0.5);
};

const plop = () => {
	const out = silence(0.26);
	bubble(out, {at: 0, pitch: 330, level: 1, seconds: 0.09, rise: 2.6});
	bubble(out, {at: 0.055, pitch: 620, level: 0.45, seconds: 0.07, rise: 2});
	air(out, {length: 0.02, level: 0.5, seed: 71, pitch: 1500, shape: [[0, 1], [1, 0]], q: 1});
	return inRoom(out, {seconds: 0.2, wet: 0.2});
};

const chime = () => {
	const out = silence(1.5);
	[0, 2, 4, 7].forEach((step, i) => glass(out, i * 0.075, SCALE[step], 1.1, 0.5 + i * 0.06));
	return inRoom(out, {seconds: 1.3, wet: 0.34, dull: 0.25});
};

const shimmer = () => {
	const out = silence(1.5);
	const roll = rolls(81);
	for (let i = 0; i < 20; i++) glass(out, roll() * 0.65, SCALE[3 + Math.floor(roll() * 7)] * (roll() < 0.4 ? 2 : 1), 0.5, 0.16 + 0.2 * roll());
	air(out, {length: 1, level: 0.35, seed: 82, pitch: [[0, 5200], [1, 9800]], shape: [[0, 0], [0.4, 1], [1, 0]], q: 2});
	return passing(inRoom(out, {seconds: 1.2, wet: 0.36, dull: 0.2}), -0.5, 0.5);
};

const glint = () => {
	const out = silence(0.6);
	glass(out, 0, 3136, 0.5, 0.7);
	glass(out, 0.03, 4186, 0.45, 0.4);
	air(out, {length: 0.16, level: 0.8, seed: 91, pitch: [[0, 6500], [1, 10500]], shape: [[0, 0.2], [0.25, 1], [1, 0]], q: 1.6});
	return inRoom(out, {seconds: 0.7, wet: 0.3, dull: 0.2});
};

const twinkle = () => {
	const out = silence(1.2);
	[9, 7, 5, 8, 6, 4, 7].forEach((step, i) => glass(out, i * 0.06, SCALE[step], 0.7, 0.5 - i * 0.03));
	return inRoom(out, {seconds: 1.1, wet: 0.34, dull: 0.25});
};

const pop = () => {
	const out = silence(0.2);
	tone(out, {length: 0.085, level: 1, pitch: [[0, 520], [1, 2300]], shape: [[0, 0], [0.1, 1], [0.7, 0.8], [1, 0]], warm: 0.2});
	tone(out, {at: 0.07, length: 0.09, level: 0.5, pitch: [[0, 2600], [1, 2000]], decay: 5, attack: 0.02});
	air(out, {length: 0.012, level: 1.2, seed: 95, pitch: 5200, shape: [[0, 1], [1, 0]], q: 0.8});
	return inRoom(out, {seconds: 0.12, wet: 0.12});
};

const puff = () => {
	const out = silence(0.4);
	air(out, {length: 0.36, level: 1.7, seed: 101, pitch: [[0, 380], [0.25, 1500], [1, 600]], shape: [[0, 0], [0.12, 1], [0.4, 0.45], [1, 0]], q: 0.9});
	tone(out, {length: 0.14, level: 0.7, pitch: [[0, 200], [1, 90]], decay: 4, warm: 0.4});
	grains(out, {seed: 102, at: 0.05, length: 0.25, count: 26, level: 0.5, low: 2500, high: 6000, shape: [[0, 1], [1, 0]]});
	return inRoom(out, {seconds: 0.2, wet: 0.16});
};

const slide = (from, to) => () => {
	const out = silence(0.5);
	tone(out, {length: 0.46, level: 0.8, pitch: [[0, from], [1, to]], shape: [[0, 0], [0.06, 1], [0.75, 0.8], [1, 0]], warm: 0.6, wobble: 0.025, rate: 17});
	return inRoom(out, {seconds: 0.2, wet: 0.16});
};

const whoosh = () => {
	const out = silence(0.8);
	const swell = [[0, 0], [0.45, 1], [1, 0]];
	air(out, {length: 0.78, level: 2, seed: 111, pitch: [[0, 300], [0.45, 2300], [1, 320]], shape: swell, q: 2});
	air(out, {length: 0.78, level: 1.2, seed: 112, pitch: [[0, 130], [0.45, 480], [1, 120]], shape: swell, q: 3});
	tone(out, {length: 0.78, level: 0.3, pitch: [[0, 80], [0.45, 190], [1, 70]], shape: swell, warm: 0.5});
	return passing(inRoom(out, {seconds: 0.4, wet: 0.24}), -0.7, 0.7);
};

export const TURNS = {hit, swoop, dive, zip, thump, flick, whip, plop, whoosh, swish: zip, pop, puff, shrink: slide(1250, 190), grow: slide(190, 1250), chime, shimmer, glint, twinkle, sparkle: twinkle, magic: shimmer};
