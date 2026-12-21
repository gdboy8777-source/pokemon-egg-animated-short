import {readFileSync, writeFileSync} from 'node:fs';

const [script, out] = process.argv.slice(2);
if (!script || !out) {
	console.error('node words.mjs <script.txt> <words.json>');
	process.exit(1);
}

const WORDS_A_SECOND = 3.3;
const PAUSE = {',': 0.1, ';': 0.14, ':': 0.14, '.': 0.3, '!': 0.3, '?': 0.32};

const syllables = (word) => Math.max(1, (word.toLowerCase().replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length);

const list = readFileSync(script, 'utf8').split(/\s+/).filter(Boolean);
const weights = list.map((word) => 0.55 + 0.45 * syllables(word));
const unit = list.length / WORDS_A_SECOND / weights.reduce((sum, v) => sum + v, 0);
const pauses = list.map((word) => PAUSE[word.at(-1)] ?? 0);
const spare = pauses.reduce((sum, v) => sum + v, 0) / list.length;
let at = 0.1;
const words = list.map((word, i) => {
	const start = Math.round(at * 100) / 100;
	at += Math.max(0.12, weights[i] * unit - spare) + pauses[i];
	return [word, start];
});
const seconds = Math.round(at * 100) / 100;
writeFileSync(out, `{\n "voice_seconds": ${seconds},\n "words": [\n${words.map((word) => `  ${JSON.stringify(word)}`).join(',\n')}\n ]\n}\n`);
console.log(`${list.length} words, about ${seconds} seconds at ${WORDS_A_SECOND} words a second. These times are temporary.`);
