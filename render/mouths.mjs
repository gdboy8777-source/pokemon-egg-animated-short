const SHAPES = [
	[/^(sh|ch|th|ng)/, 'B'],
	[/^(oo|ou|ow|oa)/, 'F'],
	[/^(ee|ea|ai|ay|ey|ie)/, 'C'],
	[/^a/, 'D'],
	[/^[eiy]/, 'C'],
	[/^o/, 'E'],
	[/^[uw]/, 'F'],
	[/^[mbp]/, 'A'],
	[/^[a-z]/, 'B'],
];

const STEP = 0.085;

const shapesOf = (word) => {
	const out = [];
	let rest = word.toLowerCase().replace(/[^a-z]/g, '');
	while (rest) {
		const [pattern, shape] = SHAPES.find(([each]) => each.test(rest));
		rest = rest.slice(pattern.exec(rest)[0].length);
		if (out[out.length - 1] !== shape) out.push(shape);
	}
	return out.length ? out : ['C'];
};

export const mouthsFor = (words, from, to) => {
	const out = [];
	const inside = words.filter((word) => word.start >= from - 0.05 && word.start < to);
	const spoken = inside.length ? inside : Array.from({length: Math.ceil((to - from) / 0.3)}, (_, i) => ({text: ['hello', 'mama', 'over', 'we'][i % 4], start: from + i * 0.3}));
	spoken.forEach((word, i) => {
		const until = Math.min(to, spoken[i + 1]?.start ?? to, word.start + 0.5);
		const room = Math.max(1, Math.floor((until - word.start) / STEP));
		const shapes = shapesOf(word.text);
		const used = shapes.length > room ? shapes.filter((_, k) => Math.floor((k * room) / shapes.length) !== Math.floor(((k - 1) * room) / shapes.length)) : shapes;
		const step = Math.min(0.13, (until - word.start) / used.length);
		used.forEach((shape, k) => out.push({t: Math.max(from, word.start) + k * step, face: `talk-${shape}`}));
		if (until - word.start > used.length * step + 0.05) out.push({t: word.start + used.length * step, face: 'talk-A'});
	});
	if (!out.length || out[0].t > from + 0.02) out.unshift({t: from, face: 'talk-A'});
	return out;
};
