import {Composition} from 'remotion';
import {checkNames, NAMES} from './names';
import type {Plan} from './plan';
import {Short} from './Short';

const EMPTY: Plan = {name: 'empty', fps: 30, width: 1920, height: 1080, frames: 1, fine: false, preview: '', cast: {}, builds: {}, faces: {}, captions: [], shots: [], sheet: null, measure: false, every_picture: false};

export const Root: React.FC = () => (
	<Composition
		id="Short"
		component={Short}
		defaultProps={EMPTY}
		durationInFrames={1}
		fps={30}
		width={1920}
		height={1080}
		calculateMetadata={({props}) => {
			if (props.sheet?.kind === 'names') console.debug(`KIT|${JSON.stringify({names: NAMES})}`);
			checkNames(props);
			return {durationInFrames: props.frames, fps: props.fps, width: props.width, height: props.height};
		}}
	/>
);
