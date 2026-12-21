import {RATE} from './audio.mjs';

const TAU = Math.PI * 2;

export const rolls = (seed) => {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
};

export const between = (roll, low, high) => low + roll() * (high - low);
export const silence = (seconds) => new Float32Array(Math.round(seconds * RATE));

const along = (points, u, mix) => {
	if (typeof points === 'number') return points;
	const i = Math.max(0, points.findLastIndex(([at]) => u >= at));
	const [a, b] = [points[i], points[i + 1]];
	return b ? mix(a[1], b[1], (u - a[0]) / (b[0] - a[0])) : a[1];
};
const inPitch = (a, b, w) => a * (b / a) ** w;
const inLevel = (a, b, w) => a + (b - a) * w * w * (3 - 2 * w);

export const pitchAt = (points, u) => along(points, u, inPitch);
export const levelAt = (points, u) => along(points, u, inLevel);
export const struck = (u, decay = 5, attack = 0.01) => Math.min(1, u / attack) * Math.exp(-Math.max(0, u - attack) * decay) * Math.min(1, (1 - u) * 20);

export const bandpass = () => {
	let [one, two] = [0, 0];
	return (input, f, q) => {
		const g = Math.tan((Math.PI * Math.min(f, RATE * 0.45)) / RATE);
		const k = 1 / q;
		const a1 = 1 / (1 + g * (g + k));
		const rest = input - two;
		const band = a1 * one + g * a1 * rest;
		const low = two + g * band;
		one = 2 * band - one;
		two = 2 * low - two;
		return {band: band * k, low, high: input - k * band - low};
	};
};

export const layer = (out, {at = 0, length, level = 1}, make) => {
	const first = Math.round(at * RATE);
	const count = Math.round(length * RATE);
	for (let i = 0; i < count; i++) {
		const value = make(i / count, i / RATE);
		if (first + i >= 0 && first + i < out.length) out[first + i] += value * level;
	}
	return out;
};

export const air = (out, {seed, pitch, shape, q = 1.5, flutter = 0, ...when}) => {
	const roll = rolls(seed);
	const filter = bandpass();
	return layer(out, when, (u, s) => filter(roll() * 2 - 1, pitchAt(pitch, u), q).band * levelAt(shape, u) * (1 - flutter * (0.5 + 0.5 * Math.sin(TAU * 62 * s))) * 3);
};

export const tone = (out, {pitch, shape, decay, attack, warm = 0, wobble = 0, rate = 6, ...when}) => {
	let phase = 0;
	return layer(out, when, (u, s) => {
		phase += (pitchAt(pitch, u) * (1 + wobble * Math.sin(TAU * rate * s)) * TAU) / RATE;
		return (Math.sin(phase) + warm * (0.5 * Math.sin(phase * 2) + 0.28 * Math.sin(phase * 3))) * (shape ? levelAt(shape, u) : struck(u, decay, attack));
	});
};

export const strike = (out, {at = 0, level = 1, modes, seed = 1, noise = 0.3}) => {
	for (const [pitch, strength, seconds] of modes) tone(out, {at, length: seconds * 5, level: level * strength, pitch, decay: 5, attack: 0.0005 / (seconds * 5) + 0.0005});
	if (noise) air(out, {at, length: 0.012, level: level * noise, seed, pitch: modes[modes.length - 1][0] * 1.6, shape: [[0, 1], [1, 0]], q: 0.7});
	return out;
};

export const bubble = (out, {at, pitch, level = 1, seconds = 0.05, rise = 1.5}) => tone(out, {at, length: seconds, level, pitch: [[0, pitch], [1, pitch * rise]], decay: 4.5, attack: 0.03});

export const grains = (out, {seed, at = 0, length, level = 1, count, low, high, shape = 1, seconds = 0.006, q = 1.6}) => {
	const roll = rolls(seed);
	for (let i = 0; i < count; i++) {
		const u = roll();
		air(out, {at: at + u * length, length: seconds * between(roll, 0.5, 1.6), level: level * levelAt(shape, u) * between(roll, 0.2, 1) ** 2, seed: seed * 31 + i, pitch: pitchAt([[0, low], [1, high]], roll()), shape: [[0, 1], [1, 0]], q});
	}
	return out;
};

const VOWELS = {
	ah: [800, 1250, 2700, 3500],
	eh: [580, 1850, 2600, 3600],
	oo: [360, 850, 2450, 3400],
	oh: [520, 950, 2550, 3450],
	uh: [640, 1150, 2550, 3450],
};

const resonator = () => {
	let [y1, y2] = [0, 0];
	return (x, f, width) => {
		const r = Math.exp((-Math.PI * width) / RATE);
		const b = 2 * r * Math.cos((TAU * Math.min(f, RATE * 0.45)) / RATE);
		const y = (1 - b + r * r) * x + b * y1 - r * r * y2;
		[y2, y1] = [y1, y];
		return y;
	};
};

export const throat = (out, {seed, pitch, vowels, shape, breath = 0.1, voiced = 1, size = 1, rough = 0.02, ...when}) => {
	const roll = rolls(seed);
	const filters = [0, 1, 2, 3].map(resonator);
	const [from, to] = [VOWELS[vowels[0]], VOWELS[vowels[vowels.length - 1]]];
	let phase = roll();
	let drift = 0;
	let before = 0;
	let inside = 0;
	return layer(out, when, (u, s) => {
		drift += ((roll() - 0.5) * rough - drift) * 0.004;
		const f = pitchAt(pitch, u) * (1 + drift * 8 + 0.018 * Math.sin(TAU * 5.4 * s + seed));
		phase = (phase + f / RATE) % 1;
		const flow = phase < 0.4 ? 0.5 - 0.5 * Math.cos((Math.PI * phase) / 0.4) : phase < 0.56 ? Math.cos((Math.PI * (phase - 0.4)) / 0.32) : 0;
		const push = (flow - before) * (RATE / f / 12) * levelAt(voiced, u);
		before = flow;
		let value = push + (roll() * 2 - 1) * levelAt(breath, u);
		filters.forEach((filter, k) => {
			value = filter(value, inPitch(from[k], to[k], u) * size, [90, 110, 170, 260][k]);
		});
		const outside = value - inside * 0.93;
		inside = value;
		return outside * 2.4 * levelAt(shape, u);
	});
};

export const driven = (samples, amount) => samples.map((v) => Math.tanh(v * amount) / Math.tanh(amount));

const combs = [1557, 1617, 1491, 1422, 1277, 1356];
const passes = [225, 556, 441];

const echoed = (samples, seconds, shift, dull) => {
	const out = new Float32Array(samples.length);
	for (const length of combs) {
		const size = length + shift;
		const line = new Float32Array(size);
		const keep = 10 ** ((-3 * size) / (seconds * RATE));
		let soft = 0;
		for (let i = 0; i < samples.length; i++) {
			const back = line[i % size];
			soft += (back - soft) * dull;
			line[i % size] = samples[i] + soft * keep;
			out[i] += back / combs.length;
		}
	}
	for (const length of passes) {
		const size = length + shift;
		const line = new Float32Array(size);
		for (let i = 0; i < out.length; i++) {
			const back = line[i % size];
			line[i % size] = out[i] + back * 0.5;
			out[i] = back - out[i];
		}
	}
	return out;
};

export const inRoom = (samples, {seconds = 0.35, wet = 0.2, dull = 0.6} = {}) => {
	const padded = new Float32Array(samples.length + Math.round(seconds * RATE));
	padded.set(samples);
	return [0, 23].map((shift) => {
		const room = echoed(padded, seconds, shift, dull);
		const end = Math.round(RATE * 0.05);
		return padded.map((v, i) => (v + room[i] * wet * 2.2) * Math.min(1, (padded.length - i) / end));
	});
};

export const passing = ([left, right], from, to) => [left, right].map((side, c) => side.map((v, i) => v * Math.sqrt(1 + (c ? 1 : -1) * (from + (to - from) * Math.min(1, i / side.length)) * 0.8)));
