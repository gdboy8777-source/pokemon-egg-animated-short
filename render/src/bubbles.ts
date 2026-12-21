import type {SayPlan} from './plan';
import type {BoxOnScreen} from './stage';

type Talker = {who: string; crown: BoxOnScreen; head: BoxOnScreen};
export type BubbleSeen = {text: string; who: string; box: BoxOnScreen; covers: string | null; squeezed: boolean};

const FONT = '"Segoe UI Black", "Arial Black", Arial, sans-serif';
const LONGEST_ROW = 12;

const rowsOf = (text: string) => {
	const rows: string[] = [];
	for (const word of text.toUpperCase().split(/\s+/)) {
		const last = rows[rows.length - 1];
		if (last !== undefined && `${last} ${word}`.length <= LONGEST_ROW) rows[rows.length - 1] = `${last} ${word}`;
		else rows.push(word);
	}
	return rows;
};

const card = (pen: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, tail: [number, number], wide: number) => {
	const root = Math.min(x + w - r - wide, Math.max(x + r + wide, tail[0]));
	pen.beginPath();
	pen.moveTo(x + r, y);
	pen.arcTo(x + w, y, x + w, y + h, r);
	pen.arcTo(x + w, y + h, x, y + h, r);
	pen.lineTo(root + wide, y + h);
	pen.lineTo(tail[0], tail[1]);
	pen.lineTo(root - wide, y + h);
	pen.arcTo(x, y + h, x, y, r);
	pen.arcTo(x, y, x + w, y, r);
	pen.closePath();
};

const meet = (a: BoxOnScreen, b: BoxOnScreen) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

export const drawBubbles = (pen: CanvasRenderingContext2D, says: SayPlan[], talkers: Talker[], t: number, width: number, height: number): BubbleSeen[] =>
	says
		.filter((say) => t >= say.t0 && t < say.t1)
		.flatMap((say) => {
			const talker = talkers.find(({who}) => who === say.who);
			if (!talker || talker.crown[2] < 0) return [];
			const rows = rowsOf(say.text);
			const size = (74 * width) / 1080;
			pen.save();
			pen.font = `900 ${size}px ${FONT}`;
			const w = Math.max(...rows.map((row) => pen.measureText(row).width)) + size * 1.3;
			const h = rows.length * size * 1.12 + size * 0.75;
			const middle = (talker.crown[0] + talker.crown[2]) / 2;
			const margin = width * 0.035;
			const top = height * 0.045;
			const wanted = talker.crown[1] - h - size * 0.95;
			const x = Math.min(width - margin - w, Math.max(margin, middle - w / 2 + (say.lean ?? 0) * width));
			const y = Math.max(top, wanted);
			const tip: [number, number] = [middle + (x + w / 2 - middle) * 0.15, y + h + Math.min(size * 0.8, Math.max(size * 0.3, talker.crown[1] - y - h - size * 0.1))];
			const u = Math.min(1, (t - say.t0) / 0.14);
			const pop = 0.6 + 0.4 * u + 0.12 * Math.sin(u * Math.PI);
			pen.translate(tip[0], tip[1]);
			pen.scale(pop, pop);
			pen.rotate(-0.018 + (say.text.length % 3) * 0.012);
			pen.translate(-tip[0], -tip[1]);
			card(pen, x, y, w, h, size * 0.22, tip, size * 0.32);
			pen.lineJoin = 'round';
			pen.lineWidth = size * 0.26;
			pen.strokeStyle = '#16181d';
			pen.stroke();
			pen.fillStyle = '#fdfbf5';
			pen.fill();
			pen.fillStyle = '#16181d';
			pen.textAlign = 'center';
			pen.textBaseline = 'middle';
			rows.forEach((row, i) => pen.fillText(row, x + w / 2, y + h / 2 + (i - (rows.length - 1) / 2) * size * 1.12 + size * 0.04));
			pen.restore();
			const box = [x, y, x + w, y + h].map(Math.round) as BoxOnScreen;
			const covered = talkers.find(({head}) => head[2] > 0 && meet(box, head) > 0.12 * (head[2] - head[0]) * (head[3] - head[1]));
			return [{text: say.text, who: say.who, box, covers: covered?.who ?? null, squeezed: w > width - 2 * margin}];
		});
