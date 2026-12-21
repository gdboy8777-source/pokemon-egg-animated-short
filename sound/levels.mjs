import {bodyShare, frameCount, framesOf, heardOver, heardShare, loudnessOver, ringing, stretchesWithout} from './heard.mjs';

const GOALS = {hit: 0.85, thunder: 0.75, boom: 0.75, cheer: 0.6, scream: 0.6, gasp: 0.55, laughter: 0.5, dive: 0.42, swoop: 0.4, whoosh: 0.4, chime: 0.4, shimmer: 0.36, twinkle: 0.36, splash: 0.5, take: 0.28, thud: 0.35, fall: 0.5};
const USUAL = 0.32;
const STEP = 0.24;
const goalOf = (name) => GOALS[name] ?? (name.startsWith('step') ? STEP : USUAL);

export const HEARD = {share: 0.16, kept: 0.55, plain: 0.4, together: 0.08, lasting: 1.5, body: 0.1, overTune: 0.53};
const AIM_KEPT = 0.6;
const AIM_PLAIN = 0.46;
const AIM = {lasting: 1.75, body: 0.125, overTune: 0.62};
const CLEAN = 0.7;
const PITCHED = {voice: 0.5, bell: 0.9};
const LOUDEST = {long: 1.05, brief: 1.6, hit: 1.3};
const BRIEF_FRAMES = 9;

const MOST = 400;
const decibels = (gain) => 20 * Math.log10(gain);

const between = (low, high, enough) => {
	let [from, to] = [low, high];
	if (!enough(to)) return to;
	for (let i = 0; i < 18; i++) {
		const middle = (from + to) / 2;
		if (enough(middle)) to = middle;
		else from = middle;
	}
	return to;
};

const gainOf = (db) => 10 ** (db / 20);

const isBrief = ({frames, quiet}) => {
	const loud = frames.map((bands, i) => loudnessOver(bands, quiet[i], 0.2));
	const top = Math.max(...loud);
	return loud.filter((v) => v > top / 2).length <= BRIEF_FRAMES;
};

const tuneAt = ({frames, quiet, start, rings}, tune, voiceLoudness) => (tune && rings > PITCHED.bell ? heardShare(framesOf(tune, start, frames.length), quiet, voiceLoudness) : 0);

const measured = (placed, mix, voiceLoudness, tune) => {
	const {frames, quiet, samples, start, gain} = placed;
	const rest = new Float32Array(Math.min(samples.length, frames.length * 1024 + 2048));
	for (let i = 0; i < rest.length; i++) rest[i] = (mix[start + i] ?? 0) - samples[i] * gain;
	const others = framesOf(rest, 0, frames.length);
	const share = (by) => heardShare(frames, others, voiceLoudness, by);
	const alone = (by) => heardShare(frames, quiet, voiceLoudness, by);
	const beside = tuneAt(placed, tune, voiceLoudness);
	const likeSpeech = placed.rings < PITCHED.voice && isBrief(placed);
	const tells = (by) => ({
		lasting: share(by) >= CLEAN * alone(by) ? null : heardOver(frames, others, voiceLoudness, by).lasting,
		body: likeSpeech ? bodyShare(frames, others, voiceLoudness, by) : null,
		overTune: beside ? share(by) / beside : null,
	});
	return {share, alone, tells};
};

const reaches = (tells, marks) => Object.entries(marks).every(([name, least]) => tells[name] === null || tells[name] >= least);

export const addInto = (mix, {samples, start}, by) => {
	for (let i = Math.max(0, -start); i < samples.length && start + i < mix.length; i++) mix[start + i] += samples[i] * by;
};

const ready = (placed) => {
	const count = Math.min(MOST, frameCount(placed.samples.length));
	placed.rings ??= ringing(placed.samples);
	Object.assign(placed, {frames: framesOf(placed.samples, 0, count), quiet: Array.from({length: count}, () => new Float64Array(24))});
};

export const setLevels = (list, mix, voiceLoudness, tune) => {
	for (const placed of list) {
		placed.softened ??= 1;
		if (placed.gain) addInto(mix, placed, -placed.gain);
		ready(placed);
		placed.gain = 0;
	}
	for (let pass = 0; pass < 4; pass++) {
		for (const placed of list) {
			const {share, alone, tells} = measured(placed, mix, voiceLoudness, tune);
			const roof = between(-60, 12, (db) => alone(gainOf(db)) >= LOUDEST[placed.name === 'hit' ? 'hit' : isBrief(placed) ? 'brief' : 'long'] * placed.softened);
			const enough = (db) => {
				const through = share(gainOf(db));
				const clear = through >= Math.max(goalOf(placed.name), AIM_PLAIN) || (through >= goalOf(placed.name) && through >= AIM_KEPT * alone(gainOf(db)));
				return clear && reaches(tells(gainOf(db)), AIM);
			};
			const gain = gainOf(between(-60, roof, enough) + placed.level);
			addInto(mix, placed, gain - placed.gain);
			placed.gain = gain;
		}
	}
	return list;
};

const WHY = {lasting: 'over too soon', body: 'taken for speech', overTune: 'lost in the tune'};
const hundredth = (v) => (v === null ? null : Math.round(v * 100) / 100);

export const hearing = (list, mix, voiceLoudness, tune) => {
	const rows = list.map((placed) => {
		if (!placed.frames) ready(placed);
		const {share, alone, tells} = measured(placed, mix, voiceLoudness, tune);
		const [through, whole] = [share(placed.gain), alone(placed.gain)];
		return {placed, share: through, whole, kept: through / Math.max(whole, 1e-6), tells: tells(placed.gain)};
	});
	return rows.map((row) => {
		const partner = rows.find((other) => other !== row && other.whole > row.whole && Math.abs(other.placed.at - row.placed.at) < HEARD.together);
		const swallowed = partner && row.kept < HEARD.kept ? partner.placed.name : null;
		const through = row.share >= HEARD.share && (row.kept >= HEARD.kept || row.share >= HEARD.plain) && !swallowed;
		const lost = through ? (Object.keys(WHY).find((name) => row.tells[name] !== null && row.tells[name] < HEARD[name]) ?? null) : null;
		const heard = through && !lost;
		const {lasting, body, overTune} = row.tells;
		return {placed: row.placed, at: row.placed.at, name: row.placed.name, shot: row.placed.shot, why: row.placed.why, decibels: Math.round(decibels(Math.max(row.placed.gain, 1e-6)) * 10) / 10, share: Math.round(row.share * 1000) / 1000, kept: Math.round(row.kept * 100) / 100, lasting: hundredth(lasting), body: hundredth(body), over_the_tune: hundredth(overTune), heard, swallowed, lost: lost && WHY[lost]};
	});
};

const TUNE_LEAST = 0.08;
export const TUNE_AWAY = {fault: 0.9, aim: 0.7};

export const tuneGaps = (tune, rest, voiceLoudness, most = TUNE_AWAY.fault) => {
	const count = Math.floor(tune.length / 1024);
	return stretchesWithout(framesOf(tune, 512, count), framesOf(rest, 512, count), voiceLoudness, TUNE_LEAST).filter(({from, to}) => to - from > most);
};

export const WORD_KEPT = 0.3;

export const coveredWords = (words, voice, rest) =>
	words.flatMap(({text, start, end}) => {
		const from = Math.round(start * 48000);
		const count = Math.max(2, Math.round(((Math.min(end, start + 0.5) - start) * 48000) / 1024));
		const spoken = framesOf(voice, from, count);
		const others = framesOf(rest, from, count);
		const silent = new Float64Array(24);
		const sum = (make) => spoken.reduce((total, bands, i) => total + make(bands, i), 0);
		const kept = sum((bands, i) => loudnessOver(bands, others[i])) / Math.max(1e-6, sum((bands) => loudnessOver(bands, silent)));
		return kept < WORD_KEPT ? [{text, at: start, end, kept: Math.round(kept * 100) / 100}] : [];
	});
