import {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {drawBubbles} from './bubbles';
import {Captions} from './Captions';
import {addFaces} from './faces';
import {faceSharpness, pictureNumbers} from './measure';
import {buildRenderer, closeRenderer} from './pipeline';
import type {Plan, ShotPlan} from './plan';
import {Sheet} from './Sheet';
import {type BoxOnScreen, buildStage} from './stage';
import {forgetSurfaces} from './surfaces';

const say = (line: object) => console.debug(`KIT|${JSON.stringify(line)}`);

const ShotView: React.FC<{plan: Plan; shot: ShotPlan; frame: number}> = ({plan, shot, frame}) => {
	const {width, height, fps, measure} = plan;
	const canvas = useRef<HTMLCanvasElement>(null);
	const built = useMemo(() => {
		const started = performance.now();
		const hidden = document.createElement('canvas');
		const renderer = buildRenderer(hidden, width, height, plan.fine);
		let stage: ReturnType<typeof buildStage>;
		try {
			stage = buildStage(renderer, plan, shot, width, height);
		} catch (error) {
			const text = String((error as Error).message ?? error);
			throw text.includes('NAMES|') ? error : new Error(`NAMES|shot "${shot.name}": the kit stopped while it set up this shot: ${text}. Look at the newest change in this shot's file.|NAMES`);
		}
		if (measure) say({shot: shot.name, ...stage.report()});
		say({built: shot.name, seconds: Math.round(performance.now() - started) / 1000});
		return {renderer, stage, hidden};
	}, [plan, shot, width, height, measure]);
	useLayoutEffect(
		() => () => {
			forgetSurfaces();
			closeRenderer(built.renderer);
		},
		[built],
	);
	useLayoutEffect(() => {
		const pen = canvas.current!.getContext('2d', {willReadFrequently: measure})!;
		const t = frame / fps - shot.from;
		built.stage.draw(t);
		pen.imageSmoothingQuality = 'high';
		pen.drawImage(built.hidden, 0, 0, width, height);
		const bubbles = () => (shot.says.length ? drawBubbles(pen, shot.says, built.stage.talkers(), t, width, height) : []);
		if (!measure) {
			bubbles();
			return;
		}
		const since = frame - Math.ceil(shot.from * fps - 0.001);
		const every = Math.round(fps / 6);
		const full = plan.every_picture || since % every === 0;
		const figures = built.stage.measure(t, plan.every_picture || since % (every * 3) === 0);
		const sharp = full ? figures.map(({head, front}) => (front > 0.5 && head[2] - head[0] > width * 0.11 ? faceSharpness(canvas.current!, head) : null)) : null;
		const builds = built.stage.measureBuilds(t, full);
		const seen = [...figures.map(({body}) => body), ...builds.map(({box}) => box)].filter((box) => box[2] > 0 && box[3] > 0 && box[0] < width && box[1] < height);
		const subject = seen.length ? ([Math.min(...seen.map((box) => box[0])), Math.min(...seen.map((box) => box[1])), Math.max(...seen.map((box) => box[2])), Math.max(...seen.map((box) => box[3]))] as BoxOnScreen) : null;
		const picture = full ? pictureNumbers(canvas.current!, subject) : null;
		say({shot: shot.name, frame, blocked: full ? built.stage.viewBlocked(t) : null, bubbles: bubbles(), figures, things: built.stage.measureThings(t, full), builds, crowd: shot.crowds.length ? built.stage.measureCrowd() : null, crossings: full ? built.stage.measureCrossings() : [], sharp, picture, camera: built.stage.camera.matrixWorld.elements.slice(8, 15).map((v) => Math.round(v * 1000) / 1000)});
	}, [built, frame, fps, height, measure, plan.every_picture, shot, width]);
	return <canvas ref={canvas} width={width} height={height} style={{width, height}} />;
};

const clock = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;

export const Short: React.FC<Plan> = (plan) => {
	const frame = useCurrentFrame();
	const t = (frame + 0.01) / plan.fps;
	useMemo(() => addFaces(plan.faces), [plan.faces]);
	if (plan.sheet) return <Sheet plan={plan} />;
	const shot = plan.shots.findLast((entry) => t >= entry.from) ?? plan.shots[0];
	return (
		<AbsoluteFill style={{backgroundColor: '#000000'}}>
			<ShotView key={shot.name} plan={plan} shot={shot} frame={frame} />
			<Captions subtitles={plan.subtitles ?? []} t={t} width={plan.width} height={plan.height} measure={plan.measure} />
			{plan.preview ? <div style={{position: 'absolute', left: plan.width * 0.03, top: plan.height * 0.014, font: `600 ${plan.width * 0.026}px Consolas, monospace`, color: '#ffffff', textShadow: '0 0 4px #000, 0 0 2px #000'}}>{`${clock(t)} ${plan.preview}`}</div> : null}
		</AbsoluteFill>
	);
};
