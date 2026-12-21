import {CanvasTexture, ClampToEdgeWrapping, LinearSRGBColorSpace, NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture} from 'three';

export type Pen = CanvasRenderingContext2D;

export const seeded = (seed: number) => {
	let state = seed >>> 0;
	return () => {
		state = (state * 1664525 + 1013904223) >>> 0;
		return state / 4294967296;
	};
};

export const canvasOf = (width: number, height: number) => {
	const canvas = document.createElement('canvas');
	canvas.width = Math.max(4, Math.round(width));
	canvas.height = Math.max(4, Math.round(height));
	const pen = canvas.getContext('2d');
	if (!pen) throw new Error('No 2d canvas');
	return {canvas, pen};
};

export const asTexture = (canvas: HTMLCanvasElement): Texture => {
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.wrapS = ClampToEdgeWrapping;
	texture.wrapT = ClampToEdgeWrapping;
	texture.anisotropy = 16;
	return texture;
};

export type Point = [number, number];

const bezier = (a: Point, b: Point, c: Point, t: number): Point => [
	(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
	(1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
];

export const taperedPath = (pen: Pen, points: Point[], width: number, taper = 0.7, colour = '#111111') => {
	const left: Point[] = [];
	const right: Point[] = [];
	const n = points.length;
	for (let i = 0; i < n; i++) {
		const s = i / (n - 1);
		const before = points[Math.max(0, i - 1)];
		const after = points[Math.min(n - 1, i + 1)];
		const dx = after[0] - before[0];
		const dy = after[1] - before[1];
		const length = Math.hypot(dx, dy) || 1;
		const half = (width / 2) * Math.max(0.12, Math.sin(Math.PI * s) ** taper);
		left.push([points[i][0] - (dy / length) * half, points[i][1] + (dx / length) * half]);
		right.push([points[i][0] + (dy / length) * half, points[i][1] - (dx / length) * half]);
	}
	pen.fillStyle = colour;
	pen.beginPath();
	pen.moveTo(...left[0]);
	for (const p of left) pen.lineTo(...p);
	for (const p of right.reverse()) pen.lineTo(...p);
	pen.closePath();
	pen.fill();
};

export const curve = (a: Point, b: Point, c: Point, steps = 40): Point[] => Array.from({length: steps + 1}, (_, i) => bezier(a, b, c, i / steps));

export const stroke = (pen: Pen, a: Point, b: Point, c: Point, width: number, taper = 0.7, colour = '#111111') => taperedPath(pen, curve(a, b, c), width, taper, colour);

export const ring = (pen: Pen, cx: number, cy: number, rx: number, ry: number, thin: number, thick: number, colour = '#111111', fill = '#ffffff', wobble = 0, seed = 1) => {
	const random = seeded(seed);
	const phase = random() * 6;
	const steps = 96;
	const outer: Point[] = [];
	const inner: Point[] = [];
	for (let i = 0; i <= steps; i++) {
		const a = (i / steps) * Math.PI * 2;
		const lower = Math.max(0, Math.sin(a));
		const t = thin + (thick - thin) * lower ** 1.5;
		const w = 1 + wobble * Math.sin(a * 5 + phase) * 0.5 + wobble * Math.sin(a * 3 + phase * 2) * 0.5;
		const x = Math.cos(a);
		const y = Math.sin(a);
		outer.push([cx + x * (rx * w + t / 2), cy + y * (ry * w + t / 2)]);
		inner.push([cx + x * (rx * w - t / 2), cy + y * (ry * w - t / 2)]);
	}
	if (fill) {
		pen.fillStyle = fill;
		pen.beginPath();
		for (const p of inner) pen.lineTo(...p);
		pen.fill();
	}
	pen.fillStyle = colour;
	pen.beginPath();
	pen.moveTo(...outer[0]);
	for (const p of outer) pen.lineTo(...p);
	pen.closePath();
	pen.moveTo(...inner[0]);
	for (const p of inner.slice().reverse()) pen.lineTo(...p);
	pen.closePath();
	pen.fill('evenodd');
};

export const dot = (pen: Pen, x: number, y: number, r: number, colour = '#111111') => {
	pen.fillStyle = colour;
	pen.beginPath();
	pen.ellipse(x, y, r, r * 1.08, 0, 0, Math.PI * 2);
	pen.fill();
};

export const blob = (pen: Pen, points: Point[], colour: string) => {
	pen.fillStyle = colour;
	pen.beginPath();
	const n = points.length;
	for (let i = 0; i < n; i++) {
		const p = points[i];
		const q = points[(i + 1) % n];
		const mid: Point = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
		if (i === 0) {
			const last = points[n - 1];
			pen.moveTo((last[0] + p[0]) / 2, (last[1] + p[1]) / 2);
		}
		pen.quadraticCurveTo(p[0], p[1], mid[0], mid[1]);
	}
	pen.closePath();
	pen.fill();
};

export const outline = (pen: Pen, points: Point[], width: number, colour = '#111111', close = false) => {
	pen.strokeStyle = colour;
	pen.lineWidth = width;
	pen.lineJoin = 'round';
	pen.lineCap = 'round';
	pen.beginPath();
	pen.moveTo(...points[0]);
	for (const p of points.slice(1)) pen.lineTo(...p);
	if (close) pen.closePath();
	pen.stroke();
};

export const puffs = (pen: Pen, w: number, h: number, base: string, light: string, dark: string, seed: number, scale: number, density = 1) => {
	const random = seeded(seed);
	pen.fillStyle = dark;
	pen.fillRect(0, 0, w, h);
	const cellW = scale * 0.5 / Math.sqrt(density);
	const cellH = scale * 0.68 / Math.sqrt(density);
	const lobes: [number, number, number, number, number][] = [];
	for (let row = -1; row * cellH < h + cellH; row++) {
		for (let col = -1; col * cellW < w + cellW; col++) {
			const x = (col + 0.5 + (row % 2) * 0.5 + (random() - 0.5) * 0.35) * cellW;
			const y = (row + 0.5 + (random() - 0.5) * 0.3) * cellH;
			lobes.push([x, y, cellW * (0.4 + random() * 0.12), cellH * (0.4 + random() * 0.12), (random() - 0.5) * 0.7]);
		}
	}
	pen.save();
	pen.filter = `blur(${scale * 0.025}px)`;
	pen.fillStyle = base;
	for (const [x, y, rx, ry, a] of lobes) {
		pen.beginPath();
		pen.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
		pen.fill();
	}
	pen.filter = `blur(${scale * 0.045}px)`;
	pen.fillStyle = light;
	pen.globalAlpha = 0.9;
	for (const [x, y, rx, ry, a] of lobes) {
		pen.beginPath();
		pen.ellipse(x - rx * 0.1, y - ry * 0.12, rx * 0.68, ry * 0.72, a, 0, Math.PI * 2);
		pen.fill();
	}
	pen.restore();
	pen.globalAlpha = 1;
	return lobes;
};

export const quilt = (pen: Pen, lobes: [number, number, number, number, number][], width: number, colour: string, dash: number) => {
	pen.save();
	pen.strokeStyle = colour;
	pen.lineWidth = width;
	pen.setLineDash([dash, dash * 0.7]);
	for (const [x, y, rx, ry, a] of lobes) {
		pen.beginPath();
		pen.ellipse(x, y, rx * 1.02, ry * 1.02, a, 0, Math.PI * 2);
		pen.stroke();
	}
	pen.restore();
};

const speckles = new Map<number, HTMLCanvasElement>();

const speckle = (seed: number) => {
	const key = seed % 5;
	const made = speckles.get(key);
	if (made) return made;
	const {canvas, pen} = canvasOf(256, 256);
	const random = seeded(key * 91 + 7);
	const image = pen.createImageData(256, 256);
	for (let i = 0; i < 256 * 256; i++) {
		const v = random() - 0.5;
		const tone = v > 0 ? 255 : 0;
		image.data.set([tone, tone, tone, Math.abs(v) * 255], i * 4);
	}
	pen.putImageData(image, 0, 0);
	speckles.set(key, canvas);
	return canvas;
};

export const grain = (pen: Pen, w: number, h: number, seed: number, strength: number) => {
	pen.save();
	pen.globalAlpha = strength;
	pen.fillStyle = pen.createPattern(speckle(seed), 'repeat')!;
	pen.fillRect(0, 0, w, h);
	pen.restore();
};

export const asHeight = (canvas: HTMLCanvasElement, repeat = 1): Texture => {
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = NoColorSpace;
	texture.wrapS = repeat === 1 ? ClampToEdgeWrapping : RepeatWrapping;
	texture.wrapT = repeat === 1 ? ClampToEdgeWrapping : RepeatWrapping;
	texture.repeat.set(repeat, repeat);
	texture.anisotropy = 16;
	return texture;
};

const grey = (v: number, a = 1) => `rgba(${v},${v},${v},${a})`;

export const weave = (pen: Pen, w: number, h: number, period: number, strength = 60) => {
	for (let y = 0; y < h; y += period) {
		for (let x = 0; x < w; x += period) {
			const over = (Math.floor(x / period) + Math.floor(y / period)) % 2 === 0;
			pen.fillStyle = grey(over ? 128 + strength : 128 - strength * 0.6, 0.5);
			if (over) pen.fillRect(x, y + period * 0.15, period, period * 0.7);
			else pen.fillRect(x + period * 0.15, y, period * 0.7, period);
		}
	}
};

export const ribsHeight = (pen: Pen, w: number, h: number, period: number, horizontal = false, strength = 90) => {
	const span = horizontal ? h : w;
	for (let at = 0; at < span; at += period) {
		const fade = pen.createLinearGradient(horizontal ? 0 : at, horizontal ? at : 0, horizontal ? 0 : at + period, horizontal ? at + period : 0);
		fade.addColorStop(0, grey(128 - strength));
		fade.addColorStop(0.5, grey(128 + strength));
		fade.addColorStop(1, grey(128 - strength));
		pen.fillStyle = fade;
		if (horizontal) pen.fillRect(0, at, w, period);
		else pen.fillRect(at, 0, period, h);
	}
};

export const meshHeight = (pen: Pen, w: number, h: number, period: number) => {
	pen.fillStyle = grey(170);
	pen.fillRect(0, 0, w, h);
	pen.fillStyle = grey(60);
	for (let y = period / 2; y < h; y += period) {
		for (let x = ((y / period) % 2) * period * 0.5; x < w; x += period) {
			pen.beginPath();
			pen.arc(x, y, period * 0.22, 0, Math.PI * 2);
			pen.fill();
		}
	}
};

export const twillHeight = (pen: Pen, w: number, h: number, period: number) => {
	pen.strokeStyle = grey(200, 0.6);
	pen.lineWidth = period * 0.45;
	for (let x = -h; x < w; x += period) {
		pen.beginPath();
		pen.moveTo(x, h);
		pen.lineTo(x + h, 0);
		pen.stroke();
	}
};

export const noiseHeight = (pen: Pen, w: number, h: number, seed: number, strength = 0.5) => grain(pen, w, h, seed, strength);

export const pebbleHeight = (pen: Pen, w: number, h: number, seed: number, size: number) => {
	const random = seeded(seed);
	const count = Math.round((w * h) / (size * size) * 1.4);
	for (let i = 0; i < count; i++) {
		pen.fillStyle = grey(90 + Math.floor(random() * 120), 0.55);
		pen.beginPath();
		pen.ellipse(random() * w, random() * h, size * (0.4 + random() * 0.5), size * (0.3 + random() * 0.4), random() * 3, 0, Math.PI * 2);
		pen.fill();
	}
};

type Height = (x: number, y: number) => number;

const lattice = (seed: number, cells: number) => {
	const random = seeded(seed);
	const grid = Array.from({length: cells * cells}, () => random());
	return (u: number, v: number) => {
		const x = u * cells;
		const y = v * cells;
		const xi = Math.floor(x);
		const yi = Math.floor(y);
		const fx = x - xi;
		const fy = y - yi;
		const sx = fx * fx * (3 - 2 * fx);
		const sy = fy * fy * (3 - 2 * fy);
		const at = (a: number, b: number) => grid[(((b % cells) + cells) % cells) * cells + (((a % cells) + cells) % cells)];
		return (at(xi, yi) * (1 - sx) + at(xi + 1, yi) * sx) * (1 - sy) + (at(xi, yi + 1) * (1 - sx) + at(xi + 1, yi + 1) * sx) * sy;
	};
};

export const fbm = (seed: number, base: number, octaves: number) => {
	const layers = Array.from({length: octaves}, (_, i) => lattice(seed + i * 101, base * 2 ** i));
	return (u: number, v: number) => {
		let sum = 0;
		let weight = 0.5;
		let total = 0;
		for (const layer of layers) {
			sum += layer(u, v) * weight;
			total += weight;
			weight *= 0.5;
		}
		return sum / total;
	};
};

const heightField = (size: number, height: Height) => {
	const field = new Float32Array(size * size);
	for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) field[y * size + x] = height(x / size, y / size);
	return field;
};

export const normalTexture = (size: number, height: Height, strength: number, repeat: [number, number]) => {
	const field = heightField(size, height);
	const {canvas, pen} = canvasOf(size, size);
	const image = pen.createImageData(size, size);
	const at = (x: number, y: number) => field[((y + size) % size) * size + ((x + size) % size)];
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
			const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
			const length = Math.hypot(dx, dy, 1);
			const i = (y * size + x) * 4;
			image.data[i] = ((-dx / length) * 0.5 + 0.5) * 255;
			image.data[i + 1] = ((dy / length) * 0.5 + 0.5) * 255;
			image.data[i + 2] = ((1 / length) * 0.5 + 0.5) * 255;
			image.data[i + 3] = 255;
		}
	}
	pen.putImageData(image, 0, 0);
	return wrap(canvas, false, repeat);
};

export const wrap = (canvas: HTMLCanvasElement, colour: boolean, repeat: [number, number]): Texture => {
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = colour ? SRGBColorSpace : LinearSRGBColorSpace;
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	texture.repeat.set(...repeat);
	texture.anisotropy = 16;
	return texture;
};
