// Generates the original blocky creature builds and the cast for the video.
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(ROOT, 'builds'), {recursive: true});
const P = (name, size, at, colour, extra = {}) => ({name, size, at, colour, ...extra});
const FACE = {draw: ['eyes', 'brows', 'mouth'], eyes: 'round'};
const save = (name, about, parts, extra = {}) => writeFileSync(join(ROOT, 'builds', `${name}.json`), JSON.stringify({about, ...extra, parts}, null, 1));

// Pikachu: yellow, tall black-tipped ears, red cheeks, zigzag tail
save('pikachu', 'yellow mouse-like creature, long ears with black tips, red cheeks, lightning tail', [
	P('body', [0.46, 0.5, 0.36], [0, 0.46, 0], '#f7d21f', {look: 'fur'}),
	P('belly', [0.34, 0.34, 0.04], [0, 0.44, 0.19], '#fbe98a', {on: 'body'}),
	P('head', [0.62, 0.5, 0.5], [0, 0.98, 0.04], '#f7d21f', {on: 'body', kind: 'head', look: 'fur', face: FACE}),
	P('ear', [0.12, 0.42, 0.07], [0.2, 1.4, 0], '#f7d21f', {pair: true, on: 'head', kind: 'ear', turn: [0, 0, -12]}),
	P('eartip', [0.12, 0.16, 0.075], [0.22, 1.54, 0], '#2a2118', {pair: true, on: 'ear', turn: [0, 0, -12]}),
	P('cheek', [0.12, 0.12, 0.05], [0.25, 0.9, 0.27], '#e8352e', {pair: true, shape: 'ball', on: 'head'}),
	P('arm', [0.11, 0.3, 0.12], [0.3, 0.5, 0.06], '#f7d21f', {pair: true, on: 'body', kind: 'arm'}),
	P('leg', [0.14, 0.2, 0.2], [0.14, 0.1, 0.04], '#f0c61a', {pair: true, on: 'body', kind: 'leg'}),
	P('tail1', [0.1, 0.3, 0.06], [0, 0.55, -0.26], '#8a5a24', {on: 'body', kind: 'tail', turn: [30, 0, 0]}),
	P('tail2', [0.34, 0.1, 0.06], [0.1, 0.8, -0.38], '#f7d21f', {on: 'tail1', turn: [0, 0, 10]}),
	P('tail3', [0.1, 0.3, 0.06], [0.24, 0.92, -0.4], '#f7d21f', {on: 'tail1'}),
	P('tail4', [0.42, 0.34, 0.07], [0.12, 1.14, -0.42], '#f7d21f', {on: 'tail1', turn: [0, 0, 8]}),
], {});
save('eevee', 'fluffy brown fox-like creature, big ears, cream collar fur, bushy tail', [
	P('body', [0.4, 0.4, 0.62], [0, 0.4, 0], '#b57a3c', {look: 'fur'}),
	P('collar', [0.46, 0.3, 0.2], [0, 0.5, 0.3], '#f3e2bf', {on: 'body', look: 'fur'}),
	P('head', [0.52, 0.44, 0.44], [0, 0.78, 0.36], '#b57a3c', {on: 'body', kind: 'head', look: 'fur', face: FACE}),
	P('ear', [0.14, 0.34, 0.08], [0.18, 1.1, 0.34], '#b57a3c', {pair: true, on: 'head', kind: 'ear', turn: [0, 0, -8]}),
	P('earin', [0.07, 0.2, 0.09], [0.18, 1.08, 0.36], '#4b2f1a', {pair: true, on: 'ear'}),
	P('leg', [0.12, 0.28, 0.12], [0.14, 0.14, 0.22], '#8e5a28', {pair: true, on: 'body', kind: 'leg'}),
	P('hindleg', [0.12, 0.28, 0.12], [0.14, 0.14, -0.22], '#8e5a28', {pair: true, on: 'body', kind: 'leg'}),
	P('tail', [0.22, 0.24, 0.5], [0, 0.55, -0.55], '#b57a3c', {on: 'body', kind: 'tail', look: 'fur', turn: [-25, 0, 0]}),
	P('tailtip', [0.24, 0.26, 0.16], [0, 0.66, -0.82], '#f3e2bf', {on: 'tail', look: 'fur', turn: [-25, 0, 0]}),
]);
save('charizard', 'big orange dragon, cream belly, blue-green wings, flame on tail', [
	P('body', [0.78, 0.9, 0.58], [0, 1.1, 0], '#f08a24', {look: 'scales'}),
	P('belly', [0.52, 0.7, 0.06], [0, 1.05, 0.3], '#f6d98f', {on: 'body'}),
	P('neck', [0.3, 0.4, 0.3], [0, 1.65, 0.1], '#f08a24', {on: 'body', kind: 'head'}),
	P('head', [0.52, 0.46, 0.56], [0, 1.95, 0.18], '#f08a24', {on: 'neck', kind: 'head', look: 'scales', face: {draw: ['eyes', 'brows'], eyes: 'round', raise: 0.1}}),
	P('snout', [0.34, 0.2, 0.28], [0, 1.88, 0.5], '#f4973a', {on: 'head'}),
	P('horn', [0.08, 0.22, 0.08], [0.16, 2.28, -0.06], '#f6efe0', {pair: true, shape: 'cone', on: 'head', turn: [-30, 0, 0]}),
	P('wing', [0.07, 0.9, 0.9], [0.55, 1.5, -0.3], '#2b8f9a', {pair: true, on: 'body', kind: 'wing'}),
	P('arm', [0.16, 0.5, 0.16], [0.5, 1.1, 0.2], '#f08a24', {pair: true, on: 'body', kind: 'arm'}),
	P('leg', [0.26, 0.6, 0.3], [0.24, 0.3, 0.05], '#e07a1c', {pair: true, on: 'body', kind: 'leg'}),
	P('tail', [0.2, 0.2, 0.9], [0, 0.55, -0.7], '#f08a24', {on: 'body', kind: 'tail', look: 'scales'}),
	P('flame', [0.26, 0.36, 0.26], [0, 0.75, -1.2], '#ffb02e', {on: 'tail', shape: 'cone', look: 'glow'}),
]);
save('ditto', 'pink gooey blob with a simple smiling face', [
	P('body', [0.7, 0.5, 0.7], [0, 0.28, 0], '#e9a6e8', {shape: 'ball', kind: 'body', face: {draw: ['eyes', 'mouth'], eyes: 'small', raise: -0.05}}),
	P('puddle', [0.95, 0.08, 0.9], [0, 0.04, 0], '#e18ee0', {shape: 'cylinder', shadow: false}),
	P('blob', [0.22, 0.2, 0.22], [0.3, 0.42, 0.1], '#e9a6e8', {shape: 'ball', on: 'body', kind: 'loose'}),
]);
save('snorlax', 'huge sleepy blue-green bear with cream belly', [
	P('body', [1.3, 1.1, 1.0], [0, 0.8, 0], '#35616d', {look: 'fur'}),
	P('belly', [0.9, 0.8, 0.08], [0, 0.78, 0.52], '#f2e3bf', {on: 'body'}),
	P('head', [0.9, 0.62, 0.7], [0, 1.6, 0.1], '#35616d', {on: 'body', kind: 'head', look: 'fur', face: {draw: ['eyes', 'mouth'], eyes: 'small'}}),
	P('face', [0.6, 0.34, 0.06], [0, 1.52, 0.46], '#f2e3bf', {on: 'head'}),
	P('ear', [0.2, 0.2, 0.1], [0.34, 1.98, 0], '#35616d', {pair: true, on: 'head', kind: 'ear'}),
	P('arm', [0.26, 0.6, 0.28], [0.75, 0.8, 0.15], '#35616d', {pair: true, on: 'body', kind: 'arm'}),
	P('leg', [0.3, 0.3, 0.4], [0.35, 0.15, 0.1], '#f2e3bf', {pair: true, on: 'body', kind: 'leg'}),
]);
save('gengar', 'round purple shadow creature with spikes, red eyes and a wide grin', [
	P('body', [0.8, 0.8, 0.6], [0, 0.55, 0], '#5b3a8f', {look: 'fur', face: {draw: ['eyes', 'brows', 'mouth'], eyes: 'wide'}}),
	P('spike', [0.12, 0.26, 0.1], [0.22, 1.08, 0], '#5b3a8f', {pair: true, shape: 'cone', on: 'body'}),
	P('midspike', [0.12, 0.3, 0.1], [0, 1.14, 0], '#5b3a8f', {shape: 'cone', on: 'body'}),
	P('arm', [0.14, 0.34, 0.14], [0.44, 0.5, 0.1], '#5b3a8f', {pair: true, on: 'body', kind: 'arm'}),
	P('leg', [0.18, 0.2, 0.22], [0.2, 0.1, 0.05], '#4b2f78', {pair: true, on: 'body', kind: 'leg'}),
]);
save('magikarp', 'orange fish with a gold whisker and big sad eyes', [
	P('body', [0.4, 0.55, 0.9], [0, 0.45, 0], '#ef6c2c', {kind: 'body', look: 'scales'}),
	P('head', [0.42, 0.45, 0.4], [0, 0.45, 0.5], '#ef6c2c', {on: 'body', kind: 'head', face: {draw: ['eyes', 'brows'], eyes: 'wide', side: 'front'}}),
	P('whisker', [0.35, 0.04, 0.04], [0.26, 0.4, 0.62], '#f6e5a0', {pair: true, on: 'head'}),
	P('fin', [0.06, 0.3, 0.3], [0, 0.82, 0], '#e8d3a0', {on: 'body', kind: 'segment'}),
	P('tail', [0.06, 0.5, 0.36], [0, 0.45, -0.6], '#e8d3a0', {on: 'body', kind: 'tail'}),
], {ground: true});
save('jigglypuff', 'round pink balloon-like creature with a curl of fur', [
	P('body', [0.7, 0.7, 0.64], [0, 0.4, 0], '#f7b6cf', {shape: 'ball', kind: 'head', look: 'fur', face: {draw: ['eyes', 'brows', 'mouth'], eyes: 'wide'}}),
	P('ear', [0.14, 0.22, 0.08], [0.22, 0.82, 0], '#f7b6cf', {pair: true, shape: 'cone', on: 'body', kind: 'ear'}),
	P('curl', [0.14, 0.14, 0.12], [0, 0.82, 0.18], '#f7b6cf', {shape: 'ball', on: 'body'}),
	P('foot', [0.16, 0.1, 0.2], [0.18, 0.05, 0.1], '#f7b6cf', {pair: true, on: 'body', kind: 'leg'}),
]);
save('psyduck', 'yellow duck with a cream beak, hands on its head', [
	P('body', [0.44, 0.5, 0.36], [0, 0.4, 0], '#f2cf3c', {look: 'fur'}),
	P('head', [0.5, 0.44, 0.44], [0, 0.88, 0.06], '#f2cf3c', {on: 'body', kind: 'head', face: {draw: ['eyes', 'brows'], eyes: 'wide', raise: 0.1}}),
	P('beak', [0.34, 0.14, 0.22], [0, 0.78, 0.36], '#f6e7c0', {on: 'head'}),
	P('arm', [0.1, 0.28, 0.1], [0.28, 0.5, 0.06], '#f2cf3c', {pair: true, on: 'body', kind: 'arm'}),
	P('leg', [0.14, 0.14, 0.26], [0.12, 0.07, 0.08], '#f6e7c0', {pair: true, on: 'body', kind: 'leg'}),
]);
save('egg', 'cream pokemon egg with green spots', [
	P('shell', [0.38, 0.52, 0.38], [0, 0.28, 0], '#f6efd8', {shape: 'ball', kind: 'body'}),
	P('spot', [0.12, 0.12, 0.05], [0.12, 0.34, 0.17], '#6fbf73', {shape: 'ball', on: 'shell'}),
	P('spot2', [0.1, 0.1, 0.05], [-0.1, 0.2, 0.17], '#6fbf73', {shape: 'ball', on: 'shell'}),
	P('spot3', [0.08, 0.08, 0.05], [-0.06, 0.46, 0.14], '#6fbf73', {shape: 'ball', on: 'shell'}),
]);
save('vending', 'big red vending machine with a glowing window and a panel door', [
	P('body', [1.0, 1.9, 0.8], [0, 0.95, 0], '#d8362f', {kind: 'body', look: 'metal'}),
	P('window', [0.7, 1.0, 0.05], [-0.06, 1.15, 0.41], '#9fe2f5', {on: 'body', look: 'glass'}),
	P('drinks', [0.6, 0.8, 0.04], [-0.06, 1.15, 0.38], '#f6c13a', {on: 'body', look: 'stripes', trim: '#4aa3df'}),
	P('panel', [0.7, 0.4, 0.05], [-0.06, 0.42, 0.41], '#2b2f3a', {on: 'body'}),
	P('buttons', [0.14, 0.7, 0.05], [0.37, 1.1, 0.41], '#e8e8e8', {on: 'body'}),
	P('top', [0.9, 0.2, 0.7], [0, 2.0, 0], '#fff3d0', {on: 'body', look: 'glow'}),
	P('eye', [0.16, 0.16, 0.03], [0.2, 1.55, 0.43], '#ffffff', {on: 'body', shape: 'ball'}),
	P('eye2', [0.16, 0.16, 0.03], [-0.3, 1.55, 0.43], '#ffffff', {on: 'body', shape: 'ball'}),
	P('sweat', [0.1, 0.18, 0.05], [0.42, 1.75, 0.43], '#79d2ff', {on: 'body', shape: 'ball'}),
], {});
// worn pieces for the night forms
save('ears_yellow', 'yellow mouse ears with black tips', [P('ear', [0.1, 0.4, 0.06], [0.16, 0.2, 0], '#f7d21f', {pair: true, turn: [0, 0, -14], kind: 'ear'}), P('tip', [0.11, 0.14, 0.07], [0.2, 0.36, 0], '#2a2118', {pair: true, turn: [0, 0, -14], on: 'ear'})], {ground: false});
save('tail_bolt', 'a lightning bolt tail', [P('a', [0.1, 0.34, 0.06], [0, 0.1, 0], '#8a5a24'), P('b', [0.3, 0.1, 0.06], [0.1, 0.3, 0], '#f7d21f', {on: 'a'}), P('c', [0.1, 0.3, 0.06], [0.2, 0.42, 0], '#f7d21f', {on: 'a'}), P('d', [0.34, 0.3, 0.07], [0.1, 0.62, 0], '#f7d21f', {on: 'a', turn: [0, 0, 10]})], {ground: false});
save('ears_brown', 'big fluffy brown fox ears', [P('ear', [0.14, 0.34, 0.08], [0.16, 0.18, 0], '#b57a3c', {pair: true, kind: 'ear', turn: [0, 0, -8]}), P('in', [0.07, 0.2, 0.09], [0.16, 0.16, 0.02], '#f3e2bf', {pair: true, on: 'ear'})], {ground: false});
save('tail_fluff', 'fluffy cream-tipped tail', [P('t', [0.22, 0.22, 0.5], [0, 0.1, -0.2], '#b57a3c', {kind: 'tail', look: 'fur'}), P('tip', [0.24, 0.24, 0.16], [0, 0.1, -0.5], '#f3e2bf', {on: 't', look: 'fur'})], {ground: false});
save('wings_dragon', 'big blue-green dragon wings', [P('wing', [0.07, 0.9, 1.0], [0.55, 0.35, -0.3], '#2b8f9a', {pair: true, kind: 'wing', turn: [0, 0, 6]}), P('rib', [0.09, 0.9, 0.07], [0.6, 0.35, -0.3], '#f08a24', {pair: true, on: 'wing'})], {ground: false});
save('tail_flame', 'orange tail with a flame', [P('t', [0.16, 0.16, 0.7], [0, 0.0, -0.45], '#f08a24', {kind: 'tail'}), P('f', [0.24, 0.32, 0.24], [0, 0.15, -0.9], '#ffb02e', {on: 't', shape: 'cone', look: 'glow'})], {ground: false});
save('tracker', 'a black wrist band with a blinking red light', [P('band', [0.14, 0.05, 0.14], [0, 0, 0], '#23262e'), P('light', [0.05, 0.03, 0.05], [0, 0.04, 0], '#ff3030', {shape: 'ball', look: 'glow', on: 'band'})], {ground: false});
save('badge', 'a gold championship badge', [P('disc', [0.2, 0.03, 0.2], [0, 0.0, 0], '#f2b92e', {shape: 'cylinder', look: 'metal'}), P('gem', [0.08, 0.04, 0.08], [0, 0.02, 0], '#e8352e', {shape: 'ball', on: 'disc'})], {ground: false});

const person = (o) => o;
const cast = {
	mc: person({skin: '#f1c7a1', height: 0.82, hair: {style: 'swept', colour: '#5a3519'}, top: {kind: 'hoodie', colour: '#e8574a', trim: '#fff3cf', emblem: 'star', second: '#ffd24a'}, legs: {kind: 'jeans', colour: '#2f4f86'}, shoes: '#f4f2ec'}),
	nurse: {skin: '#e6b48d', hair: {style: 'bun', colour: '#2b2b33'}, top: {kind: 'blazer', colour: '#e8f4f2', trim: '#4fb9a6'}, legs: {kind: 'trousers', colour: '#4fb9a6'}, shoes: '#f4f2ec', extras: [{kind: 'glasses', colour: '#333333'}]},
	nico: {skin: '#d9a173', height: 0.85, hair: {style: 'mop', colour: '#1d1d24'}, top: {kind: 'tee', colour: '#3aa56b', trim: '#e9f7ee'}, legs: {kind: 'shorts', colour: '#4a4f5c'}, shoes: '#d23b32'},
	aria: {skin: '#f3c9a4', height: 0.85, hair: {style: 'pigtails', colour: '#d96aa0', band: '#ffffff'}, top: {kind: 'knit', colour: '#f4a6c8', trim: '#ffffff', emblem: 'heart', second: '#ffffff'}, legs: {kind: 'skirt', colour: '#6b4aa8'}, shoes: '#ffffff'},
	axel: {skin: '#f3c9a4', height: 0.9, hair: {style: 'spiky', colour: '#e8c24a'}, top: {kind: 'blazer', colour: '#1f2a4d', trim: '#e6c35a'}, legs: {kind: 'trousers', colour: '#2a2f44'}, shoes: '#111111', extras: [{kind: 'chain'}]},
	pika_h: {skin: '#f5d6b0', height: 0.9, hair: {style: 'spiky', colour: '#f7d21f'}, top: {kind: 'puffer', colour: '#3aa56b', trim: '#e9f7ee'}, legs: {kind: 'track', colour: '#2a2118'}, shoes: '#e8352e'},
	mochi_h: {skin: '#f1c7a1', height: 0.82, hair: {style: 'curls', colour: '#b57a3c'}, top: {kind: 'knit', colour: '#f3e2bf', trim: '#b57a3c'}, legs: {kind: 'skirt', colour: '#8e5a28'}, shoes: '#8e5a28'},
	zard_h: {skin: '#f0b98f', height: 1.08, hair: {style: 'spiky', colour: '#f08a24'}, top: {kind: 'hoodie', colour: '#f08a24', trim: '#f6d98f'}, legs: {kind: 'track', colour: '#2b3140'}, feet: {kind: 'boots', colour: '#3a2a20'}},
	ditto_h: {skin: '#f4cfe6', height: 0.88, hair: {style: 'mop', colour: '#ff8fc8'}, top: {kind: 'hoodie', colour: '#7b35a8', trim: '#f6efe0', emblem: 'wave', second: '#e9a6e8'}, legs: {kind: 'jeans', colour: '#3a3f56'}, shoes: '#f4f2ec'},
	ditto_me: {skin: '#f1c7a1', height: 0.82, hair: {style: 'swept', colour: '#5a3519'}, top: {kind: 'hoodie', colour: '#e8574a', trim: '#fff3cf', emblem: 'star', second: '#ffd24a'}, legs: {kind: 'jeans', colour: '#2f4f86'}, shoes: '#f4f2ec'},
	vex: {skin: '#e9b995', height: 1.05, hair: {style: 'swept', colour: '#2fd6c2'}, top: {kind: 'jersey', colour: '#16161d', trim: '#ff4d5e', emblem: 'bolt', second: '#ffd24a'}, legs: {kind: 'track', colour: '#16161d'}, hat: {kind: 'headphones', colour: '#ff4d5e'}, shoes: '#ffffff', extras: [{kind: 'chain'}]},
	mimo: {skin: '#f6f1ee', height: 0.95, hair: {style: 'bun', colour: '#ff6f8f'}, top: {kind: 'blazer', colour: '#2d3e6b', trim: '#ffffff', emblem: 'shield', second: '#ffd24a'}, legs: {kind: 'trousers', colour: '#2d3e6b'}, hat: {kind: 'bow', colour: '#e8352e'}, shoes: '#ffffff'},
	mom: {skin: '#e9b995', hair: {style: 'long', colour: '#3a2418'}, top: {kind: 'plaid', colour: '#c4584a', trim: '#f3d9a8'}, legs: {kind: 'jeans', colour: '#46506a'}, shoes: '#6b4a32', extras: [{kind: 'apron', colour: '#f6efe0'}]},
	eli: {skin: '#f3c9a4', height: 0.6, hair: {style: 'mop', colour: '#7a4a22'}, top: {kind: 'overalls', colour: '#4a8fd0', trim: '#fff3cf'}, legs: {kind: 'shorts', colour: '#3a5f8f'}, hat: {kind: 'beanie', colour: '#ffd24a'}, shoes: '#d23b32'},
	june: {skin: '#ecc6a0', height: 0.95, hair: {style: 'bun', colour: '#d8d4cc'}, top: {kind: 'knit', colour: '#7ab57a', trim: '#f6efe0'}, legs: {kind: 'trousers', colour: '#5a4a3a'}, shoes: '#6b4a32', extras: [{kind: 'glasses', colour: '#b0833a'}]},
	crowd_dummy: {skin: '#f3c9a4', hair: {style: 'buzz', colour: '#222222'}, top: {kind: 'tee', colour: '#888888'}, legs: {kind: 'jeans', colour: '#335577'}, shoes: '#ffffff'},
};
delete cast.crowd_dummy;
writeFileSync(join(ROOT, 'cast.json'), JSON.stringify(cast, null, 1));
console.log('assets written');
save('hoodie_wrap', 'a tiny red hoodie wrapped on the egg', [P('wrap', [0.44, 0.3, 0.44], [0, 0, 0], '#e8574a', {shape: 'cylinder', look: 'cloth'}), P('hood', [0.2, 0.14, 0.12], [0, 0.18, -0.2], '#d8452c', {on: 'wrap', look: 'cloth'})], {ground: false});
const lucas = {skin: '#f3c9a4', height: 0.95, hair: {style: 'afro', colour: '#ff7b00'}, top: {kind: 'jersey', colour: '#3a6fd8', trim: '#ffffff'}, legs: {kind: 'jeans', colour: '#2b2f3a'}, shoes: '#ffffff'};
const c2 = JSON.parse((await import('node:fs')).readFileSync(join(ROOT, 'cast.json'), 'utf8'));
c2.lucas = lucas;
writeFileSync(join(ROOT, 'cast.json'), JSON.stringify(c2, null, 1));
