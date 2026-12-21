import {air, between, bubble, grains, inRoom, rolls, silence, tone} from './blocks.mjs';
import {mumble} from './people.mjs';

const beats = (seconds, roll, low, high) => {
	const out = [];
	for (let at = roll() * low; at < seconds; at += between(roll, low, high)) out.push(at);
	return out;
};

const wandering = (seconds, pace, pick) => {
	const last = Math.max(1, Math.ceil(seconds / pace) - 1);
	return Array.from({length: last + 1}, (_, i) => [i / last, pick()]);
};

const hush = (out, seconds, {seed, pitch, level, swell = 0.3, q = 0.5}) => {
	const roll = rolls(seed);
	return air(out, {length: seconds, level, seed, pitch, shape: wandering(seconds, 1.7, () => 1 - swell * roll()), q});
};

const BIRD = [
	(out, at, roll, level) => {
		const pitch = between(roll, 3000, 4200);
		for (let i = 0, count = 2 + Math.floor(roll() * 4); i < count; i++) tone(out, {at: at + i * between(roll, 0.11, 0.15), length: 0.08, level, pitch: [[0, pitch * 1.25], [0.5, pitch], [1, pitch * 1.1]], shape: [[0, 0], [0.3, 1], [1, 0]]});
	},
	(out, at, roll, level) => {
		const pitch = between(roll, 2300, 2900);
		tone(out, {at, length: 0.24, level, pitch: [[0, pitch * 0.9], [0.4, pitch * 1.2], [1, pitch]], shape: [[0, 0], [0.2, 1], [1, 0]]});
		tone(out, {at: at + 0.3, length: 0.36, level, pitch: [[0, pitch * 0.95], [1, pitch * 0.74]], shape: [[0, 0], [0.15, 1], [1, 0]]});
	},
	(out, at, roll, level) => {
		const pitch = between(roll, 3600, 5000);
		tone(out, {at, length: between(roll, 0.35, 0.6), level: level * 0.7, pitch: [[0, pitch], [1, pitch * 0.9]], shape: [[0, 0], [0.1, 1], [0.8, 0.8], [1, 0]], wobble: 0.11, rate: between(roll, 21, 29)});
	},
];

const birds = (out, seconds) => {
	const roll = rolls(501);
	hush(out, seconds, {seed: 502, pitch: 420, level: 0.05});
	for (const at of beats(seconds, roll, 0.45, 1.8)) BIRD[Math.floor(roll() * 3)](out, at, roll, between(roll, 0.15, 0.7));
};

const cricket = (out, seconds, {seed, pitch, level, pace}) => {
	const roll = rolls(seed);
	let at = roll() * pace;
	while (at < seconds) {
		const calls = 2 + Math.floor(roll() * 6);
		for (let k = 0; k < calls && at < seconds; k++) {
			const pulses = 2 + Math.floor(roll() * 3);
			for (let i = 0; i < pulses; i++) tone(out, {at: at + i * between(roll, 0.028, 0.036), length: 0.024, level: level * between(roll, 0.5, 1), pitch: pitch * between(roll, 0.985, 1.015), shape: [[0, 0], [0.4, 1], [1, 0]]});
			at += pace * between(roll, 0.75, 1.3);
		}
		at += between(roll, 0.3, 2.1);
	}
};

const crickets = (out, seconds) => {
	hush(out, seconds, {seed: 511, pitch: 320, level: 0.05});
	cricket(out, seconds, {seed: 512, pitch: 3950, level: 0.4, pace: 0.42});
	cricket(out, seconds, {seed: 513, pitch: 4480, level: 0.2, pace: 0.31});
	cricket(out, seconds, {seed: 514, pitch: 3480, level: 0.14, pace: 0.55});
};

const rain = (out, seconds) => {
	const roll = rolls(521);
	hush(out, seconds, {seed: 522, pitch: 900, level: 0.16, swell: 0.4});
	grains(out, {seed: 523, length: seconds, count: Math.round(seconds * 210), level: 0.8, low: 1500, high: 5600, seconds: 0.005, q: 1.2});
	for (let i = 0; i < seconds * 16; i++) bubble(out, {at: roll() * seconds, pitch: between(roll, 650, 2300), level: 0.3 * roll() ** 2 + 0.04, seconds: between(roll, 0.015, 0.045), rise: between(roll, 1.2, 1.7)});
};

const sea = (out, seconds) => {
	const roll = rolls(531);
	hush(out, seconds, {seed: 532, pitch: 240, level: 0.5, swell: 0.5});
	for (const [i, at] of beats(seconds + 2, roll, 2.6, 4.6).entries()) {
		air(out, {at: at - 1.6, length: 4.2, level: between(roll, 0.8, 1.3), seed: 533 + i, pitch: [[0, 380], [0.4, 1300], [0.6, 2300], [1, 900]], shape: [[0, 0], [0.4, 1], [0.6, 0.6], [1, 0]], q: 0.6});
		for (let k = 0; k < 16; k++) bubble(out, {at: at + roll() * 2, pitch: between(roll, 420, 1500), level: 0.16 * roll(), seconds: between(roll, 0.03, 0.07)});
	}
};

const fire = (out, seconds) => {
	const roll = rolls(541);
	hush(out, seconds, {seed: 542, pitch: 170, level: 0.8, swell: 0.5});
	for (const [i, at] of beats(seconds, roll, 0.04, 0.5).entries()) grains(out, {seed: 543 + i, at, length: between(roll, 0.01, 0.09), count: 1 + Math.floor(roll() * 5), level: between(roll, 0.5, 2.6), low: 1100, high: 5200, seconds: 0.004});
};

const town = (out, seconds) => {
	const roll = rolls(551);
	hush(out, seconds, {seed: 552, pitch: 230, level: 0.05});
	for (const [i, at] of beats(seconds, roll, 0.35, 1.1).entries()) mumble(out, {at, seed: 560 + i, level: between(roll, 0.2, 0.6)});
	for (const at of beats(seconds, roll, 2.4, 5)) BIRD[0](out, at, roll, 0.12);
};

const crowd = (out, seconds) => {
	const roll = rolls(571);
	for (const [i, at] of beats(seconds, roll, 0.08, 0.3).entries()) mumble(out, {at: at - 0.4, seed: 580 + i, level: between(roll, 0.2, 0.7)});
};

const wind = (out, seconds) => {
	const roll = rolls(591);
	hush(out, seconds, {seed: 592, pitch: 190, level: 0.8, swell: 0.6});
	hush(out, seconds, {seed: 593, pitch: wandering(seconds, 0.9, () => between(roll, 260, 720)), level: 1.1, swell: 0.85, q: 5});
};

const room = (out, seconds) => hush(out, seconds, {seed: 601, pitch: 150, level: 1, swell: 0.15});

const PLACES = {sea, birds, town, crowd, room, crickets, rain, fire, wind};

export const BED_NAMES = Object.keys(PLACES);

export const placeSound = (name, seconds) => {
	const out = silence(seconds);
	PLACES[name](out, seconds);
	return inRoom(out, {seconds: 0.4, wet: 0.3}).map((side) => side.subarray(0, out.length));
};
