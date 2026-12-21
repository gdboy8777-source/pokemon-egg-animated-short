import type {BoxOnScreen} from './stage';

const SMALL = 270;

const shrink = (canvas: HTMLCanvasElement) => {
	const copy = document.createElement('canvas');
	copy.width = SMALL;
	copy.height = Math.round((SMALL * canvas.height) / canvas.width);
	const pen = copy.getContext('2d', {willReadFrequently: true})!;
	pen.imageSmoothingQuality = 'high';
	pen.drawImage(canvas, 0, 0, copy.width, copy.height);
	return pen.getImageData(0, 0, copy.width, copy.height).data;
};

const round = (v: number) => Math.round(v * 1000) / 1000;

const lumaAt = (data: Uint8ClampedArray, i: number) => (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;

const spreadIn = (data: Uint8ClampedArray, columns: number, [x0, y0, x1, y1]: BoxOnScreen) => {
	let sum = 0;
	let square = 0;
	let n = 0;
	for (let y = Math.max(0, y0); y < Math.min(data.length / 4 / columns, y1); y++) {
		for (let x = Math.max(0, x0); x < Math.min(columns, x1); x++) {
			const l = lumaAt(data, (y * columns + x) * 4);
			sum += l;
			square += l * l;
			n++;
		}
	}
	return n > 200 ? round(Math.sqrt(square / n - (sum / n) ** 2)) : null;
};

export const pictureNumbers = (canvas: HTMLCanvasElement, subject: BoxOnScreen | null = null) => {
	const data = shrink(canvas);
	const shrunk = SMALL / canvas.width;
	const around = subject ? (subject.map((v, i) => Math.round(v * shrunk + (i < 2 ? -1 : 1) * 0.15 * (i % 2 ? subject[3] - subject[1] : subject[2] - subject[0]) * shrunk)) as BoxOnScreen) : null;
	const n = data.length / 4;
	const lumas = new Float32Array(n);
	let sum = 0;
	let square = 0;
	let saturation = 0;
	for (let k = 0; k < n; k++) {
		const i = k * 4;
		const l = lumaAt(data, i);
		const high = Math.max(data[i], data[i + 1], data[i + 2]);
		lumas[k] = l;
		sum += l;
		square += l * l;
		saturation += high > 0 ? (high - Math.min(data[i], data[i + 1], data[i + 2])) / high : 0;
	}
	lumas.sort();
	return {contrast: round(Math.sqrt(square / n - (sum / n) ** 2)), subject: around ? spreadIn(data, SMALL, around) : null, colour: round(saturation / n), dark: round(lumas[Math.floor(n * 0.02)]), light: round(lumas[Math.floor(n * 0.98)])};
};

export const faceSharpness = (canvas: HTMLCanvasElement, box: BoxOnScreen) => {
	const x0 = Math.max(0, box[0]);
	const y0 = Math.max(0, box[1]);
	const w = Math.min(canvas.width, box[2]) - x0;
	const h = Math.min(canvas.height, box[3]) - y0;
	if (w < 24 || h < 24) return null;
	const {data} = canvas.getContext('2d')!.getImageData(x0, y0, w, h);
	const luma = new Float32Array(w * h);
	for (let i = 0; i < w * h; i++) luma[i] = lumaAt(data, i * 4);
	const steps: number[] = [];
	for (let y = Math.floor(h * 0.3); y < h * 0.85; y++) for (let x = Math.floor(w * 0.2) + 1; x < w * 0.8; x++) steps.push(Math.abs(luma[y * w + x] - luma[y * w + x - 1]));
	steps.sort((a, b) => a - b);
	const sorted = luma.slice().sort();
	const range = Math.max(0.05, sorted[Math.floor(sorted.length * 0.97)] - sorted[Math.floor(sorted.length * 0.01)]);
	return round(steps[Math.floor(steps.length * 0.998)] / range);
};
