import {air, between, bubble, driven, grains, inRoom, rolls, silence, strike, tone} from './blocks.mjs';

const stoneStep = (take) => {
	const out = silence(0.26);
	const lift = 1 + (take % 3) * 0.07;
	for (const [at, level] of [[0, 1], [0.085 + (take % 2) * 0.015, 0.55]]) {
		strike(out, {at, level: level * 0.9, modes: [[190 * lift, 1, 0.016], [640 * lift, 0.5, 0.007], [1750 * lift, 0.5, 0.0035], [2900 * lift, 0.35, 0.0025]], seed: 11 + take, noise: 0.7});
		grains(out, {seed: 21 + take, at, length: 0.05, count: 9, level: level * 0.5, low: 1800, high: 5200, seconds: 0.004});
	}
	return inRoom(out, {seconds: 0.2, wet: 0.18});
};

const woodStep = (take) => {
	const out = silence(0.3);
	const lift = 1 + (take % 3) * 0.06;
	for (const [at, level] of [[0, 1], [0.09, 0.5]]) strike(out, {at, level, modes: [[118 * lift, 1, 0.034], [236 * lift, 0.8, 0.026], [410 * lift, 0.5, 0.017], [770 * lift, 0.3, 0.009], [1500 * lift, 0.16, 0.004]], seed: 31 + take, noise: 0.25});
	return inRoom(out, {seconds: 0.18, wet: 0.16});
};

const softStep = ({low, high, count, seconds, body}) => (take) => {
	const out = silence(0.3);
	grains(out, {seed: 41 + take, length: 0.11, count, level: 1.2, low, high, seconds, shape: [[0, 0.5], [0.3, 1], [1, 0]]});
	grains(out, {seed: 51 + take, at: 0.12, length: 0.1, count: Math.round(count * 0.7), level: 0.8, low, high, seconds, shape: [[0, 0.6], [0.4, 1], [1, 0]]});
	tone(out, {length: 0.07, level: body, pitch: [[0, 120], [1, 65]], decay: 4, attack: 0.05, warm: 0.4});
	return inRoom(out, {seconds: 0.08, wet: 0.06});
};

export const wetOver = ([left, right], take) => {
	const out = silence(0.34);
	const roll = rolls(61 + take);
	air(out, {length: 0.14, level: 0.9, seed: 62 + take, pitch: [[0, 1500], [0.4, 3600], [1, 2400]], shape: [[0, 0.3], [0.2, 1], [1, 0]], q: 0.8});
	for (let i = 0; i < 7; i++) bubble(out, {at: 0.02 + roll() * 0.18, pitch: between(roll, 700, 1900), level: 0.35 * roll(), seconds: 0.03});
	const wet = inRoom(out, {seconds: 0.12, wet: 0.1});
	return wet.map((side, c) => side.map((v, i) => v + ((c ? right : left)[i] ?? 0)));
};

export const stompOver = ([left, right], take) => {
	const out = silence(0.42);
	const deep = [1, 0.94, 1.06, 0.98][take % 4];
	tone(out, {length: 0.26, level: 1.5, pitch: [[0, 230 * deep], [0.25, 105 * deep], [1, 58]], decay: 4.5, attack: 0.006, warm: 0.7});
	air(out, {length: 0.08, level: 1.3, seed: 91 + take, pitch: [[0, 2600], [1, 600]], shape: [[0, 1], [1, 0]], q: 0.8});
	strike(out, {at: 0.012, level: 0.3, modes: [[640 * deep, 1, 0.05], [1130 * deep, 0.6, 0.035], [1870 * deep, 0.35, 0.022]], seed: 95 + take, noise: 0.4});
	const iron = inRoom(out, {seconds: 0.16, wet: 0.14});
	return iron.map((side, c) => side.map((v, i) => v + 0.5 * ((c ? right : left)[i] ?? 0)));
};

const lift = () => {
	const out = silence(0.85);
	const swell = [[0, 0], [0.5, 1], [0.75, 0.6], [1, 0]];
	air(out, {length: 0.8, level: 1.9, seed: 301, pitch: [[0, 320], [0.6, 1700], [1, 2900]], shape: swell, q: 1.7});
	tone(out, {length: 0.8, level: 0.55, pitch: [[0, 170], [0.6, 520], [1, 760]], shape: swell, warm: 0.5, wobble: 0.02, rate: 7});
	return inRoom(out, {seconds: 0.4, wet: 0.25});
};

const fall = () => {
	const out = silence(0.5);
	tone(out, {length: 0.22, level: 1.3, pitch: [[0, 165], [0.3, 82], [1, 48]], decay: 4.5, attack: 0.01, warm: 0.6});
	air(out, {length: 0.07, level: 1.4, seed: 71, pitch: [[0, 2200], [1, 500]], shape: [[0, 1], [1, 0]], q: 0.7});
	tone(out, {at: 0.11, length: 0.14, level: 0.6, pitch: [[0, 140], [1, 60]], decay: 4.5, attack: 0.02, warm: 0.5});
	grains(out, {seed: 72, at: 0.09, length: 0.2, count: 26, level: 0.5, low: 900, high: 3600, shape: [[0, 1], [1, 0]]});
	return inRoom(driven(out, 1.5), {seconds: 0.2, wet: 0.18});
};

const take = () => {
	const out = silence(0.4);
	for (const [at, length, level] of [[0, 0.13, 0.7], [0.15, 0.1, 0.9]]) {
		air(out, {at, length, level, seed: 81 + at * 100, pitch: [[0, 1700], [0.5, 4200], [1, 2600]], shape: [[0, 0], [0.4, 1], [1, 0]], q: 0.9, flutter: 0.5});
		grains(out, {seed: 82 + at * 100, at, length, count: 24, level: 0.6, low: 2200, high: 6500, seconds: 0.004});
	}
	strike(out, {at: 0.2, level: 0.9, modes: [[290, 1, 0.014], [560, 0.6, 0.009], [1300, 0.4, 0.004]], seed: 85, noise: 0.6});
	return inRoom(out, {seconds: 0.12, wet: 0.1});
};

const WOOD = [[176, 1, 0.034], [322, 0.8, 0.028], [548, 0.55, 0.018], [910, 0.35, 0.011], [1640, 0.2, 0.005]];

const setDown = () => inRoom([[0, 1], [0.07, 0.4]].reduce((out, [at, level]) => strike(out, {at, level, modes: WOOD, seed: 91, noise: 0.5}), silence(0.3)), {seconds: 0.16, wet: 0.14});

const knock = () => inRoom([[0, 0.85], [0.19, 1], [0.37, 0.9]].reduce((out, [at, level], i) => strike(out, {at, level, modes: WOOD.map(([f, a, d]) => [f * (1 + i * 0.015), a, d * 1.3]), seed: 101 + i, noise: 0.6}), silence(0.75)), {seconds: 0.35, wet: 0.24});

const creaking = (out, {at = 0, length, level, seed, rate}) => {
	const roll = rolls(seed);
	for (let s = 0; s < length; ) {
		const u = s / length;
		const pull = Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05));
		strike(out, {at: at + s, level: level * between(roll, 0.6, 1) * pull, modes: [[440 * (1 + u * 0.25), 1, 0.008], [930 * (1 + u * 0.3), 0.9, 0.006], [1720 * (1 + u * 0.2), 0.6, 0.004], [2800, 0.3, 0.002]], noise: 0});
		s += between(roll, 0.8, 1.2) / rate(u);
	}
	return out;
};

const creak = () => inRoom(driven(creaking(silence(0.85), {length: 0.75, level: 0.8, seed: 111, rate: (u) => 34 + 150 * Math.sin(Math.PI * u) ** 1.5}), 1.4), {seconds: 0.3, wet: 0.22});

const door = () => {
	const out = silence(0.8);
	strike(out, {level: 0.5, modes: [[2100, 1, 0.006], [3400, 0.6, 0.004], [900, 0.6, 0.008]], seed: 121, noise: 1});
	creaking(out, {at: 0.05, length: 0.26, level: 0.35, seed: 122, rate: (u) => 60 + 90 * u});
	strike(out, {at: 0.36, level: 1.4, modes: [[84, 1.2, 0.05], [152, 1, 0.04], [295, 0.6, 0.024], [610, 0.35, 0.012]], seed: 123, noise: 0.8});
	strike(out, {at: 0.41, level: 0.5, modes: [[1900, 1, 0.006], [3100, 0.6, 0.004]], seed: 124, noise: 0.8});
	return inRoom(driven(out, 1.3), {seconds: 0.4, wet: 0.24});
};

const ring = (out, {at = 0, pitch, seconds, level = 1}) => {
	[[0.5, 0.35, 1], [1, 1, 1], [1.004, 0.5, 0.95], [1.19, 0.45, 0.7], [1.506, 0.35, 0.55], [2, 0.5, 0.45], [2.52, 0.25, 0.3], [3.01, 0.22, 0.22], [4.17, 0.16, 0.14]].forEach(([ratio, strength, span]) => tone(out, {at, length: seconds * span, level: strength * level * 0.5, pitch: pitch * ratio, decay: 5, attack: 0.001}));
	return strike(out, {at, level: 0.5 * level, modes: [[pitch * 5.3, 1, 0.006]], seed: 131, noise: 0.8});
};

const bell = () => inRoom([[0, 1], [0.21, 0.7], [0.4, 0.9]].reduce((out, [at, level]) => ring(out, {at, pitch: 1180, seconds: 1.1, level}), silence(1.5)), {seconds: 0.6, wet: 0.2, dull: 0.3});
const churchBell = () => inRoom(ring(silence(3.2), {pitch: 392, seconds: 3.1}), {seconds: 1.4, wet: 0.3, dull: 0.5});
const schoolBell = () => inRoom(Array.from({length: 15}, (_, i) => i).reduce((out, i) => ring(out, {at: i * 0.075, pitch: 1480, seconds: 0.45, level: 0.6}), silence(1.6)), {seconds: 0.5, wet: 0.2, dull: 0.3});
const shopBell = () => inRoom([[0, 1760], [0.11, 2217], [0.26, 1760], [0.36, 2217]].reduce((out, [at, pitch], i) => ring(out, {at, pitch, seconds: 0.9, level: 1 - i * 0.2}), silence(1.4)), {seconds: 0.5, wet: 0.2, dull: 0.3});
const ding = () => inRoom(ring(silence(1.3), {pitch: 1397, seconds: 1.3}), {seconds: 0.6, wet: 0.22, dull: 0.3});

const splash = () => {
	const out = silence(1.3);
	const roll = rolls(141);
	tone(out, {length: 0.16, level: 0.9, pitch: [[0, 210], [1, 80]], decay: 4, attack: 0.02, warm: 0.5});
	air(out, {length: 0.3, level: 1.7, seed: 142, pitch: [[0, 700], [0.25, 2600], [1, 1500]], shape: [[0, 0.2], [0.12, 1], [0.4, 0.4], [1, 0]], q: 0.6});
	for (let i = 0; i < 46; i++) bubble(out, {at: 0.05 + roll() ** 1.6 * 0.85, pitch: between(roll, 380, 2100), level: between(roll, 0.08, 0.5) * (1 - i / 90), seconds: between(roll, 0.025, 0.08), rise: between(roll, 1.2, 1.9)});
	grains(out, {seed: 143, at: 0.15, length: 0.9, count: 90, level: 0.6, low: 2400, high: 7000, shape: [[0, 1], [1, 0]]});
	return inRoom(out, {seconds: 0.35, wet: 0.18});
};

const bubbles = () => {
	const roll = rolls(151);
	let pitch = 360;
	return inRoom(Array.from({length: 9}, (_, i) => i).reduce((out, i) => {
		pitch *= between(roll, 0.92, 1.28);
		return bubble(out, {at: i * 0.085 + roll() * 0.03, pitch, level: 0.9, seconds: 0.075, rise: 1.7});
	}, silence(0.95)), {seconds: 0.2, wet: 0.16});
};

const drip = () => inRoom(bubble(bubble(silence(0.3), {at: 0.004, pitch: 880, level: 1, seconds: 0.06, rise: 1.9}), {at: 0.11, pitch: 1300, level: 0.35, seconds: 0.04, rise: 1.6}), {seconds: 0.6, wet: 0.35});

const page = () => {
	const out = silence(0.34);
	air(out, {length: 0.16, level: 1, seed: 161, pitch: [[0, 1800], [1, 5200]], shape: [[0, 0], [0.6, 1], [1, 0.2]], q: 0.8, flutter: 0.4});
	grains(out, {seed: 162, length: 0.24, count: 60, level: 1.1, low: 1600, high: 6500, seconds: 0.005});
	strike(out, {at: 0.2, level: 0.6, modes: [[420, 1, 0.01], [1100, 0.6, 0.005]], seed: 163, noise: 0.8});
	return inRoom(out, {seconds: 0.1, wet: 0.08});
};

const click = () => inRoom([[0, 1, 1900], [0.055, 0.6, 1400]].reduce((out, [at, level, pitch]) => strike(out, {at, level, modes: [[pitch, 1, 0.005], [pitch * 1.9, 0.7, 0.003], [pitch * 0.32, 0.6, 0.008]], seed: 171, noise: 1}), silence(0.14)), {seconds: 0.1, wet: 0.1});

const coin = () => inRoom([[0, 0.5, 1976], [0.07, 1, 2637]].reduce((out, [at, level, pitch]) => strike(out, {at, level, modes: [[pitch, 1, 0.09], [pitch * 2.4, 0.4, 0.05], [pitch * 4.1, 0.2, 0.02]], seed: 181, noise: 0.4}), silence(0.65)), {seconds: 0.3, wet: 0.16, dull: 0.3});

const glassBreak = () => {
	const out = silence(0.95);
	const roll = rolls(191);
	strike(out, {level: 1, modes: [[2300, 1, 0.02], [3900, 0.8, 0.015], [5600, 0.7, 0.01]], seed: 192, noise: 2});
	grains(out, {seed: 193, length: 0.2, count: 70, level: 1.4, low: 3000, high: 9000, shape: [[0, 1], [1, 0]]});
	for (let i = 0; i < 26; i++) strike(out, {at: 0.04 + roll() ** 1.5 * 0.7, level: between(roll, 0.1, 0.5), modes: [[between(roll, 2600, 6800), 1, between(roll, 0.015, 0.05)]], seed: 200 + i, noise: 0.2});
	return inRoom(out, {seconds: 0.4, wet: 0.2, dull: 0.2});
};

const boing = () => {
	const out = silence(0.8);
	tone(out, {length: 0.75, level: 0.8, pitch: [[0, 130], [0.12, 340], [1, 190]], shape: [[0, 0], [0.04, 1], [0.3, 0.6], [1, 0]], warm: 0.9, wobble: 0.26, rate: 11});
	return inRoom(out, {seconds: 0.2, wet: 0.14});
};

const boom = () => {
	const out = silence(1.7);
	tone(out, {length: 1.5, level: 1.5, pitch: [[0, 130], [0.1, 62], [1, 30]], decay: 4, attack: 0.004, warm: 0.6});
	air(out, {length: 1.3, level: 1.6, seed: 211, pitch: [[0, 1200], [0.2, 300], [1, 80]], shape: [[0, 1], [0.2, 0.5], [1, 0]], q: 0.7});
	air(out, {length: 0.06, level: 1.2, seed: 212, pitch: 2600, shape: [[0, 1], [1, 0]], q: 0.7});
	return inRoom(driven(out, 1.9), {seconds: 1, wet: 0.26});
};

const thunder = () => {
	const out = silence(3.4);
	const roll = rolls(221);
	for (const [at, level] of [[0, 1], [0.05, 0.8], [0.13, 1], [0.22, 0.6]]) {
		air(out, {at, length: 0.12, level: level * 1.6, seed: 222 + at * 100, pitch: [[0, 3400], [1, 700]], shape: [[0, 1], [0.3, 0.5], [1, 0]], q: 0.6});
		grains(out, {seed: 232 + at * 100, at, length: 0.1, count: 30, level: level * 1.3, low: 700, high: 4200, shape: [[0, 1], [1, 0]], seconds: 0.005});
	}
	for (let i = 0; i < 15; i++) {
		const at = 0.1 + i * 0.16 + roll() * 0.1;
		air(out, {at, length: between(roll, 0.35, 0.8), level: between(roll, 1.2, 2.8) * (1 - i / 17), seed: 242 + i, pitch: [[0, between(roll, 130, 420)], [1, 70]], shape: [[0, 0], [0.12, 1], [1, 0]], q: 1});
	}
	tone(out, {at: 0.12, length: 2.4, level: 0.6, pitch: [[0, 62], [1, 34]], shape: [[0, 0], [0.1, 1], [1, 0]], warm: 0.8, wobble: 0.12, rate: 5});
	return inRoom(driven(out, 1.6), {seconds: 1.6, wet: 0.3, dull: 0.75});
};

const flame = () => {
	const out = silence(0.95);
	air(out, {length: 0.9, level: 1.5, seed: 251, pitch: [[0, 240], [0.3, 1300], [1, 380]], shape: [[0, 0], [0.25, 1], [1, 0]], q: 0.8, flutter: 0.3});
	grains(out, {seed: 252, at: 0.15, length: 0.75, count: 34, level: 1.6, low: 1200, high: 5200, seconds: 0.004});
	return inRoom(out, {seconds: 0.2, wet: 0.12});
};

const tension = () => {
	const out = silence(2);
	const swell = [[0, 0], [0.6, 0.8], [0.92, 1], [1, 0]];
	for (const [pitch, level] of [[98, 0.6], [103.8, 0.55], [146.8, 0.35], [207.6, 0.2]]) tone(out, {length: 1.9, level, pitch: [[0, pitch], [1, pitch * 1.06]], shape: swell, warm: 1, wobble: 0.01, rate: 6});
	air(out, {length: 1.9, level: 0.6, seed: 261, pitch: [[0, 300], [1, 1600]], shape: swell, q: 3});
	return inRoom(out, {seconds: 0.8, wet: 0.26});
};

const right = () => inRoom([[0, 1046.5], [0.11, 1568]].reduce((out, [at, pitch]) => ring(out, {at, pitch, seconds: 0.8, level: 0.9}), silence(1)), {seconds: 0.5, wet: 0.2, dull: 0.3});
const wrong = () => inRoom([[0, 0.2, 208], [0.23, 0.42, 147]].reduce((out, [at, length, pitch]) => tone(out, {at, length, level: 0.8, pitch: [[0, pitch], [1, pitch * 0.95]], shape: [[0, 0], [0.05, 1], [0.8, 0.8], [1, 0]], warm: 1.4}), silence(0.7)), {seconds: 0.16, wet: 0.12});
const horn = () => inRoom([370, 466].reduce((out, pitch) => tone(tone(out, {length: 0.14, level: 0.6, pitch, shape: [[0, 0], [0.1, 1], [0.9, 1], [1, 0]], warm: 1.6}), {at: 0.2, length: 0.36, level: 0.6, pitch, shape: [[0, 0], [0.05, 1], [0.9, 1], [1, 0]], warm: 1.6}), silence(0.6)), {seconds: 0.3, wet: 0.2});
const whistle = () => {
	const out = silence(0.75);
	const call = {length: 0.68, pitch: [[0, 1500], [0.3, 2700], [0.45, 1700], [0.75, 2300], [1, 1500]], shape: [[0, 0], [0.08, 1], [0.36, 0.9], [0.42, 0.4], [0.5, 1], [0.8, 0.8], [1, 0]]};
	tone(out, {...call, level: 0.9});
	air(out, {...call, level: 0.5, seed: 271, q: 8});
	return inRoom(out, {seconds: 0.5, wet: 0.24, dull: 0.3});
};

const gull = () => {
	const out = silence(1.5);
	for (const [at, length, pitch] of [[0, 0.34, 1250], [0.42, 0.24, 1150], [0.72, 0.22, 1100], [1, 0.3, 1020]]) tone(out, {at, length, level: 0.7, pitch: [[0, pitch * 0.8], [0.25, pitch * 1.25], [1, pitch * 0.75]], shape: [[0, 0], [0.15, 1], [0.7, 0.7], [1, 0]], warm: 1.5, wobble: 0.035, rate: 31});
	return inRoom(out, {seconds: 0.9, wet: 0.34, dull: 0.4});
};

export const ACTIONS = {
	stomp: (take) => stompOver(stoneStep(take), take),
	lift,
	step_stone: stoneStep,
	step_wood: woodStep,
	step_grass: softStep({low: 2400, high: 6800, count: 44, seconds: 0.008, body: 0.8}),
	step_sand: softStep({low: 900, high: 4600, count: 90, seconds: 0.005, body: 0.9}),
	step_snow: softStep({low: 600, high: 2300, count: 60, seconds: 0.009, body: 0.6}),
	step_soft: (variant) => inRoom(air(tone(silence(0.16), {length: 0.12, level: 1, pitch: [[0, 135], [1, 62]], decay: 4, attack: 0.04, warm: 0.5}), {length: 0.09, level: 0.5, seed: 281 + variant, pitch: [[0, 900], [1, 400]], shape: [[0, 1], [1, 0]], q: 0.8}), {seconds: 0.1, wet: 0.08}),
	step_wet: (take) => wetOver(stoneStep(take), take),
	step: stoneStep,
	thud: fall,
	fall,
	take,
	set_down: setDown,
	knock,
	door,
	creak,
	bell,
	church_bell: churchBell,
	school_bell: schoolBell,
	shop_bell: shopBell,
	ding,
	splash,
	bubbles,
	drip,
	page,
	click,
	coin,
	glass: glassBreak,
	boing,
	boom,
	thunder,
	flame,
	tension,
	right,
	wrong,
	horn,
	whistle,
	gull,
};
