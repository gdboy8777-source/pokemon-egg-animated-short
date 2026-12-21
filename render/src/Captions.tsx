import {loadFont} from '@remotion/google-fonts/Poppins';
import {AbsoluteFill} from 'remotion';
import type {Plan} from './plan';

const {fontFamily} = loadFont('normal', {weights: ['600', '700'], subsets: ['latin']});

const ACCENTS: Record<string, string> = {
	Narrator: '#ffd24a',
	'Main Character': '#5ec8ff',
	Ditto: '#d58bff',
	Pikachu: '#ffe14d',
	Vex: '#ff6a5e',
	Nico: '#7fe3a0',
	Aria: '#ff9ed2',
	Mochi: '#e6a56b',
	Axel: '#ff9a3c',
	Charizard: '#ff8a3c',
	Mimo: '#ff8fa8',
	Nurse: '#8fe3d6',
	Mom: '#ffb3a0',
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (x: number) => 1 - (1 - x) ** 3;

export const Captions: React.FC<{subtitles: NonNullable<Plan['subtitles']>; t: number; width: number; height: number; measure: boolean}> = ({subtitles, t, width, height}) => {
	const chunk = subtitles.find((entry) => t >= entry.start - 0.04 && t < entry.end);
	if (!chunk) return null;
	const k = height / 1080;
	const accent = ACCENTS[chunk.speaker] ?? '#ffd24a';
	const fadeIn = easeOut(clamp((t - (chunk.start - 0.04)) / 0.16));
	const fadeOut = clamp((chunk.end - t) / 0.14);
	const opacity = Math.min(fadeIn, fadeOut);
	const label = chunk.speaker === 'Narrator' ? '' : chunk.speaker === 'Main Character' ? 'ME' : chunk.speaker.toUpperCase();
	return (
		<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 54 * k, pointerEvents: 'none'}}>
			<div style={{opacity, transform: `translateY(${(1 - fadeIn) * 14 * k}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 * k, maxWidth: width * 0.84}}>
				{label ? <div style={{fontFamily, fontWeight: 700, fontSize: 21 * k, letterSpacing: 4 * k, color: '#10131f', background: accent, padding: `${4 * k}px ${16 * k}px`, borderRadius: 99, boxShadow: '0 4px 14px rgba(0,0,0,.35)'}}>{label}</div> : null}
				<div style={{fontFamily, fontWeight: 700, fontSize: 56 * k, lineHeight: 1.18, textAlign: 'center', padding: `${13 * k}px ${34 * k}px ${15 * k}px`, borderRadius: 26 * k, background: 'linear-gradient(180deg, rgba(14,16,32,.72), rgba(8,9,20,.82))', border: `${1.5 * k}px solid rgba(255,255,255,.16)`, boxShadow: `0 ${10 * k}px ${34 * k}px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.12)`, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 0.28 * 56 * k, whiteSpace: 'pre'}}>
					{chunk.words.map((word, i) => {
						const said = t >= word.start;
						const age = t - word.start;
						const active = said && t < word.end + 0.02 && age < 0.9;
						const pop = said ? 1 + 0.075 * Math.sin(Math.PI * clamp(age / 0.2)) ** 1 * (age < 0.2 ? 1 : 0) : 1;
						const glow = active ? clamp(1 - Math.max(0, age - 0.25) / 0.4, 0.55, 1) : 0;
						const colour = active ? accent : said ? '#ffffff' : 'rgba(255,255,255,0.46)';
						return (
							<span key={i} style={{display: 'inline-block', transform: `scale(${pop}) translateY(${said ? 0 : 1.5 * k}px)`, transformOrigin: '50% 80%', color: colour, textShadow: active ? `0 0 ${18 * k * glow}px ${accent}88, 0 ${2 * k}px ${4 * k}px rgba(0,0,0,.6)` : `0 ${2 * k}px ${4 * k}px rgba(0,0,0,.55)`, transition: 'none'}}>
								{word.text}
							</span>
						);
					})}
				</div>
			</div>
		</AbsoluteFill>
	);
};
