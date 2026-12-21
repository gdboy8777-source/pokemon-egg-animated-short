// node render/finish.mjs <short folder> <shards folder> <output.mp4>
// Joins the silent shard videos made by `short.mjs --frames a b --nomix` and mixes voice, music and sound effects.
import {spawnSync} from 'node:child_process';
import {readdirSync, writeFileSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {mixShort, soundLine} from '../sound/mix.mjs';
import {ffmpeg} from '../sound/audio.mjs';
import {resolveShort} from './resolve.mjs';

const [folder, shards, out] = process.argv.slice(2).map((p) => resolve(p));
const {plan} = resolveShort(folder, {quality: 'full', final: true});
const files = readdirSync(shards).filter((f) => /^shard-\d+-silent\.mp4$/.test(f)).sort();
if (!files.length) throw new Error('no shards found');
const list = join(shards, 'list.txt');
writeFileSync(list, files.map((f) => `file '${join(shards, f)}'`).join('\n'));
const silent = join(shards, 'all-silent.mp4');
ffmpeg(['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
const seconds = Number(String(ffmpeg(['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', silent], 'ffprobe')).trim());
console.log(`joined ${files.length} shards, ${seconds.toFixed(2)} s (plan ${(plan.frames / plan.fps).toFixed(2)} s)`);
const mixed = mixShort({folder, plan, silent, out, from: 0});
console.log(soundLine(mixed));
console.log(`video ${out}`);
