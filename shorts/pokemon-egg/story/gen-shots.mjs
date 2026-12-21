// Turns story/board.mjs (one entry per picture, tied to the narration lines) into shots + short.json
import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {BOARD} from './board.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LINES = JSON.parse(readFileSync(join(ROOT, 'lines.json'), 'utf8'));
const CAST = JSON.parse(readFileSync(join(ROOT, 'cast.json'), 'utf8'));
const BUILDS = new Set(['pikachu', 'eevee', 'charizard', 'ditto', 'snorlax', 'gengar', 'magikarp', 'jigglypuff', 'psyduck', 'egg', 'vending']);
const WORN = {
	pika_h: [['ears_yellow', 'head', [0, 0.38, 0]], ['tail_bolt', 'hips', [0, 0, -0.25]]],
	mochi_h: [['ears_brown', 'head', [0, 0.38, 0]], ['tail_fluff', 'hips', [0, 0, -0.25]]],
	zard_h: [['wings_dragon', 'body', [0, 0.1, -0.3]], ['tail_flame', 'hips', [0, 0, -0.25]]],
};
const SPEAKS = {'Main Character': ['mc'], Nurse: ['nurse'], Ditto: ['ditto_h', 'ditto', 'ditto_me', 'vending'], Pikachu: ['pika_h', 'pikachu'], Mochi: ['mochi_h', 'eevee'], Charizard: ['zard_h', 'charizard'], Nico: ['nico'], Aria: ['aria'], Axel: ['axel'], Vex: ['vex'], Mimo: ['mimo'], Mom: ['mom']};
const SLOTS = {L: [-0.95, 0.4, 24], R: [0.95, 0.4, -24], C: [0, 0.4, 0], B: [0, -0.9, 0], F: [0, 1.5, 0], L2: [-2.1, -0.3, 14], R2: [2.1, -0.3, -14], BL: [-1.2, -1.1, 10], BR: [1.2, -1.1, -10], FL: [-1.1, 1.5, 15], FR: [1.1, 1.5, -15]};
const SETS = {
	bed_n: {place: 'bedroom', time: 'night', narrow: 0.62, wide: [[0.4, 1.9, 3.9], [-0.4, 1.2, -0.5]]},
	bed_d: {place: 'bedroom', time: 'morning', narrow: 0.62, wide: [[0.4, 1.9, 3.9], [-0.4, 1.2, -0.5]]},
	street_d: {place: 'street', time: 'noon', wide: [[3, 2.3, 9], [0, 1.2, 0]], lift: 0},
	street_n: {place: 'street', time: 'night', wide: [[3, 2.3, 9], [0, 1.2, 0]]},
	town_n: {place: 'old_town', time: 'night', wide: [[3.5, 2.6, 10], [0, 1.4, 0]]},
	town_g: {place: 'old_town', time: 'golden', wide: [[3.5, 2.6, 10], [0, 1.4, 0]]},
	school: {place: 'schoolyard', time: 'noon', wide: [[3, 2.3, 9], [0, 1.2, 0]]},
	kitchen: {place: 'room', time: 'noon', narrow: 0.62, wide: [[0.6, 1.8, 3.9], [0, 1.2, -0.5]]},
	kitchen_n: {place: 'room', time: 'night', narrow: 0.62, wide: [[0.6, 1.8, 3.9], [0, 1.2, -0.5]]},
	clinic: {place: 'shop_inside', time: 'noon', narrow: 0.7, wide: [[0.8, 2.0, 4.4], [0, 1.2, -0.5]]},
	mall: {place: 'shop_inside', time: 'night', narrow: 0.7, wide: [[0.8, 2.0, 4.4], [0, 1.2, -0.5]]},
	station: {place: 'shop_inside', time: 'night', narrow: 0.7, wide: [[0.8, 2.0, 4.4], [0, 1.2, -0.5]]},
	living: {place: 'living_room', time: 'golden', narrow: 0.7, wide: [[0.4, 1.8, 4.5], [0, 1.2, -0.5]]},
	living_n: {place: 'living_room', time: 'night', narrow: 0.7, wide: [[0.4, 1.8, 4.5], [0, 1.2, -0.5]]},
	park: {place: 'park', time: 'golden', wide: [[4, 2.4, 9], [0, 1, 0]]},
	forest: {place: 'forest', time: 'night', wide: [[3, 2.2, 8], [0, 1.1, 0]]},
};
const NEXT = {face: 'chest_up', chest_up: 'face', waist_up: 'chest_up', whole_body: 'waist_up', wide: 'whole_body'};
const merge = (a, b) => {
	for (const [k, v] of Object.entries(b ?? {})) a[k] = Array.isArray(v) ? [...(a[k] ?? []), ...v] : v;
	return a;
};
const parseActor = (spec, set, speakerIds) => {
	const [id, slot = 'C', face0, move0] = spec.split(':');
	let at;
	if (slot.includes(',')) at = slot.split(',').map(Number);
	else {
		const s = SLOTS[slot] ?? fail(`bad slot ${slot} in ${spec}`);
		at = [s[0] * (set.narrow ?? 1), s[1], s[2]];
	}
	const talking = speakerIds.includes(id);
	const face = face0 && face0 !== 'auto' ? face0 : talking ? 'talk' : 'flat';
	const move = move0 || (talking ? 'talk' : 'shift');
	return {id, at, face, move, talking};
};
const fail = (m) => {
	throw new Error(m);
};
const moveEntry = (move, start) => {
	let [name, arg] = move.split('>');
	name = {pick_up: 'hold_up', put_down: 'shift', throw: 'hold_up'}[name] ?? name;
	const e = {at: start, move: name};
	if (!arg) {
		if (name === 'fly') e.height = 4;
		if (name === 'look' || name === 'point') e.target = 'camera';
		return e;
	}
	const nums = arg.split(',').map(Number);
	if (name === 'look' || name === 'point') e.target = nums.length === 3 && nums.every((n) => !Number.isNaN(n)) ? nums : nums.length === 2 && nums.every((n) => !Number.isNaN(n)) ? [nums[0], 1.3, nums[1]] : arg;
	else if (name === 'turn') e.facing = nums[nums.length - 1];
	else if (name === 'fly') {
		e.height = 5;
		e.to = [nums[0], nums[1]];
	} else {
		e.to = [nums[0], nums[1]];
		if (nums[2] !== undefined) e.facing = nums[2];
	}
	return e;
};
rmSync(join(ROOT, 'shots'), {recursive: true, force: true});
mkdirSync(join(ROOT, 'shots'), {recursive: true});
const shotsList = [];
const DURATION = JSON.parse(readFileSync(join(ROOT, 'words.json'), 'utf8')).voice_seconds;
const lineEnd = (i) => (LINES[i + 1] ? LINES[i + 1].start : DURATION);
let lastStart = 0;
const startOf = (entry) => {
	const line = LINES[entry.line];
	const limit = lineEnd(entry.line) - 0.55;
	let t = Math.min(line.start + (entry.off ?? 0), Math.max(line.start, limit));
	t = Math.max(t, lastStart + 0.45);
	lastStart = t;
	return t;
};
BOARD.forEach((entry, n) => {
	const set = SETS[entry.set] ?? fail(`set ${entry.set} (shot ${n}, line ${entry.line})`);
	const speaker = LINES[entry.line].speaker;
	const speakerIds = SPEAKS[speaker] ?? [];
	const actors = (entry.who ?? []).map((spec) => parseActor(spec, set, entry.speakerOverride ? [entry.speakerOverride] : speakerIds));
	const shot = {place: set.place, time: entry.time ?? set.time, figures: [], builds: []};
	const names = [];
	for (const a of actors) {
		const moves = [moveEntry(a.move, 0)];
		if (entry.act?.[a.id]) for (const [t, m] of entry.act[a.id]) moves.push(moveEntry(m, t));
		const faces = [[0, a.face]];
		if (entry.react?.[a.id]) for (const [t, f] of entry.react[a.id]) faces.push([t, f]);
		const base = {at: [a.at[0], a.at[1]], facing: a.at[2], moves, faces};
		if (a.id in CAST) {
			shot.figures.push({who: a.id, ...base});
			for (const [build, part, off] of WORN[a.id] ?? []) shot.builds.push({build, name: `${a.id}_${build}`, on: `${a.id}.${part}`, at: off});
		} else if (BUILDS.has(a.id)) {
			const OK = ['stand', 'walk', 'run', 'crawl', 'drive', 'fly', 'float', 'rise', 'sink', 'jump', 'turn', 'look', 'roar', 'wave'];
			const MAP = {recoil: 'jump', cheer: 'jump', laugh: 'jump', hold_up: 'wave', cower: 'stand', crouch: 'stand', point: 'stand', nod: 'stand', shake_head: 'stand', shrug: 'stand', talk: 'stand', shift: 'stand', sit: 'stand', put_down: 'stand', pick_up: 'stand', shout: 'roar'};
			const bm = moves.map((m) => ({...m, move: OK.includes(m.move) ? m.move : MAP[m.move] ?? 'stand'}));
			const bf = faces.map(([t, f]) => [t, f]);
			shot.builds.push({build: a.id, name: a.id, at: base.at, facing: base.facing, height: entry.size?.[a.id], moves: bm, faces: bf});
		} else fail(`unknown actor ${a.id}`);
		names.push(a.id);
	}
	if (!shot.builds.length) delete shot.builds;
	if (!shot.figures.length) delete shot.figures;
	for (const key of ['things', 'effects', 'sounds', 'crowds', 'builds', 'figures', 'lamps', 'ropes']) {
		if (entry.raw?.[key] !== undefined) shot[key] = Array.isArray(entry.raw[key]) ? [...(shot[key] ?? []), ...entry.raw[key]] : entry.raw[key];
	}
	let [kind, target, framing = 'waist_up'] = (entry.cam ?? 'W').split(':');
	const have = new Set([...names, ...(shot.builds ?? []).map((x) => x.name), ...(shot.things ?? []).map((x) => x.name).filter(Boolean)]);
	if (target) {
		const ok = target.split('+').filter((x) => have.has(x));
		if (!ok.length) {
			kind = 'W';
			target = undefined;
		} else target = ok.join('+');
	}
	const first = names[0];
	const subject = target ? target.split('+')[0] : first;
	const names2 = names.filter((x) => !['vending'].includes(x));
	const inc = (target && target.includes('+') ? target.split('+') : names2.slice(0, 3));
	if (kind === 'W') {
		const [from, look] = entry.wide ?? set.wide;
		const to = from.map((v, i) => v + (look[i] - v) * 0.16);
		shot.camera = {keys: [{at: 0, from, look, fov: 42, focus: subject || first}, {at: 'end', from: to, look, fov: 42, focus: subject || first}]};
		if (!first) delete shot.camera.keys[0].focus, delete shot.camera.keys[1].focus;
	} else if (kind === 'P') shot.camera = {move: 'push_in', on: subject, framing: framing === 'face' ? 'chest_up' : framing, to: NEXT[framing] ?? 'face', side: entry.side ?? -12};
	else if (kind === 'U') shot.camera = {move: 'pull_out', on: subject, framing, to: {face: 'chest_up', chest_up: 'waist_up', waist_up: 'whole_body', whole_body: 'wide', wide: 'far'}[framing] ?? 'far', side: entry.side ?? 10};
	else if (kind === 'O') shot.camera = {move: 'orbit', on: subject, framing, side: -26, to_side: 26};
	else if (kind === 'S') shot.camera = {move: 'slide', on: subject, framing, slide: -0.4, to_slide: 0.4};
	else if (kind === 'F') shot.camera = {move: 'follow', on: subject, framing, side: -20, to_side: 20};
	else if (kind === 'T') shot.camera = {keys: [{at: 0, on: inc[0], include: inc, framing, side: -10}, {at: 'end', on: inc[0], include: inc, framing: framing === 'whole_body' ? 'whole_body' : 'chest_up', side: 8}]};
	else fail(`camera kind ${kind}`);
	if (entry.cam_raw) {
		shot.camera = JSON.parse(JSON.stringify(entry.cam_raw));
		const fallback = names[0] ?? shot.builds?.find((x) => !x.on)?.name;
		for (const key of shot.camera.keys ?? []) if (!key.on && !key.focus && fallback) key.focus = fallback;
	}
	{
		const known = new Set(['camera', ...names, ...(shot.builds ?? []).map((x) => x.name), ...(shot.things ?? []).map((x) => x.name).filter(Boolean)]);
		for (const list of [shot.figures ?? [], shot.builds ?? []]) for (const f of list) for (const m of f.moves ?? []) if (typeof m.target === 'string') {
			const root = m.target.split('.')[0];
			if (!known.has(root)) m.target = 'camera';
		}
	}
	if (shot.effects) {
		shot.effects = shot.effects.map((fx) => {
			const e = {...fx};
			if (e.effect === 'drip') e.effect = 'puff';
			if (!['rain', 'snow', 'shake', 'drain'].includes(e.effect) && !e.on && !e.at) e.at = e.effect === 'confetti' || e.effect === 'notes' ? [0, 3, 0.5] : [0, 1.2, 0.5];
			return e;
		});
	}
	if (entry.says) shot.says = entry.says;
	const file = `shots/${String(n).padStart(3, '0')}-l${entry.line}.json`;
	writeFileSync(join(ROOT, file), JSON.stringify(shot, null, 1));
	shotsList.push({name: `s${String(n).padStart(3, '0')}`, file, ...(n ? {starts_at: Math.round(startOf(entry) * 1000) / 1000} : {}), shows: `line ${entry.line}`});
});
writeFileSync(join(ROOT, 'short.json'), JSON.stringify({name: 'pokemon-egg', words: 'words.json', cast: 'cast.json', shots: shotsList, hold_after: 1.2, music_level: 0}, null, 1));
console.log(`${shotsList.length} shots`);
