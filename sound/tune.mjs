import {RATE} from './audio.mjs';
import {air, inRoom, rolls, silence, strike, tone} from './blocks.mjs';

const BEAT = 60 / 96;
const BARS = 8;
export const TUNE_SECONDS = BARS * 4 * BEAT;

const pitchOf = (note) => 440 * 2 ** ((note - 69) / 12);

const OPENING = [[0, 72, 0.9], [1, 77, 0.6], [1.67, 79, 0.3], [2, 81, 1.5], [4, 79, 0.6], [4.67, 77, 0.3], [5, 74, 1.4], [6.67, 77, 0.3], [7, 79, 0.9], [8, 82, 0.9], [9, 81, 0.6], [9.67, 79, 0.3], [10, 77, 0.6], [10.67, 74, 0.3], [11, 77, 0.9]];
const QUESTION = [[12, 79, 1.8], [14, 76, 0.6], [14.67, 79, 0.3], [15, 72, 0.6]];
const ANSWER = [[12, 81, 0.6], [12.67, 79, 0.3], [13, 76, 0.6], [13.67, 79, 0.3], [14, 77, 1.7]];
const LEAD = [...OPENING, ...QUESTION, ...[...OPENING, ...ANSWER].map(([at, note, beats]) => [at + 16, note, beats])];

const CHORDS = [[41, [65, 69, 72]], [38, [65, 69, 74]], [46, [65, 70, 74]], [36, [64, 67, 72]]];
const PLUCKS = [[0.67, 0], [1.67, 1], [2.67, 2], [3, 1], [3.33, 2], [3.67, 0]];

const whistled = (out, at, note, seconds, from) => {
	const pitch = pitchOf(note);
	const shape = [[0, 0], [0.04 / seconds, 1], [Math.max(0.5, 1 - 0.09 / seconds), 0.72], [1, 0]];
	tone(out, {at, length: seconds, level: 0.5, pitch: [[0, from], [Math.min(0.3, 0.03 / seconds), pitch], [1, pitch]], shape, warm: 0.16, wobble: 0.006, rate: 5.2});
	air(out, {at, length: seconds, level: 0.05, seed: note, pitch, shape, q: 6});
	tone(out, {at, length: 0.5, level: 0.1, pitch: pitch * 2, decay: 7, attack: 0.004});
};

const plucked = (out, at, note, level, seed) => {
	const size = Math.round(RATE / pitchOf(note));
	const roll = rolls(seed);
	const line = Float32Array.from({length: size}, () => roll() * 2 - 1);
	for (let pass = 0; pass < 3; pass++) for (let i = 0; i < size; i++) line[i] = (line[i] + line[(i + 1) % size]) / 2;
	const first = Math.round(at * RATE);
	for (let i = 0; i < RATE * 0.7 && first + i < out.length; i++) {
		const k = i % size;
		out[first + i] += line[k] * level * Math.min(1, i / 40);
		line[k] = (line[k] + line[(k + 1) % size]) * 0.4965;
	}
};

const wrapped = (sides) => {
	const length = Math.round(TUNE_SECONDS * RATE);
	return sides.map((side) => {
		const out = side.slice(0, length);
		for (let i = length; i < side.length; i++) out[i - length] += side[i];
		return out;
	});
};

export const defaultTune = () => {
	const [lead, low] = [silence(TUNE_SECONDS + 1), silence(TUNE_SECONDS + 1)];
	LEAD.forEach(([at, note, beats], i) => whistled(lead, at * BEAT, note, beats * BEAT, pitchOf(i ? LEAD[i - 1][1] : note) * 0.3 + pitchOf(note) * 0.7));
	for (let bar = 0; bar < BARS; bar++) {
		const [root, chord] = CHORDS[bar % 4];
		const start = bar * 4;
		PLUCKS.forEach(([beat, step], i) => plucked(low, (start + beat) * BEAT, chord[step], i > 2 ? 1.5 : 1.05, bar * 10 + i));
		for (const [beat, level] of [[0, 1], [2, 0.8], [3.67, 0.45]]) tone(low, {at: (start + beat) * BEAT, length: 0.5, level: 0.42 * level, pitch: pitchOf(root), decay: 4, attack: 0.03, warm: 0.7});
		for (const beat of [1, 3]) strike(low, {at: (start + beat) * BEAT, level: 0.1, modes: [[980, 1, 0.012], [1600, 0.5, 0.007]], seed: 7, noise: 0.3});
	}
	const [high, deep] = [inRoom(lead, {seconds: 0.9, wet: 0.3, dull: 0.45}), inRoom(low, {seconds: 0.5, wet: 0.16})];
	return wrapped(high.map((side, c) => side.map((v, i) => v * [0.95, 0.8][c] + (deep[c][i] ?? 0) * [0.85, 1][c])));
};
