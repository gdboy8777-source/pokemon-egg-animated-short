import {spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {decode, ffmpeg, RATE, writeWav} from './audio.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const USAGE = `node sound/voice.mjs <short folder> <recording.mp3 or .wav> [--times times.json]
node sound/voice.mjs <short folder> --stand-in [--speed 1] [--voice "Microsoft David Desktop"]`;

const plain = (word) => word.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, '');
const syllables = (word) => Math.max(1, (plain(word).replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length);

const windowsSpeech = (args) => {
	const done = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(HERE, 'windows-speech.ps1'), ...args], {encoding: 'utf8', windowsHide: true});
	if (String(done.stdout).includes('NO-RECOGNISER')) throw new Error('Windows has no English speech recogniser on this PC. Add "English (United States)" with its speech pack in Settings, Time & language, or bring word times with --times.');
	if (done.status !== 0) throw new Error(`Windows speech stopped with code ${done.status}: ${String(done.stderr).trim().split('\n')[0]}`);
};

const speakable = (line) => line.replace(/[’‘]/g, "'").replace(/[^A-Za-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim();

const phrasesOf = (script) => {
	const sentences = script.split(/(?<=[.!?])\s+|\r?\n/).map((line) => line.trim()).filter(Boolean);
	const clauses = sentences.flatMap((line) => line.split(/(?<=[,;:])\s+/)).filter((line) => line.split(/\s+/).length > 1);
	return [...new Set([...sentences, ...clauses].map(speakable).filter(Boolean))];
};

const listenTo = (pieces) => {
	const folder = join(tmpdir(), `block-shorts-ear-${process.pid}`);
	mkdirSync(folder, {recursive: true});
	const list = pieces.map(({samples, lines, loose}, i) => {
		const [wide, wave] = [join(folder, `${i}-wide.wav`), join(folder, `${i}.wav`)];
		writeWav(wide, [samples]);
		ffmpeg(['-v', 'error', '-y', '-i', wide, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wave]);
		return {wave, lines, loose};
	});
	const [jobs, out] = [join(folder, 'pieces.json'), join(folder, 'heard.json')];
	writeFileSync(jobs, JSON.stringify(list));
	windowsSpeech(['-Job', 'listen', '-Pieces', jobs, '-Out', out]);
	const heard = JSON.parse(readFileSync(out, 'utf8'));
	rmSync(folder, {recursive: true, force: true});
	return heard;
};

const gapsIn = (count, pairs, seconds) => {
	const gaps = [];
	for (let i = 0; i < count; i++) {
		if (pairs.has(i)) continue;
		let end = i;
		while (end < count && !pairs.has(end)) end++;
		gaps.push({first: i, end, from: i ? pairs.get(i - 1).start + 0.08 : 0, to: end < count ? pairs.get(end).start + 0.02 : seconds});
		i = end;
	}
	return gaps;
};

const FASTEST = 0.1;

const dropCrowded = (count, pairs, seconds) => {
	for (let tries = 0; tries < count; tries++) {
		const crowded = gapsIn(count, pairs, seconds).find(({first, end, from, to}) => to - from < (end - first) * FASTEST);
		if (!crowded) return;
		const sides = [crowded.first - 1, crowded.end].filter((i) => pairs.has(i));
		if (!sides.length) return;
		pairs.delete(sides.sort((a, b) => pairs.get(a).sure - pairs.get(b).sure)[0]);
	}
};

const dropLonely = (pairs) => {
	for (const [i, {sure}] of [...pairs]) if (sure < 0.6 && !pairs.has(i - 1) && !pairs.has(i + 1)) pairs.delete(i);
};

const loosenEdges = (count, pairs, seconds) => {
	for (const {first, end} of gapsIn(count, pairs, seconds)) {
		if (end - first < 3) continue;
		for (const i of [first - 1, first - 2, end, end + 1]) pairs.delete(i);
	}
};

const listenAgain = (samples, words, pairs) => {
	const room = 0.25;
	const gaps = gapsIn(words.length, pairs, samples.length / RATE).filter(({from, to}) => to - from > 0.12);
	if (!gaps.length) return;
	const quiet = new Float32Array(Math.round(room * RATE));
	const pieces = gaps.map(({first, end, from, to}) => {
		const cut = samples.subarray(Math.round(from * RATE), Math.round(to * RATE));
		const padded = new Float32Array(cut.length + quiet.length * 2);
		padded.set(cut, quiet.length);
		const missing = words.slice(first, end);
		const clauses = missing.join(' ').split(/(?<=[.!?,;:])\s+/);
		return {samples: padded, lines: [...new Set([missing.join(' '), ...clauses].map(speakable).filter(Boolean))], loose: false};
	});
	listenTo(pieces).forEach((heard, k) => {
		const {first, end, from} = gaps[k];
		for (const [i, word] of pairUp(words.slice(first, end), heard)) pairs.set(first + i, {...word, start: Math.max(0, from + word.start - room)});
	});
	const order = [...pairs.entries()].sort((a, b) => a[0] - b[0]);
	order.forEach(([i, word], k) => {
		if (k && word.start < order[k - 1][1].start) pairs.delete(i);
	});
};

const timesFrom = (path) => {
	const raw = JSON.parse(readFileSync(path, 'utf8').replace(/^﻿/, ''));
	const spelled = raw.alignment ?? raw;
	if (spelled.characters && spelled.character_start_times_seconds) {
		const words = [];
		let open = false;
		spelled.characters.forEach((letter, i) => {
			if (/\s/.test(letter)) open = false;
			else if (open) words[words.length - 1].text += letter;
			else {
				words.push({text: letter, start: spelled.character_start_times_seconds[i], sure: 1});
				open = true;
			}
		});
		return words;
	}
	const list = Array.isArray(raw) ? raw : raw.words;
	if (!Array.isArray(list)) throw new Error(`${path} holds no word times. It needs a "words" list with "text" and "start", in seconds.`);
	return list.filter((word) => Array.isArray(word) || !word.type || word.type === 'word').map((word) => (Array.isArray(word) ? {text: word[0], start: word[1], sure: 1} : {text: word.text ?? word.word, start: word.start ?? word.start_time, sure: 1}));
};

const REACH = 4;

const pairUp = (script, heard) => {
	const [n, m] = [script.length, heard.length];
	const score = Array.from({length: n + 1}, () => new Int32Array(m + 1));
	for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) score[i][j] = plain(script[i]) === plain(heard[j].text) ? score[i + 1][j + 1] + 1 : Math.max(score[i + 1][j], score[i][j + 1]);
	const sounds = script.map(syllables);
	const span = m > 1 ? heard[m - 1].start - heard[0].start : 0;
	const perSyllable = span > 0 ? span / sounds.reduce((sum, v) => sum + v, 0) : 0.2;
	const pairs = new Map();
	let last = null;
	const expected = (i) => (last ? last.start + sounds.slice(last.i, i).reduce((sum, v) => sum + v, 0) * perSyllable : null);
	const matches = (i, j) => plain(script[i]) === plain(heard[j].text) && score[i][j] === score[i + 1][j + 1] + 1;
	for (let i = 0, j = 0; i < n && j < m; ) {
		if (matches(i, j)) {
			const choices = [i];
			for (let k = i + 1; k < Math.min(n, i + 1 + REACH) && score[k][j] === score[i][j]; k++) if (matches(k, j)) choices.push(k);
			const at = last ? choices.reduce((best, k) => (Math.abs(heard[j].start - expected(k)) < Math.abs(heard[j].start - expected(best)) ? k : best)) : i;
			pairs.set(at, heard[j]);
			last = {i: at, start: heard[j].start};
			i = at + 1;
			j++;
		} else if (score[i + 1][j] >= score[i][j + 1]) i++;
		else j++;
	}
	return pairs;
};

const FRAME = Math.round(RATE * 0.01);

const loudFrames = (samples) => {
	const power = Array.from({length: Math.floor(samples.length / FRAME)}, (_, i) => {
		let sum = 0;
		for (let k = i * FRAME; k < (i + 1) * FRAME; k++) sum += samples[k] * samples[k];
		return Math.sqrt(sum / FRAME);
	});
	const sorted = [...power].sort((a, b) => a - b);
	const floor = sorted[Math.floor(sorted.length * 0.05)];
	const top = sorted[Math.floor(sorted.length * 0.95)];
	return power.map((value) => value > floor + (top - floor) * 0.07);
};

const onsetNear = (loud, start) => {
	const middle = Math.round(start * 100);
	for (let reach = 0; reach <= 14; reach++) {
		for (const at of [middle - reach, middle + reach]) {
			const quietBefore = at >= 5 && !loud.slice(at - 5, at).some(Boolean);
			if (loud[at] && loud[at + 2] && (quietBefore || at < 5)) return at / 100;
		}
	}
	return start;
};

const onsetAfter = (loud, from, to) => {
	for (let at = Math.max(5, Math.ceil(from * 100)); at < Math.min(loud.length - 2, to * 100); at++) if (loud[at] && loud[at + 2] && !loud.slice(at - 5, at).some(Boolean)) return at / 100;
	return null;
};

const fillGaps = (script, pairs, loud) => {
	const voiced = [0];
	loud.forEach((on, k) => voiced.push(voiced[k] + (on ? 0.01 : 0)));
	const voicedUpTo = (time) => voiced[Math.max(0, Math.min(loud.length, Math.round(time * 100)))];
	const timeAtVoiced = (amount) => {
		const k = voiced.findIndex((v, frame) => v >= amount - 1e-9 && loud[frame]);
		return k < 0 ? loud.length / 100 : k / 100;
	};
	const starts = script.map((_, i) => (pairs.has(i) ? pairs.get(i).start : null));
	const last = loud.lastIndexOf(true) / 100 + 0.02;
	for (let i = 0; i < script.length; i++) {
		if (starts[i] !== null) continue;
		const before = i - 1;
		let after = i;
		while (after < script.length && starts[after] === null) after++;
		const from = before >= 0 ? starts[before] : Math.max(0, loud.indexOf(true) / 100);
		const to = after < script.length ? starts[after] : last;
		const span = script.slice(Math.max(0, before), after).map(syllables);
		const total = span.reduce((sum, v) => sum + v, 0);
		const [voicedFrom, voicedTo] = [voicedUpTo(from), voicedUpTo(to)];
		let spent = before >= 0 ? span[0] : 0;
		for (let k = i; k < after; k++) {
			starts[k] = Math.min(to, Math.max(from, timeAtVoiced(voicedFrom + ((voicedTo - voicedFrom) * spent) / total)));
			spent += syllables(script[k]);
		}
	}
	return {starts, last};
};

const readScript = (folder) => {
	const path = join(folder, 'script.txt');
	if (!existsSync(path)) throw new Error(`There is no script at ${path}. The voice is matched to the words in it.`);
	return readFileSync(path, 'utf8').replace(/^﻿/, '').trim();
};

const saveWords = (folder, script, starts, seconds) => {
	const path = join(folder, 'words.json');
	const old = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
	if (existsSync(path) && !old.measured) copyFileSync(path, join(folder, 'words-estimated.json'));
	const rows = script.map((word, i) => `  ${JSON.stringify([word, Math.round(starts[i] * 1000) / 1000])}`).join(',\n');
	const shown = ['shown_as', 'coloured'].filter((key) => old[key]).map((key) => `\n "${key}": ${JSON.stringify(old[key])},`).join('');
	writeFileSync(path, `{\n "measured": true,\n "voice_seconds": ${Math.round(seconds * 1000) / 1000},${shown}\n "words": [\n${rows}\n ]\n}\n`);
};

const standIn = (folder, {speed = '1', voice = ''}) => {
	const out = join(folder, 'sound', 'stand-in.wav');
	mkdirSync(dirname(out), {recursive: true});
	const lines = join(folder, 'sound', 'lines.txt');
	writeFileSync(lines, readScript(folder).split(/(?<=[.!?])\s+|\r?\n/).filter((line) => line.trim()).join('\n'));
	windowsSpeech(['-Job', 'speak', '-Wave', out, '-Lines', lines, '-Rate', String(speed), ...(voice ? ['-Voice', voice] : [])]);
	return out;
};

const trimmed = (samples) => {
	const loud = loudFrames(samples);
	const first = Math.max(0, loud.indexOf(true) - 8) * FRAME;
	const last = Math.min(samples.length, (loud.lastIndexOf(true) + 12) * FRAME);
	return {samples: samples.slice(first, last), removed: first / RATE};
};

const shortenPauses = (samples, longest) => {
	const loud = loudFrames(samples);
	const keep = [];
	for (let i = 0, quiet = 0; i < loud.length; i++) {
		quiet = loud[i] ? 0 : quiet + 1;
		let left = 0;
		if (!loud[i]) while (left <= longest && i + left < loud.length && !loud[i + left]) left++;
		if (loud[i] || quiet <= longest / 2 || left <= longest / 2) keep.push(i);
	}
	const out = new Float32Array(keep.length * FRAME);
	keep.forEach((from, k) => out.set(samples.subarray(from * FRAME, (from + 1) * FRAME), k * FRAME));
	return out;
};

const importVoice = (folder, recording, times) => {
	const script = readScript(folder);
	const words = script.split(/\s+/).filter((word) => plain(word));
	let [samples] = decode(recording);
	let heard;
	if (times) heard = timesFrom(times);
	else {
		samples = trimmed(samples).samples;
		[heard] = listenTo([{samples, lines: phrasesOf(script), loose: true}]);
	}
	const pairs = pairUp(words, heard);
	if (!times) {
		dropLonely(pairs);
		const seconds = samples.length / RATE;
		const best = {pairs: new Map(pairs)};
		for (let pass = 0; pass < 4; pass++) {
			dropCrowded(words.length, pairs, seconds);
			listenAgain(samples, words, pairs);
			dropCrowded(words.length, pairs, seconds);
			if (pairs.size > best.pairs.size) best.pairs = new Map(pairs);
			loosenEdges(words.length, pairs, seconds);
		}
		pairs.clear();
		for (const [i, word] of best.pairs) pairs.set(i, word);
	}
	const share = pairs.size / words.length;
	if (share < 0.5) throw new Error(`Only ${pairs.size} of ${words.length} words of script.txt were found in the recording. Check that the recording reads this script, in English.`);
	const loud = loudFrames(samples);
	const {starts, last} = fillGaps(words, pairs, loud);
	const settled = [];
	starts.forEach((start, i) => {
		const before = settled.at(-1) ?? -1;
		const guessed = !times && !pairs.has(i);
		const afterPause = guessed && i > 0 && /[.!?,;:]$/.test(words[i - 1]) ? onsetAfter(loud, before + 0.15, starts[i + 1] ?? last) : null;
		const onset = times ? start : (afterPause ?? onsetNear(loud, start));
		settled.push(Math.max(onset > before + 0.07 ? onset : start, before + 0.03));
	});
	mkdirSync(join(folder, 'sound'), {recursive: true});
	writeWav(join(folder, 'sound', 'voice.wav'), [samples]);
	saveWords(folder, words, settled, Math.max(last, samples.length / RATE - 0.1));
	const missed = words.map((word, i) => ({word, i})).filter(({i}) => !pairs.has(i));
	console.log(`${words.length} words, ${(samples.length / RATE).toFixed(1)} seconds, ${(words.length / (samples.length / RATE)).toFixed(1)} words a second.`);
	console.log(missed.length ? `${missed.length} words were not heard for sure and were timed from the words around them: ${missed.map(({word, i}) => `${word} (${settled[i].toFixed(2)} s)`).join(', ')}. Listen there: either the recogniser missed them, or the voice says something else.` : 'Every word of the script was heard in order.');
	console.log('Wrote sound/voice.wav and words.json. Draw the draft again: cuts, moves, captions and mouths follow the voice.');
};

const main = () => {
	const [folderName, ...rest] = process.argv.slice(2);
	const option = (name) => (rest.includes(`--${name}`) ? rest[rest.indexOf(`--${name}`) + 1] : undefined);
	if (!folderName || !rest.length) throw new Error(USAGE);
	const folder = resolve(folderName);
	if (!rest.includes('--stand-in')) return importVoice(folder, resolve(rest[0]), option('times') && resolve(option('times')));
	const read = standIn(folder, {speed: option('speed'), voice: option('voice')});
	writeWav(read, [shortenPauses(decode(read)[0], 34)]);
	return importVoice(folder, read);
};

try {
	main();
} catch (error) {
	console.error(error.message);
	process.exit(1);
}
