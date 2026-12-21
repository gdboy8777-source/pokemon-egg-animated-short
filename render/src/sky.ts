import {
	BackSide,
	CircleGeometry,
	Color,
	DoubleSide,
	Group,
	HalfFloatType,
	LinearFilter,
	Mesh,
	MeshBasicMaterial,
	NoBlending,
	OrthographicCamera,
	PlaneGeometry,
	PMREMGenerator,
	Scene,
	ShaderMaterial,
	SphereGeometry,
	Vector3,
	type WebGLRenderer,
	WebGLRenderTarget,
} from 'three';
import {seeded} from './pen';

export type SkyLook = {
	sun: [number, number, number];
	zenith: string;
	horizon: string;
	haze: string;
	sunColour: string;
	cloudLit: string;
	cloudShade: string;
	clouds: number;
	wisps: number;
	disc: number;
	glow: number;
	stars: number;
	ground: string;
};

const NOISE = `
	float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
	float noise(vec2 p) {
		vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
		return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
	}
	float fbm(vec2 p) { float s = 0.0; float w = 0.5; for (int i = 0; i < 5; i++) { s += noise(p) * w; p = p * 2.03 + 17.1; w *= 0.5; } return s; }`;

const domeFragment = `
	uniform vec3 sunDir; uniform vec3 zenith; uniform vec3 horizon; uniform vec3 haze; uniform vec3 sunColour;
	uniform vec3 cloudLit; uniform float wisps; uniform float disc; uniform float glow; uniform float stars;
	varying vec3 vDir;
	${NOISE}
	void main() {
		vec3 d = normalize(vDir);
		float h = max(d.y, 0.0);
		vec3 c = mix(horizon, zenith, pow(h, 0.5));
		float s = max(dot(d, sunDir), 0.0);
		c += sunColour * (pow(s, 5.0) * 0.28 + pow(s, 40.0) * 0.7) * glow;
		if (d.y > 0.0) {
			vec2 p = d.xz / (d.y + 0.16);
			float streak = fbm(vec2(p.x * 0.7 + p.y * 0.5, p.y * 2.6 - p.x * 1.1) + 4.0);
			float thin = smoothstep(0.52, 0.86, streak) * smoothstep(0.04, 0.3, d.y) * wisps;
			c = mix(c, cloudLit, thin * 0.55);
			vec2 cell = floor(d.xz / (d.y + 0.4) * 150.0);
			float star = step(0.9965, hash(cell)) * smoothstep(0.02, 0.35, d.y) * (0.4 + 0.6 * hash(cell + 3.0));
			c += star * stars;
		}
		c += sunColour * smoothstep(0.9991, 0.99945, s) * disc;
		c = mix(c, haze, exp(-h * 11.0) * 0.85);
		if (d.y < 0.0) c = haze;
		gl_FragColor = vec4(c, 1.0);
	}`;

const sunOf = (look: SkyLook) => new Vector3(...look.sun).normalize();

const domeMaterial = (look: SkyLook, disc: boolean) =>
	new ShaderMaterial({
		side: BackSide,
		depthWrite: false,
		fog: false,
		uniforms: {
			sunDir: {value: sunOf(look)},
			zenith: {value: new Color(look.zenith)},
			horizon: {value: new Color(look.horizon)},
			haze: {value: new Color(look.haze)},
			sunColour: {value: new Color(look.sunColour)},
			cloudLit: {value: new Color(look.cloudLit)},
			wisps: {value: look.wisps},
			disc: {value: disc ? look.disc : 0},
			glow: {value: look.glow},
			stars: {value: disc ? look.stars : 0},
		},
		vertexShader: 'varying vec3 vDir; void main() { vDir = (modelMatrix * vec4(position, 0.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
		fragmentShader: domeFragment,
	});

const cloudFragment = `
	uniform vec4 puffs[14]; uniform vec3 toSun; uniform vec3 lit; uniform vec3 shade; uniform vec3 under; uniform float seed;
	varying vec2 vUv;
	float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
	float cell(vec3 x) {
		vec3 i = floor(x); vec3 f = fract(x); float near = 1.0;
		for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) {
			vec3 g = vec3(float(a), float(b), float(c));
			vec3 o = vec3(hash3(i + g), hash3(i + g + 19.7), hash3(i + g + 41.3));
			vec3 d = g + o - f;
			near = min(near, dot(d, d));
		}
		return sqrt(near);
	}
	float billow(vec3 p) { return cell(p) * 0.6 + cell(p * 2.3 + 4.1) * 0.28 + cell(p * 5.1 + 9.7) * 0.14; }
	float body(vec3 p) {
		float near = 1e3;
		for (int i = 0; i < 14; i++) {
			float d = length((p - puffs[i].xyz) * vec3(1.0, 1.15, 1.0)) - puffs[i].w;
			float k = 0.09;
			float h = clamp(0.5 + 0.5 * (near - d) / k, 0.0, 1.0);
			near = mix(near, d, h) - k * h * (1.0 - h);
		}
		return max(near, -(p.y + 0.3) * 0.9);
	}
	float density(vec3 p) {
		float d = body(p);
		if (d > 0.13) return 0.0;
		float level = p.y + 0.05 * sin(p.x * 5.0 + seed) + 0.025 * sin(p.x * 11.0 - seed * 2.0);
		float above = smoothstep(-0.3, -0.04, level);
		float edge = mix(0.02, 0.13, above) - billow(p * 4.6 + seed) * mix(0.06, 0.3, above);
		return clamp((-d + edge) * 8.0, 0.0, 1.0) * smoothstep(-0.36, -0.2, level);
	}
	float coarse(vec3 p) { return clamp((-body(p) + 0.02) * 5.0, 0.0, 1.0); }
	void main() {
		vec2 uv = (vUv - 0.5) * vec2(2.2, 1.1);
		float clear = 1.0;
		vec3 sum = vec3(0.0);
		float stride = 1.3 / 44.0;
		for (int i = 0; i < 44; i++) {
			vec3 p = vec3(uv, 0.65 - (float(i) + 0.5) * stride);
			float d = density(p);
			if (d < 0.01) continue;
			float blocked = 0.0;
			for (int k = 1; k <= 5; k++) blocked += coarse(p + toSun * float(k) * 0.07) * 0.34;
			blocked += density(p + toSun * 0.045) * 0.75;
			float light = exp(-blocked * 1.5);
			vec3 tone = mix(mix(under, shade, smoothstep(-0.28, 0.12, p.y)), lit, light);
			float a = 1.0 - exp(-d * stride * 34.0);
			sum += tone * a * clear;
			clear *= 1.0 - a;
			if (clear < 0.02) break;
		}
		vec2 rim = smoothstep(vec2(0.5), vec2(0.42), abs(vUv - 0.5));
		gl_FragColor = vec4(sum, 1.0 - clear) * rim.x * rim.y;
	}`;

const puffLayout = (seed: number) => {
	const roll = seeded(seed * 7919 + 13);
	return Array.from({length: 14}, (_, i) => {
		const x = -0.78 + (i / 13) * 1.56 + (roll() - 0.5) * 0.16;
		const rise = Math.max(0, 1 - (x / 0.9) ** 2);
		const r = 0.1 + 0.12 * rise + roll() * 0.07;
		return [x, -0.24 + rise * roll() * 0.4, (roll() - 0.5) * 0.34, r];
	});
};

const bakeCloud = (renderer: WebGLRenderer, look: SkyLook, seed: number, toSun: Vector3) => {
	const wide = renderer.getPixelRatio() > 1 ? 1280 : 640;
	const target = new WebGLRenderTarget(wide, wide / 2, {type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter});
	const lit = new Color(look.cloudLit);
	const shade = new Color(look.cloudShade);
	const material = new ShaderMaterial({
		depthTest: false,
		blending: NoBlending,
		uniforms: {
			puffs: {value: puffLayout(seed).flat()},
			toSun: {value: toSun},
			lit: {value: lit},
			shade: {value: shade},
			under: {value: shade.clone().multiplyScalar(0.72)},
			seed: {value: (seed * 3.7) % 41},
		},
		vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
		fragmentShader: cloudFragment,
	});
	const scene = new Scene();
	scene.add(new Mesh(new PlaneGeometry(2, 2), material));
	renderer.setRenderTarget(target);
	renderer.render(scene, new OrthographicCamera(-1, 1, 1, -1, 0, 1));
	renderer.setRenderTarget(null);
	material.dispose();
	return target.texture;
};

const cloudRing = (renderer: WebGLRenderer, look: SkyLook) => {
	const group = new Group();
	const roll = seeded(77);
	const sun = sunOf(look);
	for (let i = 0; i < look.clouds; i++) {
		const tier = i % 3;
		const azimuth = (i / look.clouds) * Math.PI * 2 * 3 + tier * 0.7 + roll() * 0.5;
		const elevation = [0.1, 0.24, 0.45][tier] + roll() * [0.05, 0.09, 0.14][tier];
		const radius = 420;
		const width = radius * [0.42, 0.62, 0.85][tier] * (0.75 + roll() * 0.5);
		const cloud = new Mesh(new PlaneGeometry(width, width * 0.5));
		cloud.position.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation)).multiplyScalar(radius);
		cloud.lookAt(0, 0, 0);
		cloud.updateMatrixWorld(true);
		const toSun = sun.clone().applyQuaternion(cloud.quaternion.clone().invert());
		toSun.z = Math.max(toSun.z, -0.35);
		const material = new MeshBasicMaterial({map: bakeCloud(renderer, look, i + 1, toSun.normalize()), transparent: true, premultipliedAlpha: true, depthWrite: false, fog: false, side: DoubleSide});
		const faded = new Color(look.haze);
		material.color.setScalar(1).lerp(faded, tier === 0 ? 0.22 : 0.04);
		cloud.material = material;
		cloud.renderOrder = -6 + tier * 0.1;
		cloud.userData.flat = true;
		group.add(cloud);
	}
	return group;
};

export const buildSky = (renderer: WebGLRenderer, look: SkyLook) => {
	const group = new Group();
	const dome = new Mesh(new SphereGeometry(500, 64, 32), domeMaterial(look, true));
	dome.frustumCulled = false;
	dome.renderOrder = -10;
	dome.userData.flat = true;
	group.add(dome);
	if (look.clouds) group.add(cloudRing(renderer, look));
	return group;
};

export const skyLight = (renderer: WebGLRenderer, look: SkyLook) => {
	const scene = new Scene();
	scene.add(new Mesh(new SphereGeometry(50, 48, 24), domeMaterial(look, false)));
	const ground = new Mesh(new CircleGeometry(49, 48), new MeshBasicMaterial({color: look.ground}));
	ground.rotation.x = -Math.PI / 2;
	ground.position.y = -1;
	scene.add(ground);
	const baker = new PMREMGenerator(renderer);
	const target = baker.fromScene(scene, 0.02, 0.1, 200);
	baker.dispose();
	return target.texture;
};
