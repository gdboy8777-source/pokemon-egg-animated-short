import {gainOf, RATE} from './audio.mjs';

export const QUIET_WORD = 9;
const AIM_UNDER = 4;
const MOST_LIFT = 15;
const NEIGHBOURS = 3;
const LONGEST_WORD = 0.6;
const RAMP = 0.02;
const STEP = Math.round(RATE * 0.01);
const WINDOW = 4;
const EDGE = 0.03;

const framePower = (samples) =>
	Float64Array.from({length: Math.floor(samples.length / STEP)}, (_, f) => {
		let sum = 0;
		for (let k = f * STEP; k < (f + 1) * STEP; k++) sum += samples[k] * samples[k];
		return sum / STEP;
	});

const spanOf = ({start, end}) => [start, Math.max(start + 0.06, Math.min(end, start + LONGEST_WORD))];

const levelsOf = (samples, words) => {
	const power = framePower(samples);
	return words.map((word) => {
		const [from, to] = spanOf(word).map((t) => Math.round(t * 100));
		const [first, last] = [Math.max(0, from + EDGE * 100), Math.min(power.length, to - EDGE * 100)];
		let loudest = 0;
		for (let f = first; f <= Math.max(first, last - WINDOW); f++) {
			let sum = 0;
			for (let k = f; k < Math.min(power.length, f + WINDOW); k++) sum += power[k];
			loudest = Math.max(loudest, sum / WINDOW);
		}
		return 10 * Math.log10(loudest + 1e-12);
	});
};

const median = (list) => {
	const sorted = [...list].sort((a, b) => a - b);
	const middle = Math.floor(sorted.length / 2);
	return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const underNeighbours = (levels) =>
	levels.map((level, i) => {
		const around = levels.filter((_, k) => k !== i && Math.abs(k - i) <= NEIGHBOURS);
		return around.length ? median(around) - level : 0;
	});

const raise = (samples, [from, to], decibels) => {
	const gain = gainOf(decibels);
	const [a, b] = [Math.max(0, Math.round((from - RAMP) * RATE)), Math.min(samples.length, Math.round((to + RAMP) * RATE))];
	const ramp = RAMP * RATE;
	for (let i = a; i < b; i++) {
		const edge = Math.min(1, (i - a) / ramp, (b - i) / ramp);
		samples[i] *= 1 + (gain - 1) * edge;
	}
};

export const liftQuietWords = (samples, words) => {
	const under = underNeighbours(levelsOf(samples, words));
	const lifted = [];
	words.forEach((word, i) => {
		if (under[i] <= QUIET_WORD) return;
		const by = Math.min(MOST_LIFT, under[i] - AIM_UNDER);
		raise(samples, [word.start, spanOf(word)[1]], by);
		lifted.push({text: word.text, at: word.start, under: Math.round(under[i] * 10) / 10, by: Math.round(by * 10) / 10});
	});
	return lifted;
};

export const quietWords = (samples, words) => {
	const under = underNeighbours(levelsOf(samples, words));
	return words.map((word, i) => ({...word, under: Math.round(under[i] * 10) / 10})).filter(({under: down}) => down > QUIET_WORD);
};
