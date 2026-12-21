import {resolve} from 'node:path';
import {resolveShort} from './resolve.mjs';
const {plan, unposed} = resolveShort(resolve(process.argv[2]), {quality: 'full', final: true});
console.log(`OK ${plan.shots.length} shots, ${plan.frames} frames @${plan.fps}, ${plan.width}x${plan.height}, subtitles ${plan.subtitles.length}, unposed ${unposed.length}`);
