const PACE = {average: 2.6, longest: 4.2, secondsForOnePlace: 7, together: 0.4};

const setupOf = (shot) => [shot.place.name, shot.time, shot.lamps === 0 ? 'dark' : 'lit', shot.effects.some(({effect}) => effect === 'rain' || effect === 'snow') ? 'weather' : 'dry'].join(' ');

const subjectOf = ({on, focus}) => on ?? (typeof focus === 'string' ? focus : null);

const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const sameView = (one, two) => {
	const [a, b] = [one.camera.keys[one.camera.keys.length - 1], two.camera.keys[0]];
	if (subjectOf(a) !== subjectOf(b)) return false;
	if (a.on && b.on) return (a.framing ?? 'chest_up') === (b.framing ?? 'chest_up') && Math.abs((a.side ?? 0) - (b.side ?? 0)) < 25;
	return Boolean(a.from && b.from) && gap(a.from, b.from) < 1.2 && gap(a.look, b.look) < 0.8;
};

const SILENT_FACES = /^(talk-|blink)/;

const changesIn = (plan) => {
	const out = [];
	const add = (shot, t, what) => {
		const at = shot.from + Math.max(0, t);
		if (at < shot.to) out.push({at, what});
	};
	plan.shots.forEach((shot, i) => {
		const before = plan.shots[i - 1];
		if (!before || setupOf(before) !== setupOf(shot)) add(shot, 0, 'place');
		else if (!sameView(before, shot)) add(shot, 0, 'view');
		for (const {t0} of shot.says) add(shot, t0, 'speech');
		for (const {effect, t0} of shot.effects) if (t0 > 0.1) add(shot, t0, effect);
		for (const key of shot.camera.keys) if (key.on && key.t > 0.1 && !shot.figures.some(({who}) => who === key.on)) add(shot, key.t, 'thing');
		for (const {who, from, to} of shot.must_see) {
			const faces = shot.figures.find((figure) => figure.who === who).faces.filter(({face}) => !SILENT_FACES.test(face));
			faces.forEach(({t, face}, k) => {
				if (t > 0.3 && t >= from && t <= to && k && faces[k - 1].face !== face) add(shot, t, 'face');
			});
		}
	});
	out.sort((a, b) => a.at - b.at);
	return out.filter(({at}, i) => !i || at - out[i - 1].at > PACE.together);
};

export const readPace = (plan) => {
	const end = plan.frames / plan.fps;
	const changes = changesIn(plan);
	const marks = [...changes.map(({at}) => at), end];
	const spans = changes.map(({at}, i) => ({from: at, to: marks[i + 1]}));
	const longest = spans.reduce((most, span) => (span.to - span.from > most.to - most.from ? span : most), spans[0]);
	const average = end / changes.length;
	const setups = new Set(plan.shots.map(setupOf));
	const wanted = Math.max(1, Math.ceil(end / PACE.secondsForOnePlace));
	const faults = [];
	if (average > PACE.average) faults.push(`Pace: something new comes every ${average.toFixed(1)} seconds; aim for 2. Add a place, a speech bubble, an effect, a close view of a thing or another face.`);
	if (longest.to - longest.from > PACE.longest) faults.push(`Pace: nothing new happens from ${longest.from.toFixed(1)} to ${longest.to.toFixed(1)} s. Cut to something else, or let something happen there.`);
	if (setups.size < wanted) faults.push(`Pace: the whole Short has ${setups.size} different ${setups.size === 1 ? 'setup' : 'setups'}; ${Math.round(end)} seconds need at least ${wanted}. Move some lines to another place, another time of day or the dark.`);
	plan.shots.forEach((shot, i) => {
		const before = plan.shots[i - 1];
		if (before && setupOf(before) === setupOf(shot) && sameView(before, shot)) faults.push(`Pace: the cut to "${shot.name}" shows the same place from the same side. Change the framing or the place, or join the two shots.`);
	});
	const note = `pace: something new every ${average.toFixed(1)} s, longest wait ${(longest.to - longest.from).toFixed(1)} s, ${setups.size} setups`;
	return {faults, note};
};
