import {Group, SphereGeometry} from 'three';
import {type Detail, matte, type Paint, paintedBox, rounded, solid, type Surface} from './body';
import {fill, shape, tint} from './garments';
import {outline, pebbleHeight} from './pen';
import type {Feet} from './plan';

export const FEET_NAMES = ['shoes', 'boots', 'bare'];

export type Standing = {drop: number; toe: number};

const flat =
	(colour: string): Paint =>
	(side, pen, w, h) =>
		fill(pen, w, h, colour, side.charCodeAt(1));

const put = <T extends {position: {set: (x: number, y: number, z: number) => unknown}}>(object: T, x: number, y: number, z: number) => {
	object.position.set(x, y, z);
	return object;
};

const shoe = (colour: string, sole: string, detail: Detail) => {
	const upper: Surface = {
		roughness: 0.5,
		bumpScale: 1,
		bump: (_side, pen, w, h, ppu) => pebbleHeight(pen, w, h, 9, ppu * 0.025),
		paint: (side, pen, w, h, ppu) => {
			fill(pen, w, h, colour, 2);
			if (side === 'py') for (const y of [0.5, 0.64, 0.78]) outline(pen, [[w * 0.3, h * y], [w * 0.7, h * y]], ppu * 0.05, sole);
			if (side === 'px' || side === 'nx') shape(pen, [[w * 0.36, h], [w * 0.46, h * 0.2], [w * 0.6, h * 0.2], [w * 0.52, h]], sole);
		},
	};
	const g = new Group();
	g.add(put(paintedBox(1.06, 0.3, 1.14, 0.1, upper, detail), 0, -1.77, 0.04), put(paintedBox(1.065, 0.11, 1.15, 0.03, {paint: flat(sole), roughness: 0.6}, detail), 0, -1.97, 0.045));
	return g;
};

const BOOT = {wide: 1.06, shaft: 0.86, foot: 0.5, long: 1.72, sole: 0.2};
type Leg = {wide: number; deep: number; high: number; hollow: boolean};

export const bootShape = (colour: string, trim: string, size: number, side: 1 | -1, leg?: Leg) => {
	const iron = matte({color: colour, roughness: 0.45, metalness: 0.12});
	const dark = matte({color: tint(colour, -0.45), roughness: 0.6, metalness: 0.1});
	const bright = matte({color: trim, roughness: 0.35, metalness: 0.3});
	const [wide, long, foot] = [BOOT.wide * size, BOOT.long * size, BOOT.foot * size];
	const ahead = (long - 1.12) / 2;
	const {wide: across, deep, high} = leg ?? {wide: wide * 0.98, deep: 1.12 * Math.min(size, 1.2), high: BOOT.shaft * size};
	const floor = -2.02 - dropOf(size);
	const g = new Group();
	g.add(put(solid(rounded(wide + 0.1, BOOT.sole, long + 0.1, 0.06), dark), 0, floor + BOOT.sole / 2, ahead));
	g.add(put(solid(rounded(wide + 0.1, 0.12, long * 0.26, 0.03), dark), 0, floor + 0.05, ahead - long * 0.36));
	g.add(put(solid(rounded(wide, foot, long, 0.2), iron), 0, floor + BOOT.sole + foot / 2 - 0.02, ahead));
	g.add(put(solid(rounded(wide + 0.05, foot * 0.86, long * 0.27, 0.19), bright), 0, floor + BOOT.sole + foot * 0.44, ahead + long * 0.385));
	const from = floor + BOOT.sole + foot - 0.12;
	const middle = leg ? -0.06 : 0;
	g.add(put(solid(rounded(across, high, deep, 0.1), iron), 0, from + high / 2, middle));
	g.add(put(solid(rounded(across + 0.04, 0.13 * size, deep + 0.05, 0.04), dark), 0, from + high * 0.42, middle));
	g.add(put(solid(rounded(0.3, 0.24 * size, 0.09, 0.02), bright), side * across * 0.18, from + high * 0.42, middle + deep / 2));
	g.add(put(solid(rounded(across + 0.1, 0.17, deep + 0.1, 0.07), bright), 0, from + high, middle));
	if (leg?.hollow) g.add(put(solid(rounded(across - 0.2, 0.06, deep - 0.2, 0.02), matte({color: '#17181d', roughness: 1})), 0, from + high + 0.07, middle));
	for (const x of [-0.34, 0.34]) g.add(put(solid(new SphereGeometry(0.055 * size, 12, 8), dark), x * wide, floor + BOOT.sole + foot * 0.5, ahead + long * 0.52));
	return g;
};

const dropOf = (size: number) => 0.1 * size;

const bareFoot = (skin: string) => {
	const tone = matte({color: skin, roughness: 0.62});
	const g = new Group();
	g.add(put(solid(rounded(0.94, 0.3, 1.12, 0.1), tone), 0, -1.87, 0.08));
	const toes: [number, number, number][] = [[-0.315, 0.3, 0.3], [-0.085, 0.16, 0.26], [0.085, 0.16, 0.23], [0.25, 0.15, 0.19], [0.4, 0.13, 0.14]];
	for (const [x, wide, long] of toes) g.add(put(solid(rounded(wide - 0.012, 0.2, 0.5, 0.06), tone), x, -1.915, 0.64 + long - 0.25));
	return g;
};

export const footwearOf = (feet: Feet, colours: {shoes?: string; soles?: string; skin: string}, detail: Detail) => {
	const size = feet.size ?? 1.2;
	const make = (side: 1 | -1) => {
		const off = feet.off === (side === 1 ? 'left' : 'right');
		const kind = off ? 'bare' : feet.kind;
		if (kind === 'bare') {
			const foot = bareFoot(colours.skin);
			foot.scale.x = side;
			return {foot, shift: 0};
		}
		if (kind === 'boots') return {foot: bootShape(feet.colour ?? '#7d8899', feet.trim ?? '#c99a3c', size, side), shift: side * Math.max(0, (BOOT.wide * size + 0.1 - 1) / 2)};
		return {foot: shoe(feet.colour ?? colours.shoes ?? '#f1efe9', feet.trim ?? colours.soles ?? (feet.colour ?? colours.shoes ? '#f4f2ec' : '#c9443a'), detail), shift: 0};
	};
	const standing: Standing = feet.kind === 'boots' ? {drop: dropOf(size), toe: BOOT.long * size - 1.1} : {drop: 0, toe: 0};
	return {make, standing};
};
