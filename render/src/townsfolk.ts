import {Color} from 'three';
import {seeded} from './pen';
import type {CastEntry, Feet, Garment} from './plan';

const SKINS = ['#f7dcc6', '#f3c9a4', '#eec39c', '#e2ad84', '#c98d62', '#a56a44', '#8f5a3a', '#6f452e'];
const HAIRS = ['#33221d', '#54301c', '#241815', '#7a4a26', '#c9561f', '#e2b25a', '#8c8a88', '#a8432c'];
const CLOTHES = ['#d8352c', '#e7683a', '#f4b81f', '#8fb339', '#2f8f5b', '#1c8c94', '#2f9ad0', '#2f5fc0', '#7b35a8', '#d0569a', '#f2ead8', '#8a5a38', '#4b5568', '#b5402f'];
const BOTTOMS = ['#2f4f86', '#3a4d6e', '#4a4036', '#5c3b2a', '#46506a', '#2c6f8f', '#2f7d72', '#6b5a48'];
const TOPS = ['hoodie', 'tee', 'jersey', 'stripes', 'knit', 'plaid', 'blazer', 'puffer', 'raincoat', 'overalls'];
const HAIR_STYLES = ['spiky', 'swept', 'mop', 'long', 'ponytail', 'pigtails', 'bun', 'curls', 'afro', 'buzz'];
const LEGS = ['jeans', 'trousers', 'shorts', 'jeans', 'skirt', 'track', 'trousers'];
const HATS = ['cap', 'beanie', 'straw', 'hard_hat', 'headphones', 'bow'];
const EXTRAS = ['glasses', 'scarf', 'backpack', 'moustache', 'beard', 'satchel'];
const EMBLEMS = ['star', 'heart', 'bolt', 'wave', 'sun', 'shield'];
const BOOTS = ['#7d8899', '#a8693c', '#4b5568', '#a8432c', '#2f5f8f', '#5c6b3a'];
const EYES = ['round', 'wide', 'small', 'round'];

const hueOf = (colour: string) => new Color(colour).getHSL({h: 0, s: 0, l: 0});

const tooClose = (a: string, b: string) => {
	const [one, two] = [hueOf(a), hueOf(b)];
	if (Math.min(one.s, two.s) < 0.25) return false;
	const apart = Math.abs(one.h - two.h);
	return Math.min(apart, 1 - apart) < 0.07;
};

export const townsfolk = (count: number, seed: number, worn: string[], feet?: Feet): CastEntry[] => {
	const roll = seeded(seed * 131 + 17);
	const start = Math.floor(roll() * 100);
	const free = CLOTHES.filter((colour) => !worn.some((each) => tooClose(colour, each)));
	const colours = free.length > 4 ? free : CLOTHES;
	const pick = <T,>(list: T[], i: number, step: number) => list[(start + i * step) % list.length];
	return Array.from({length: count}, (_, i) => {
		const trim = pick(['#f6efe0', '#fff3cf', '#24304a', '#f3d9a8'], i, 1);
		const kind = pick(TOPS, i, 3);
		const top: Garment = {kind, colour: pick(colours, i, colours.length % 3 ? 3 : 5), trim, second: pick(colours, i + 5, 1)};
		if (['tee', 'knit', 'hoodie'].includes(kind) && roll() < 0.6) top.emblem = pick(EMBLEMS, i, 1);
		if (kind === 'jersey') top.text = String(1 + Math.floor(roll() * 20));
		const entry: CastEntry = {
			skin: pick(SKINS, i, 3),
			hair: {style: pick(HAIR_STYLES, i, 7), colour: pick(HAIRS, i, 3), band: pick(colours, i + 2, 1)},
			eyes: pick(EYES, i, 1),
			top,
			legs: {kind: pick(LEGS, i, 2), colour: pick(BOTTOMS, i, 3), trim: '#f3d27a'},
			shoes: pick(['#f4f2ec', '#26272e', '#5a4030', '#d23b32'], i, 1),
			height: pick([1, 0.96, 1.05, 0.8, 1.02, 0.9], i, 1),
		};
		if (feet) entry.feet = feet.kind === 'boots' && !feet.colour ? {...feet, colour: pick(BOOTS, i, 1)} : feet;
		if (i % 4 === 1) entry.hat = {kind: pick(HATS, i >> 2, 1), colour: pick(colours, i + 4, 1), trim};
		if (i % 3 === 2) entry.extras = [{kind: pick(EXTRAS, Math.floor(i / 3), 1)}];
		return entry;
	});
};
