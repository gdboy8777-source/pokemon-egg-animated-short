import {randomInt} from 'node:crypto';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const USED = join(HERE, 'shorts', 'ideas-used.json');
const {parts} = JSON.parse(readFileSync(join(HERE, 'library', 'ideas.json'), 'utf8'));
const topic = process.argv.slice(2).join(' ').trim();

const used = existsSync(USED) ? JSON.parse(readFileSync(USED, 'utf8')) : [];
const spent = new Set(used.slice(-12).flatMap((card) => Object.values(card)));

const draw = (list, taken) => {
	const fresh = list.filter((entry) => !spent.has(entry) && !taken.has(entry));
	const from = fresh.length ? fresh : list;
	return from[randomInt(from.length)];
};

const cards = [];
const taken = new Set();
for (let i = 0; i < 3; i++) {
	const card = Object.fromEntries(Object.entries(parts).map(([part, list]) => [part, draw(list, taken)]));
	Object.values(card).forEach((value) => taken.add(value));
	cards.push(card);
}

if (existsSync(dirname(USED))) writeFileSync(USED, JSON.stringify([...used, ...cards], null, 1));
if (topic) console.log(`Topic: ${topic}\n`);
cards.forEach((card, i) => console.log(`Card ${i + 1}\n${Object.entries(card).map(([part, value]) => `  ${part.replaceAll('_', ' ')}: ${value}`).join('\n')}\n`));
console.log('Write one idea from each card. Bend a card until it makes sense, and keep at least five of its parts.');
