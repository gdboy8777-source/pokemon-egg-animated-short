import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {decode, encoderNamesIn, ffmpeg, gainOf, limit, loudness, RATE, truePeakOf, writeWav} from './audio.mjs';
import {liftQuietWords, quietWords} from './even.mjs';
import {typicalLoudness} from './heard.mjs';
import {addInto, coveredWords, hearing, setLevels, TUNE_AWAY, tuneGaps} from './levels.mjs';
import {NEW_PLACE, NEW_VIEW, placeSounds} from './placing.mjs';
import {bed, ownSound, sound, SOUND_NAMES} from './synth.mjs';
import {defaultTune} from './tune.mjs';

const VOICE = -16;
const WHOLE = -12;
const MUSIC_UNDER = 11.5;
const CEILING = -1.5;
const TRUE_PEAK = -1;
const PEAK_MARGIN = 0.2;
const PEAK_TRIES = 4;
const CLOSEST_BACKGROUND = 8;
const FEWEST_SOUNDED = 0.6;

const BED_IS = -24;
const BED_UNDER = {room: 34, birds: 26, crickets: 28, town: 25, crowd: 24, sea: 22, rain: 22, fire: 25, wind: 22};

const samplesFor = (folder, cache, name, variant) => {
	if (SOUND_NAMES.includes(name)) return sound(name, variant);
	if (!cache.has(name)) cache.set(name, ownSound(decode(resolve(folder, name), 2)));
	return cache.get(name);
};

const addTo = (mix, sides, start, gain, pan = 0) => {
	const turned = [gain * Math.sqrt(1 - Math.max(0, pan) * 0.7), gain * Math.sqrt(1 + Math.min(0, pan) * 0.7)];
	for (let i = Math.max(0, -start); i < sides[0].length && start + i < mix[0].length; i++) for (const c of [0, 1]) mix[c][start + i] += sides[c][i] * turned[c];
};

const bedsOf = (shot) => {
	const weather = shot.effects.map(({effect}) => effect);
	const usual = shot.place.indoors || shot.time !== 'night' || shot.place.ambience === 'sea' ? shot.place.ambience : 'crickets';
	const wet = weather.includes('rain');
	return [wet && ['birds', 'crickets', 'town'].includes(usual) ? null : usual, wet ? 'rain' : null, weather.includes('fire') ? 'fire' : null].filter(Boolean);
};

const runsOfBeds = (shots) => {
	const runs = [];
	for (const shot of shots) {
		if (!shot.auto_sounds) continue;
		for (const name of bedsOf(shot)) {
			const open = runs.find((run) => run.name === name && Math.abs(run.to - shot.from) < 0.01);
			if (open) open.to = shot.to;
			else runs.push({name, from: shot.from, to: shot.to});
		}
	}
	return runs;
};

const addBeds = (mix, plan) => {
	const runs = runsOfBeds(plan.shots);
	for (const {name, from, to} of runs) {
		const sides = bed(name, to - from);
		const count = sides[0].length;
		const fade = RATE * 0.15;
		addTo(mix, sides.map((side) => side.map((v, i) => v * Math.min(1, i / fade, (count - i) / fade))), Math.round(from * RATE), gainOf(VOICE - BED_UNDER[name] - BED_IS));
	}
	return runs;
};

const withoutLeadIn = (sides) => {
	const first = sides[0].findIndex((v, i) => Math.max(Math.abs(v), Math.abs(sides[1][i])) > 0.01);
	return sides.map((side) => side.subarray(Math.max(0, first - 200)));
};

const musicFor = (folder, plan) => {
	if (plan.music === 'tune') return {sides: defaultTune(), blend: 0};
	const sides = withoutLeadIn(decode(resolve(folder, plan.music), 2));
	if (sides[0].length < RATE * 6) throw new Error(`${plan.music} is too short for a music bed. Use at least six seconds.`);
	return {sides, blend: Math.round(RATE * 1.5)};
};

const addMusic = (mix, folder, plan) => {
	const {sides, blend} = musicFor(folder, plan);
	const gain = gainOf(VOICE - MUSIC_UNDER + plan.music_level - loudness(sides));
	const length = sides[0].length - blend;
	const count = mix[0].length;
	for (let i = 0; i < count; i++) {
		const k = i % length;
		const w = i >= length && k < blend ? k / blend : 1;
		const ends = Math.min(1, (i + 60) / 120, (count - i) / (RATE * 0.35));
		for (const c of [0, 1]) mix[c][i] += (sides[c][k] * Math.sqrt(w) + (w < 1 ? sides[c][length + k] * Math.sqrt(1 - w) : 0)) * gain * ends;
	}
};

const middleOf = ([left, right]) => left.map((v, i) => (v + right[i]) / 2);

const backgroundFaults = (shots, background, hasVoice) =>
	shots.flatMap(({name, from, to}) => {
		const part = background.map((side) => side.subarray(Math.round(from * RATE), Math.round(to * RATE)));
		if (!hasVoice || part[0].length < RATE * 0.45) return [];
		const under = VOICE - loudness(part);
		return under < CLOSEST_BACKGROUND ? [`${name}: the background is only ${under.toFixed(0)} dB under the voice; it must stay ${CLOSEST_BACKGROUND} under. Lower "music_level".`] : [];
	});

const LOST = {
	'over too soon': 'it is over too soon to be noticed. Raise its "level", or choose a longer sound',
	'taken for speech': 'it is a short hiss, and under speech it passes for an s or a t. Move it into a gap between words, or choose a sound with a lower part',
	'lost in the tune': 'it rings like the music and is lost in it. Raise its "level", or move it',
};

const soundFaults = (heard) =>
	heard.filter((each) => !each.heard).map(({at, name, shot, swallowed, share, lost}) => {
		const cover = lost ? LOST[lost] : swallowed ? `it starts together with "${swallowed}", which swallows it. Move one of them by 0.3 seconds, or leave one out` : share < 0.02 ? 'nothing of it comes through. Raise its "level", or move it' : 'other sounds cover it. Move it to a gap between words, or choose a sound that is less like its neighbours';
		return `${shot}: the sound "${name}" at ${at.toFixed(2)} s cannot be heard: ${cover}.`;
	});

const MADE_BY_KIT = ['opening', 'change of view', 'camera move', 'reveal', 'action'];
const ROUNDS = 8;

const another = ({name, large, tried = []}, neighbours) => (large ? NEW_PLACE : NEW_VIEW).find((each) => each !== name && !tried.includes(each) && !neighbours.includes(each));

const LIFT = {step: 1.2, most: 3.2, around: 0.35, soften: 0.88, softest: 0.72};

const liftMusic = ({music, heardMix, lifts, room}, {from, to}) => {
	const [first, last] = [from - LIFT.around, to + LIFT.around].map((t) => Math.max(0, Math.round(t * RATE)));
	const edge = LIFT.around * RATE;
	for (let i = first; i < Math.min(last, heardMix.length); i++) {
		const w = Math.min(1, (i - first) / edge, (last - i) / edge);
		const more = Math.max(lifts[i], Math.min(room[i], lifts[i] + LIFT.step * w));
		heardMix[i] += music[i] * (gainOf(more) - gainOf(lifts[i]));
		lifts[i] = more;
	}
};

const roomForMusic = (shots, background, total) => {
	const room = new Float32Array(total).fill(LIFT.most);
	for (const {from, to} of shots) {
		const [first, last] = [from, to].map((t) => Math.round(t * RATE));
		const part = background.map((side) => side.subarray(first, last));
		if (part[0].length >= RATE * 0.45) room.fill(Math.min(LIFT.most, VOICE - loudness(part) - CLOSEST_BACKGROUND - 0.5), first, last);
	}
	return room;
};

const during = (placed, {from, to}) => placed.filter(({start, samples}) => start / RATE < to - 0.2 && (start + samples.length) / RATE > from + 0.2);

const settled = (first, context) => {
	const {prepared, heardMix, spoken, spokenWords, usual, music, lifts, voiced} = context;
	const lifted = () => music.map((v, i) => v * gainOf(lifts[i]));
	let placed = first;
	for (let round = 0; ; round++) {
		const tune = music && lifted();
		setLevels(placed, heardMix, usual, tune);
		const heard = hearing(placed, heardMix, usual, tune);
		const gaps = music && voiced ? tuneGaps(tune, heardMix.map((v, i) => v - tune[i]), usual, TUNE_AWAY.aim) : [];
		const words = coveredWords(spokenWords, spoken, heardMix.map((v, i) => v - spoken[i])).map((word) => {
			const over = placed.filter(({start, samples}) => start / RATE < word.end && start / RATE + Math.min(1, samples.length / RATE) > word.at).sort((a, b) => b.gain - a.gain);
			return {...word, under: over.find(({why}) => MADE_BY_KIT.includes(why)) ?? over[0]};
		});
		const tooLoud = new Set(words.map(({under}) => under).filter((each) => each && MADE_BY_KIT.includes(each.why)));
		const lost = heard.filter((row) => !row.heard && MADE_BY_KIT.includes(row.placed.why)).map((row) => row.placed);
		if (round === ROUNDS || (!lost.length && !tooLoud.size && !gaps.length)) return {placed, heard, words, gaps: gaps.filter(({from, to}) => to - from > TUNE_AWAY.fault)};
		for (const each of tooLoud) each.softened *= 0.75;
		for (const gap of gaps) {
			liftMusic(context, gap);
			for (const each of during(placed, gap)) if (MADE_BY_KIT.includes(each.why) && each.softened > LIFT.softest) each.softened *= LIFT.soften;
		}
		placed = placed.flatMap((each, i) => {
			if (!lost.includes(each)) return [each];
			addInto(heardMix, each, -each.gain);
			const turns = ['change of view', 'camera move'].includes(each.why);
			const name = turns && another(each, [placed[i - 1]?.name, placed[i + 1]?.name]);
			return name ? [{...prepared({...each, name}), tried: [...(each.tried ?? []), each.name]}] : [];
		});
	}
};

const mastered = (cut, wanted, ceiling) => {
	let push = wanted - loudness(cut);
	let done;
	for (let pass = 0; pass < 3; pass++) {
		done = limit(cut.map((channel) => channel.map((v) => v * gainOf(push))), gainOf(ceiling));
		push += Math.min(1, wanted - loudness(done));
	}
	return done;
};

export const mixShort = ({folder, plan, silent, out, from = 0}) => {
	const seconds = Number(String(ffmpeg(['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', silent], 'ffprobe')).trim());
	const total = Math.round((from + seconds) * RATE);
	const empty = () => [new Float32Array(total), new Float32Array(total)];
	const voicePath = join(folder, 'sound', 'voice.wav');
	const hasVoice = plan.voiced && existsSync(voicePath);
	const voice = hasVoice ? decode(voicePath)[0] : new Float32Array(1);
	const lift = hasVoice ? gainOf(VOICE - loudness([voice])) : 1;
	const spoken = new Float32Array(total);
	spoken.set(voice.subarray(0, total).map((v) => v * lift));
	const sayings = hasVoice ? plan.captions.filter(({end}) => end * RATE <= Math.min(voice.length, total)) : [];
	const quietLifted = liftQuietWords(spoken, sayings);
	const stillQuiet = quietWords(spoken, sayings);
	const usual = hasVoice ? typicalLoudness(spoken.subarray(0, voice.length)) : 12;
	const places = empty();
	const beds = addBeds(places, plan);
	const tune = empty();
	if (plan.music) addMusic(tune, folder, plan);
	const cache = new Map();
	const whole = !from && total >= (plan.frames / plan.fps) * RATE * 0.98;
	const drawn = (t) => t >= from && t < from + seconds - (whole ? 0 : 0.05);
	const {sounds, views} = placeSounds(plan);
	const seenViews = views.filter(drawn);
	const changes = seenViews.length;
	const prepared = (event) => {
		const {sides, middle, peak} = samplesFor(folder, cache, event.name, event.variant);
		return {...event, sides, samples: middle, start: Math.round((event.at - (event.onPeak ? peak : 0)) * RATE), gain: 0};
	};
	const music = plan.music ? middleOf(tune) : null;
	const room = hasVoice ? roomForMusic(plan.shots, places.map((side, c) => side.map((v, i) => v + tune[c][i])), total) : new Float32Array(total);
	const lifts = room.map((v) => Math.min(0, v));
	const heardMix = middleOf(places).map((v, i) => v + spoken[i] + (music?.[i] ?? 0) * gainOf(lifts[i]));
	const spokenWords = hasVoice ? plan.captions.filter(({start, end}) => drawn(start) && drawn(end - 0.01)) : [];
	const {placed, heard, words, gaps} = settled(sounds.filter(({at}) => drawn(at)).map(prepared), {prepared, heardMix, spoken, spokenWords, usual, music, lifts, room, voiced: hasVoice});
	const background = places.map((side, c) => side.map((v, i) => v + tune[c][i] * gainOf(lifts[i])));
	const mix = background.map((side) => side.slice());
	for (const {sides, start, gain, pan} of placed) addTo(mix, sides, start, gain, pan);
	addTo(mix, [spoken, spoken], 0, 1);
	const cut = mix.map((channel) => channel.slice(Math.round(from * RATE)));
	const wave = out.replace(/\.mp4$/, '-mix.wav');
	const finished = (ceiling) => {
		const done = mastered(cut, hasVoice ? WHOLE : -20, ceiling);
		writeWav(wave, done);
		ffmpeg(['-v', 'error', '-y', '-i', silent, '-i', wave, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-bsf:v', 'filter_units=remove_types=6', '-c:a', 'aac', '-b:a', '256k', '-map_metadata', '-1', '-map_metadata:s:v', '-1', '-map_metadata:s:a', '-1', '-map_chapters', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact', '-movflags', '+faststart', out]);
		return {done, ceiling, peak: 20 * Math.log10(truePeakOf(decode(out, 2)))};
	};
	let master = finished(CEILING);
	for (let tries = 1; tries < PEAK_TRIES && master.peak > TRUE_PEAK; tries++) master = finished(master.ceiling - (master.peak - TRUE_PEAK) - PEAK_MARGIN);
	const {done} = master;
	const names = encoderNamesIn(out);
	const withSound = seenViews.filter((at) => placed.some((each) => Math.abs(each.at - at) < 0.3)).length;
	const faults = [
		...soundFaults(heard),
		...backgroundFaults(plan.shots.filter((shot) => drawn(shot.from) && drawn(shot.to - 0.1)), background, hasVoice),
		...stillQuiet.filter(({start}) => drawn(start)).map(({text, start, under}) => `The word "${text}" at ${start.toFixed(2)} s is ${under} dB quieter than the words around it, too quiet for the kit to bring up. Record that line again, or a whole take with fewer whisper and shout marks.`),
		...words.map(({text, at, under}) => `The word "${text}" at ${at.toFixed(2)} s is hard to hear under ${under ? `the sound "${under.name}". Lower its "level", or move it` : 'the background. Lower "music_level"'}.`),
		...gaps.map((gap) => `The music cannot be heard from ${gap.from.toFixed(1)} to ${gap.to.toFixed(1)} s under ${[...new Set(during(placed, gap).sort((a, b) => b.gain - a.gain).slice(0, 3).map(({name}) => `"${name}"`))].join(', ') || 'the voice'}. Lower their "level", or let them come one after the other.`),
		...(names.length ? [`The finished video still carries the name of the program that made it (${names.join(', ')}). Do not upload it; tell the kit's maker.`] : []),
		...(master.peak > TRUE_PEAK ? [`The true peak of the finished sound is ${master.peak.toFixed(1)} dBFS, over the ${TRUE_PEAK} the video may have. Lower the "level" of the loudest placed sounds.`] : []),
		...(whole && changes > 3 && withSound / changes < FEWEST_SOUNDED ? [`Only ${withSound} of ${changes} changes of view carry a sound. Leave "auto_sounds" on.`] : []),
	];
	const tenth = (v) => Math.round(v * 10) / 10;
	const report = {voice: hasVoice, loudness: tenth(loudness(done)), true_peak: tenth(master.peak), limiter_ceiling: tenth(master.ceiling), background_under_the_voice: hasVoice ? tenth(VOICE - loudness(background)) : null, music: plan.music || null, music_lifted: tenth(lifts.reduce((most, v) => Math.max(most, v), 0)), quiet_words_lifted: quietLifted, changes_of_view: changes, with_a_sound: withSound, beds, faults, sounds: heard.map(({placed: _, ...row}) => row)};
	writeFileSync(out.replace(/\.mp4$/, '-sound.json'), JSON.stringify(report, null, 1));
	return report;
};

export const soundLine = ({voice, loudness: level, true_peak: peak, music, beds, sounds, changes_of_view: changes, with_a_sound: withSound, quiet_words_lifted: lifted = []}) =>
	`Sound: ${voice ? `voice${lifted.length ? ` with ${lifted.length} quiet ${lifted.length === 1 ? 'word' : 'words'} lifted (${lifted.map(({text, by}) => `"${text}" ${by} dB`).join(', ')})` : ''}` : 'no voice yet'}, ${music === 'tune' ? "the kit's tune" : music ? 'music' : 'no music'}, ${sounds.length} sounds, ${sounds.filter(({heard}) => heard).length} of them heard, ${withSound} of ${changes} changes of view with a sound, background ${[...new Set(beds.map(({name}) => name))].join(', ') || 'none'}. Loudness ${level} LUFS, true peak ${peak} dBFS.`;

const main = async () => {
	const [folderName, name, newName] = process.argv.slice(2);
	if (!newName) throw new Error('node sound/mix.mjs <short folder> <name of a drawn video> <new name>\nMixes the sound again without drawing the picture again.');
	const folder = resolve(folderName);
	const file = (ending) => join(folder, 'renders', ending);
	if (existsSync(file(`${newName}.mp4`))) throw new Error(`There is already a video called "${newName}". Choose a new name.`);
	const drawn = JSON.parse(readFileSync(file(`${name}-plan.json`), 'utf8'));
	const {resolveShort} = await import('../render/resolve.mjs');
	const {plan} = resolveShort(folder, {quality: drawn.fine ? 'full' : 'draft'});
	const moved = plan.shots.some((shot, i) => Math.abs(shot.from - (drawn.shots[i]?.from ?? -1)) > 0.02);
	if (moved) throw new Error('The words or the cuts changed since this video was drawn. Draw it again.');
	plan.shots.forEach((shot, i) => Object.assign(shot, {steps: drawn.shots[i].steps, landings: drawn.shots[i].landings, swings: drawn.shots[i].swings}));
	const mixed = mixShort({folder, plan, silent: file(`${name}-silent.mp4`), out: file(`${newName}.mp4`), from: drawn.drawn_from ?? 0});
	console.log(soundLine(mixed));
	for (const fault of mixed.faults) console.log(`- ${fault}`);
	console.log(`video ${file(`${newName}.mp4`)}`);
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	main().catch((error) => {
		console.error(error.message);
		process.exit(1);
	});
}
