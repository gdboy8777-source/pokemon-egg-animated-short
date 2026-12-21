import {RATE} from './audio.mjs';

const SIZE = 2048;
const HOP = 1024;
const EDGES = [40, 100, 200, 300, 400, 510, 630, 770, 920, 1080, 1270, 1480, 1720, 2000, 2320, 2700, 3150, 3700, 4400, 5300, 6400, 7700, 9500, 12000, 15500];
const BANDS = EDGES.length - 1;
const FLOOR = 10 ** (-72 / 10);
const CURVE = 0.23;
const SPREAD = {up: 10 ** (-1.2), down: 10 ** (-2.5)};

const WINDOW = Float64Array.from({length: SIZE}, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE));
const WINDOW_POWER = WINDOW.reduce((sum, v) => sum + v * v, 0);
const BAND_OF = Int8Array.from({length: SIZE / 2}, (_, k) => {
	const f = (k * RATE) / SIZE;
	return f < EDGES[0] ? -1 : EDGES.findIndex((edge, b) => b < BANDS && f >= edge && f < EDGES[b + 1]);
});
const EAR = EDGES.slice(0, -1).map((edge, b) => {
	const f = Math.sqrt(edge * EDGES[b + 1]) / 1000;
	return 10 ** (-(3.64 * f ** -0.8 - 6.5 * Math.exp(-0.6 * (f - 3.3) ** 2) + 0.001 * f ** 4 - 3.4) / 10);
});

const TURN = Array.from({length: SIZE / 2}, (_, k) => [Math.cos((2 * Math.PI * k) / SIZE), -Math.sin((2 * Math.PI * k) / SIZE)]);
const ORDER = Uint16Array.from({length: SIZE}, (_, i) => {
	let out = 0;
	for (let bit = 1, left = SIZE >> 1; left; bit <<= 1, left >>= 1) if (i & bit) out |= left;
	return out;
});

const spectrum = (re, im) => {
	for (let span = 2; span <= SIZE; span <<= 1) {
		const [half, step] = [span >> 1, SIZE / span];
		for (let start = 0; start < SIZE; start += span) {
			for (let k = 0; k < half; k++) {
				const [c, s] = TURN[k * step];
				const [a, b] = [start + k, start + k + half];
				const x = re[b] * c - im[b] * s;
				const y = re[b] * s + im[b] * c;
				re[b] = re[a] - x;
				im[b] = im[a] - y;
				re[a] += x;
				im[a] += y;
			}
		}
	}
};

const bandsAt = (samples, start) => {
	const re = new Float64Array(SIZE);
	const im = new Float64Array(SIZE);
	for (let i = 0; i < SIZE; i++) re[ORDER[i]] = (samples[start + i] ?? 0) * WINDOW[i];
	spectrum(re, im);
	const out = new Float64Array(BANDS);
	for (let k = 1; k < SIZE / 2; k++) if (BAND_OF[k] >= 0) out[BAND_OF[k]] += (2 * (re[k] * re[k] + im[k] * im[k])) / (WINDOW_POWER * SIZE);
	return out.map((v, b) => v * EAR[b]);
};

const HEAD = 512;

export const framesOf = (samples, from, count) => Array.from({length: count}, (_, i) => bandsAt(samples, from - HEAD + i * HOP));
export const frameCount = (length) => Math.ceil((length + HEAD) / HOP);

const spreadOut = (bands) => bands.map((own, b) => own + (b ? bands[b - 1] * SPREAD.up : 0) + (b > 1 ? bands[b - 2] * SPREAD.up ** 2 : 0) + (b < BANDS - 1 ? bands[b + 1] * SPREAD.down : 0));

const HISS_FROM = EDGES.indexOf(2700);

export const loudnessOver = (own, rest, gain = 1, bands = BANDS) => {
	const cover = spreadOut(rest);
	let sum = 0;
	for (let b = 0; b < bands; b++) {
		const under = cover[b] + FLOOR;
		sum += (own[b] * gain * gain + under) ** CURVE - under ** CURVE;
	}
	return sum;
};

const QUIET = new Float64Array(BANDS);

const loudestThree = (list) => [...list].sort((a, b) => b - a).slice(0, 3).reduce((sum, v) => sum + v, 0) / 3;

export const heardOver = (own, rest, voiceLoudness, gain = 1) => {
	const list = own.map((bands, i) => loudnessOver(bands, rest[i], gain) / voiceLoudness);
	return {share: loudestThree(list), lasting: list.reduce((sum, v) => sum + v, 0)};
};

export const heardShare = (own, rest, voiceLoudness, gain = 1) => heardOver(own, rest, voiceLoudness, gain).share;

export const bodyShare = (own, rest, voiceLoudness, gain = 1) => loudestThree(own.map((bands, i) => loudnessOver(bands, rest[i], gain, HISS_FROM))) / voiceLoudness;

const PITCH_WINDOW = 2400;
const LAGS = [24, 1000];

export const ringing = (samples) => {
	const power = (start) => {
		let sum = 0;
		for (let k = start; k < start + PITCH_WINDOW; k++) sum += (samples[k] ?? 0) ** 2;
		return sum;
	};
	const starts = Array.from({length: Math.max(1, Math.floor((samples.length - PITCH_WINDOW * 2) / 600) + 1)}, (_, i) => i * 600);
	const from = starts.reduce((best, start) => (power(start) > power(best) ? start : best), 0);
	let most = 0;
	for (let lag = LAGS[0]; lag < LAGS[1]; lag++) {
		let [both, one, two] = [0, 0, 0];
		for (let k = from; k < from + PITCH_WINDOW; k += 2) {
			const [a, b] = [samples[k] ?? 0, samples[k + lag] ?? 0];
			both += a * b;
			one += a * a;
			two += b * b;
		}
		most = Math.max(most, both / Math.sqrt(one * two + 1e-12));
	}
	return most;
};

export const stretchesWithout = (own, rest, voiceLoudness, least) => {
	const hidden = own.map((bands, i) => loudnessOver(bands, rest[i]) / voiceLoudness <= least);
	const out = [];
	hidden.forEach((each, i) => {
		const last = out[out.length - 1];
		if (!each) return;
		if (last && last.to === i) last.to = i + 1;
		else out.push({from: i, to: i + 1});
	});
	return out.map(({from, to}) => ({from: (from * HOP) / RATE, to: (to * HOP) / RATE}));
};

export const typicalLoudness = (samples) => {
	const list = framesOf(samples, 0, Math.floor(samples.length / HOP)).map((bands) => loudnessOver(bands, QUIET)).sort((a, b) => b - a);
	return list[Math.floor(list.length * 0.3)] || 1;
};
