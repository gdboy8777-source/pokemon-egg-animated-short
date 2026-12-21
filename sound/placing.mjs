export const NEW_PLACE = ['dive', 'swoop', 'whoosh'];
export const NEW_VIEW = ['zip', 'thump', 'whip', 'flick', 'swoop'];
const REVEALS = ['chime', 'shimmer', 'twinkle', 'glint'];
const BRIGHT = [...REVEALS, 'sparkle', 'magic', 'right', 'ding', 'coin'];

const CROWDED = 0.45;
const AFTER_A_CUT = {action: 0.1, reveal: 0.22};
const TOGETHER = 0.16;
const MAY_WAIT = ['pop', 'puff', 'gasp', 'scream', 'cheer', 'laughter', 'flame'];
const WAIT = 0.14;

const GROUNDS = {sand: 'step_sand', grass: 'step_grass', boards: 'step_wood', carpet: 'step_soft'};

const stepOn = (shot, [x, z] = [0, 0]) => {
	const weather = shot.effects.map(({effect}) => effect);
	if (weather.includes('snow') && !shot.place.indoors) return 'step_snow';
	const under = shot.place.ground.filter(({size, at}) => Math.abs(x - at[0]) <= size[0] / 2 && Math.abs(z - at[1]) <= size[1] / 2).sort((a, b) => b.lift - a.lift)[0];
	const dry = GROUNDS[under?.surface] ?? 'step_stone';
	return dry === 'step_stone' && (under?.wet ?? 0) >= 0.4 ? 'step_wet' : dry;
};

const EFFECT_SOUNDS = {puff: 'puff', confetti: 'pop', words: 'pop', lightning: 'thunder', fire: 'flame', shake: 'boom', drain: 'shrink'};
const FROM_THE_START = ['confetti', 'words', 'puff', 'lightning', 'shake', 'drain'];
const MOVE_SOUNDS = {hand_over: ['take', 0.5], pick_up: ['take', 0.5], put_down: ['set_down', 0.5], lie_down: ['fall', 0.38], throw: ['whoosh', 0.36], grab: ['take', 0.28], float: ['lift', 0.2], kneel: ['thump', 0.4]};
const CROWD_SOUNDS = {float: 'lift', cheer: 'cheer', recoil: 'gasp', cower: 'scream', laugh: 'laughter'};
const HELD_SOUNDS = {bell: 'bell'};
const FEWEST = 6;

const actionsIn = (shot) => {
	const out = [];
	const add = (t, name, more = {}) => out.push({t: Math.max(t, AFTER_A_CUT.action), name, why: 'action', ...more});
	(shot.steps ?? []).forEach(({t, pan, on, heavy}, i) => add(t, heavy ? 'stomp' : stepOn(shot, on), {pan, variant: i}));
	for (const {t, pan} of shot.landings ?? []) add(t, 'thud', {pan});
	for (const {t0} of shot.says) add(t0, 'pop');
	for (const {effect, t0} of shot.effects) if (EFFECT_SOUNDS[effect] && (t0 > 0.1 || FROM_THE_START.includes(effect))) add(t0 + (effect === 'lightning' ? 0.12 : 0), EFFECT_SOUNDS[effect]);
	for (const {moves} of shot.figures) {
		for (const move of moves) {
			const known = MOVE_SOUNDS[move.move];
			if (known && move.t > -0.1) add(move.t + known[1], known[0], {onPeak: true});
			const held = move.move === 'hold_up' && shot.things.find(({held: by, name}) => by && name && HELD_SOUNDS[name]);
			if (held) add(move.t + 0.28, HELD_SOUNDS[held.name]);
		}
	}
	for (const crowd of shot.crowds) {
		if (crowd.count < FEWEST) continue;
		for (const {t, move} of [{t: 0, move: crowd.move}, ...crowd.moves]) if (CROWD_SOUNDS[move]) add(t + 0.18, CROWD_SOUNDS[move]);
	}
	for (const {spins} of shot.things) if (spins) for (let turn = 0; turn < 8; turn += 2) add(spins.t + turn / spins.speed, 'creak', {variant: turn / 2});
	for (const {lifts} of shot.piles) if (lifts !== null) add(lifts + 0.2, 'lift');
	for (const {thrown} of shot.ropes) if (thrown !== null) add(thrown + 0.2, 'lift');
	return out;
};

const revealsIn = (shot, before) => {
	const out = [];
	for (const {effect, t0} of shot.effects) {
		if (['confetti', 'sparks'].includes(effect)) out.push(t0);
		if (['glow', 'glow_eyes'].includes(effect) && t0 > 0.1) out.push(t0);
	}
	if (before && before.lamps === 0 && shot.lamps !== 0 && before.place.name === shot.place.name) out.push(0);
	const onThing = shot.camera.keys.find(({on}) => on && !shot.figures.some(({who}) => who === on));
	if (onThing) out.push(onThing.t);
	return out.sort((a, b) => a - b).filter((t, i, all) => !i || t - all[i - 1] > 1);
};

const sameMoment = (one, two, span = TOGETHER) => Math.abs(one.at - two.at) < span;

export const placeSounds = (plan) => {
	const story = [];
	const actions = [];
	const reveals = [];
	const changes = [];
	plan.shots.forEach((shot, i) => {
		const before = plan.shots[i - 1];
		const length = shot.to - shot.from;
		const inside = ({t}) => t >= -0.05 && t < length;
		const placed = ({t, ...rest}) => ({at: shot.from + Math.max(0, t), level: 0, pan: 0, variant: 0, shot: shot.name, ...rest});
		story.push(...shot.sounds.filter(inside).map(({t, sound: name, level}) => placed({t, name, level, why: 'story'})));
		if (!shot.auto_sounds) return;
		actions.push(...actionsIn(shot).filter(inside).map(placed));
		reveals.push(...revealsIn(shot, before).map((t) => placed({t: Math.max(t, AFTER_A_CUT.reveal), why: 'reveal'})));
		if (before) changes.push(placed({t: 0, why: 'change of view', large: before.place.name !== shot.place.name}));
		for (const t of shot.swings ?? []) changes.push(placed({t, why: 'camera move', large: false}));
	});
	const own = actions
		.filter((action) => !story.some((told) => told.name === action.name && told.shot === action.shot && sameMoment(told, action, 1.2)))
		.map((action) => (MAY_WAIT.includes(action.name) && story.some((told) => sameMoment(told, action, 0.1)) ? {...action, at: action.at + WAIT} : action));
	const chimes = reveals
		.filter((reveal) => !story.some((told) => BRIGHT.includes(told.name) && sameMoment(told, reveal, 0.4)))
		.map((reveal, i) => ({...reveal, name: REVEALS[i % REVEALS.length]}));
	changes.sort((a, b) => a.at - b.at);
	const acted = (change) => change.why === 'camera move' && actions.some((action) => sameMoment(action, change));
	const turns = [];
	let [places, views] = [0, 0];
	for (const change of changes) {
		const last = turns[turns.length - 1];
		const bare = acted(change) || (last && change.at - last.at < CROWDED) || story.some((told) => sameMoment(told, change) && !BRIGHT.includes(told.name));
		if (bare) continue;
		const list = change.large ? NEW_PLACE : NEW_VIEW;
		const next = () => list[(change.large ? places++ : views++) % list.length];
		const name = next();
		turns.push({...change, name: name === last?.name ? next() : name, onPeak: true});
	}
	const first = plan.captions[0];
	const opening = plan.shots[0].auto_sounds && first ? [{at: first.start, name: 'hit', level: 0, pan: 0, variant: 0, shot: plan.shots[0].name, why: 'opening'}] : [];
	const all = [...opening, ...turns, ...chimes, ...own, ...story].sort((a, b) => a.at - b.at);
	return {sounds: all, views: changes.map(({at}) => at)};
};
