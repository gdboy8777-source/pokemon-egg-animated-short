import {air, between, grains, inRoom, rolls, silence, throat} from './blocks.mjs';

const ROOM = {seconds: 0.3, wet: 0.12, dull: 0.6};

const haha = (out, {at, pitch, count, size, level, seed}) => {
	const roll = rolls(seed);
	const pace = between(roll, 0.165, 0.215);
	for (let i = 0; i < count; i++) {
		const fading = 1 - (i / count) * 0.65;
		const top = pitch * (1.35 - 0.5 * (i / count)) * between(roll, 0.94, 1.06);
		throat(out, {at: at + i * pace, length: pace * 0.95, seed: seed * 17 + i, level: level * fading, size, pitch: [[0, top * 0.92], [0.45, top * 1.1], [1, top * 0.8]], vowels: ['ah'], breath: [[0, 0.06], [0.2, 0.22], [0.42, 0.03], [0.8, 0.05], [1, 0.1]], voiced: [[0, 0], [0.22, 0], [0.4, 1], [0.8, 0.8], [1, 0]], shape: [[0, 0.2], [0.35, 1], [0.75, 0.75], [1, 0]]});
	}
	return out;
};

const laughter = () => {
	const out = silence(2.3);
	[[0, 290, 8, 1.14, 1], [0.13, 175, 8, 0.98, 0.75], [0.3, 400, 6, 1.26, 0.5], [0.5, 235, 6, 1.08, 0.4], [0.66, 350, 6, 1.2, 0.35]].forEach(([at, pitch, count, size, level], i) => haha(out, {at, pitch, count, size, level, seed: 310 + i}));
	return inRoom(out, ROOM);
};

const giggle = () => inRoom(haha(haha(silence(1.5), {at: 0, pitch: 430, count: 6, size: 1.28, level: 1, seed: 321}), {at: 0.24, pitch: 510, count: 5, size: 1.32, level: 0.7, seed: 322}), ROOM);

const gasp = () => {
	const roll = rolls(331);
	const out = silence(0.95);
	for (let i = 0; i < 7; i++) {
		const size = between(roll, 0.95, 1.28);
		const at = roll() * 0.05;
		throat(out, {at, length: 0.36, seed: 340 + i, level: 1.1, size, pitch: 200, vowels: ['uh', 'ah'], breath: [[0, 0.1], [0.7, 0.75], [1, 0.25]], voiced: 0, shape: [[0, 0.1], [0.75, 1], [1, 0]]});
		const pitch = between(roll, 270, 460);
		if (i < 5) throat(out, {at: at + 0.36, length: 0.3, seed: 350 + i, level: 0.8, size, pitch: [[0, pitch], [0.3, pitch * 1.3], [1, pitch * 0.85]], vowels: ['ah'], breath: 0.1, shape: [[0, 0], [0.1, 1], [0.5, 0.6], [1, 0]]});
	}
	return inRoom(out, ROOM);
};

const cheer = () => {
	const roll = rolls(361);
	const out = silence(2.8);
	for (let i = 0; i < 22; i++) {
		const woo = i % 3 === 0;
		const pitch = between(roll, 150, 330) * (woo ? 1.5 : 1);
		const size = pitch > 260 ? 1.24 : pitch > 200 ? 1.12 : 1;
		throat(out, {at: roll() ** 1.6 * 1.3, length: between(roll, 0.55, 1.25), seed: 370 + i, level: between(roll, 0.35, 1), size, pitch: woo ? [[0, pitch * 0.8], [0.35, pitch * 1.7], [1, pitch * 1.2]] : [[0, pitch], [0.25, pitch * 1.4], [1, pitch * 0.9]], vowels: woo ? ['oo'] : ['eh', 'ah'], breath: 0.08, shape: [[0, 0], [0.1, 1], [0.6, 0.85], [1, 0]]});
	}
	for (let person = 0; person < 9; person++) {
		const pace = between(roll, 0.17, 0.25);
		const own = between(roll, 950, 1900);
		const level = between(roll, 0.6, 1.3);
		for (let at = 0.25 + roll() * 0.3; at < 2.4; at += pace * between(roll, 0.93, 1.07)) air(out, {at, length: 0.022, level: level * Math.min(1, 2.6 - at), seed: Math.round(at * 1000) + person, pitch: own, shape: [[0, 1], [0.2, 0.6], [1, 0]], q: 1.3});
	}
	return inRoom(out, {seconds: 0.6, wet: 0.24, dull: 0.55});
};

const scream = () => {
	const out = silence(1.25);
	[[0, 640, 1.26, 1], [0.07, 520, 1.16, 0.8], [0.14, 760, 1.3, 0.7], [0.11, 330, 1, 0.8]].forEach(([at, pitch, size, level], i) => throat(out, {at, length: 0.95 - at, seed: 380 + i, level, size, rough: 0.12, pitch: [[0, pitch * 0.75], [0.15, pitch * 1.15], [0.7, pitch * 1.05], [1, pitch * 0.7]], vowels: ['ah'], breath: 0.12, shape: [[0, 0], [0.08, 1], [0.7, 0.9], [1, 0]]}));
	return inRoom(out, {seconds: 0.7, wet: 0.28, dull: 0.5});
};

const sigh = () => inRoom(throat(silence(0.8), {length: 0.75, seed: 391, level: 1, size: 1.12, pitch: [[0, 300], [1, 180]], vowels: ['ah', 'oh'], breath: [[0, 0.2], [1, 0.5]], voiced: [[0, 0.9], [1, 0.2]], shape: [[0, 0], [0.2, 1], [1, 0]]}), ROOM);

const clapping = () => {
	const out = silence(2.4);
	const roll = rolls(401);
	for (let person = 0; person < 14; person++) {
		const pace = between(roll, 0.17, 0.26);
		const own = between(roll, 850, 2100);
		for (let at = roll() * 0.3; at < 2.1; at += pace * between(roll, 0.93, 1.07)) air(out, {at, length: 0.024, level: between(roll, 0.6, 1.2) * Math.min(1, 2.3 - at), seed: Math.round(at * 1000) + person * 7, pitch: own, shape: [[0, 1], [0.2, 0.6], [1, 0]], q: 1.2});
	}
	return inRoom(out, {seconds: 0.5, wet: 0.22});
};

export const mumble = (out, {at, seed, level}) => {
	const roll = rolls(seed);
	const pitch = between(roll, 100, 230);
	const sounds = ['uh', 'eh', 'oh', 'ah', 'oo'];
	let when = at;
	for (let i = 0, count = 4 + Math.floor(roll() * 6); i < count; i++) {
		const length = between(roll, 0.1, 0.2);
		throat(out, {at: when, length, seed: seed * 13 + i, level: level * between(roll, 0.5, 1), size: pitch > 170 ? 1.15 : 1, pitch: [[0, pitch * between(roll, 0.9, 1.15)], [1, pitch * between(roll, 0.8, 1.05)]], vowels: [sounds[Math.floor(roll() * 5)], sounds[Math.floor(roll() * 5)]], breath: 0.06, shape: [[0, 0], [0.25, 1], [0.7, 0.8], [1, 0]]});
		if (roll() < 0.4) grains(out, {seed: seed * 7 + i, at: when + length, length: 0.05, count: 10, level: level * 0.1, low: 3000, high: 6000});
		when += length + roll() * 0.05;
	}
	return out;
};

export const PEOPLE = {laughter, giggle, gasp, cheer, scream, sigh, clapping};
