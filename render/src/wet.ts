import {LinearMipmapLinearFilter, type Matrix4, type MeshStandardMaterial, type PerspectiveCamera, PlaneGeometry, type Scene, type WebGLRenderer} from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';

export type Wet = {cover: number; shore?: number};
export type Mirror = {draw: (renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera) => void; wet: (material: MeshStandardMaterial, amount: Wet) => void; time: {value: number}};

const GROUND_NOISE = `
	float gHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
	float gNoise(vec2 p) {
		vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
		return mix(mix(gHash(i), gHash(i + vec2(1, 0)), f.x), mix(gHash(i + vec2(0, 1)), gHash(i + vec2(1, 1)), f.x), f.y);
	}
	float gFbm(vec2 p) { float s = 0.0; float w = 0.5; for (int i = 0; i < 5; i++) { s += gNoise(p) * w; p = p * 2.07 + 9.3; w *= 0.5; } return s; }`;

const WATER = `
	vec2 gp = vGround.xz;
	float pool = gFbm(gp * 0.42 + 3.7);
	float edge = mix(0.92, 0.36, wetCover);
	float water = wetCover > 0.0 ? smoothstep(edge, edge + 0.022, pool) : 0.0;
	float damp = wetCover > 0.0 ? smoothstep(edge - 0.16, edge, pool) : 0.0;
	float deep = 0.0;
	float foam = 0.0;
	if (shoreLine < 900.0) {
		float lap = sin(rippleTime * 0.9) * 0.22;
		float reach = gp.y - shoreLine + (gFbm(vec2(gp.x * 0.22, 1.7)) - 0.5) * 3.4 + lap;
		float sheet = smoothstep(0.0, 0.05, reach);
		water = max(water, sheet);
		damp = max(damp, smoothstep(-1.9, 0.0, reach));
		deep = smoothstep(0.6, 9.0, reach);
		float lace = gFbm(gp * 3.1 + vec2(0.0, rippleTime * 0.12));
		foam = smoothstep(0.16, 0.0, abs(reach - 0.05)) * smoothstep(0.34, 0.6, lace);
		float second = abs(fract(reach * 0.34 - rippleTime * 0.05 + lace * 0.5) - 0.5);
		foam = max(foam, smoothstep(0.04, 0.0, second) * smoothstep(0.4, 0.62, lace) * sheet * 0.75);
	}
	diffuseColor.rgb *= mix(1.0, 0.6, damp);
	diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.4, 0.62, 0.66), water);
	diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02, 0.2, 0.22), deep * 0.9);
	diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.94), foam);
	roughnessFactor = mix(mix(roughnessFactor, 0.42, damp), 0.03, water);
	roughnessFactor = mix(roughnessFactor, 0.8, foam);`;

const REFLECT = `
	{
		float film = 1.0 - smoothstep(0.05, 0.3, roughnessFactor);
		if (film > 0.001) {
			float ripple = sin(gp.x * 9.0 + gp.y * 5.0 + rippleTime * 1.7) + sin(gp.y * 13.0 - gp.x * 4.0 - rippleTime * 2.1) * 0.7 + sin(gp.x * 21.0 + rippleTime * 2.9) * 0.35;
			float swell = gFbm(gp * 1.7 + rippleTime * 0.35) - 0.5;
			float away = 1.0 / (1.0 + length(vViewPosition) * 0.05);
			vec2 bend = vec2(ripple * 0.0013, ripple * 0.0026) * away + vec2(swell * 0.02, swell * 0.06) * deep * away;
			vec2 at = vReflect.xy / vReflect.w + bend;
			float lod = clamp(roughnessFactor * 9.0 + deep * 1.2, 0.0, 5.0);
			vec3 seen = textureLod(tReflect, at, lod).rgb * 0.5 + textureLod(tReflect, at + vec2(0.0, 0.004), lod).rgb * 0.25 + textureLod(tReflect, at - vec2(0.0, 0.004), lod).rgb * 0.25;
			float facing = saturate(dot(normalize(vViewPosition), nonPerturbedNormal));
			float glance = 0.34 + 0.66 * pow(1.0 - facing, 2.0);
			outgoingLight = mix(outgoingLight, seen * vec3(0.86, 0.97, 0.95), saturate(film * glance));
		}
		outgoingLight = min(outgoingLight, vec3(1.35));
	}
	#include <opaque_fragment>`;

export const buildMirror = (width: number, height: number): Mirror => {
	const reflector = new Reflector(new PlaneGeometry(400, 400), {textureWidth: Math.round(width), textureHeight: Math.round(height), clipBias: 0.002});
	reflector.rotation.x = -Math.PI / 2;
	reflector.updateMatrixWorld(true);
	const target = reflector.getRenderTarget();
	target.texture.generateMipmaps = true;
	target.texture.minFilter = LinearMipmapLinearFilter;
	const matrix = (reflector.material as unknown as {uniforms: {textureMatrix: {value: Matrix4}}}).uniforms.textureMatrix.value;
	const time = {value: 0};
	const wet: Mirror['wet'] = (material, amount) => {
		material.onBeforeCompile = (shader) => {
			Object.assign(shader.uniforms, {tReflect: {value: target.texture}, reflectMatrix: {value: matrix}, rippleTime: time, wetCover: {value: amount.cover}, shoreLine: {value: amount.shore ?? 999}});
			shader.vertexShader = shader.vertexShader
				.replace('#include <common>', '#include <common>\nuniform mat4 reflectMatrix;\nvarying vec4 vReflect;\nvarying vec3 vGround;')
				.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvReflect = reflectMatrix * vec4(vGround.x, -vGround.z, vGround.y, 1.0);');
			shader.fragmentShader = shader.fragmentShader
				.replace('#include <common>', `#include <common>\nuniform sampler2D tReflect;\nuniform float rippleTime;\nuniform float wetCover;\nuniform float shoreLine;\nvarying vec4 vReflect;\nvarying vec3 vGround;${GROUND_NOISE}`)
				.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${WATER}`)
				.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, water));')
				.replace('#include <opaque_fragment>', REFLECT);
		};
		material.customProgramCacheKey = () => 'wet-ground';
	};
	const draw: Mirror['draw'] = (renderer, scene, camera) => (reflector.onBeforeRender as unknown as (r: unknown, s: unknown, c: unknown) => void)(renderer, scene, camera);
	return {draw, wet, time};
};
