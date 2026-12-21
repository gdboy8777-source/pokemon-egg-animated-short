import {Group, InstancedMesh, Matrix4, type Mesh, type Object3D, Quaternion, Vector3} from 'three';
import {tint} from './garments';
import {at, ball, box, group, plain, post} from './parts';
import {seeded} from './pen';
import type {BirdsPlan, PilePlan} from './plan';

type Maker = (colour: string, seed: number) => Object3D;

const meshesOf = (object: Object3D) => {
	const list: Mesh[] = [];
	object.updateMatrixWorld(true);
	object.traverse((part) => {
		if ((part as Mesh).isMesh) list.push(part as Mesh);
	});
	return list;
};

const GOLDEN = 2.399963;

type Piece = {home: Vector3; turn: Quaternion; axis: Vector3; spin: number; wait: number; far: number; swirl: number; scale: number};

const heaped = (plan: PilePlan, high: number): Piece[] => {
	const roll = seeded(plan.seed * 53 + 9);
	return Array.from({length: plan.count}, (_, i) => {
		const share = plan.count === 1 ? 0 : i / plan.count;
		const layer = Math.floor(share ** 1.6 * Math.max(1, Math.cbrt(plan.count)));
		const reach = plan.wide * Math.max(0.12, 1 - layer / Math.max(2, Math.cbrt(plan.count) + 0.6)) * Math.sqrt(((i * 0.618) % 1) * 0.96 + 0.02);
		const home = plan.count === 1 ? new Vector3(...plan.at) : new Vector3(plan.at[0] + Math.cos(i * GOLDEN) * reach, plan.at[1] + layer * high * 0.62, plan.at[2] + Math.sin(i * GOLDEN) * reach * 0.8);
		const lies = plan.count > 1 && roll() < 0.55;
		const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), roll() * 6.28).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), lies ? Math.PI / 2 : (roll() - 0.5) * 0.5));
		if (plan.count === 1) turn.identity();
		if (lies) home.y += high * 0.3;
		return {home, turn, axis: new Vector3(roll() - 0.5, roll() - 0.5, roll() - 0.5).normalize(), spin: 2.2 + roll() * 4, wait: (1 - layer / (Math.cbrt(plan.count) + 1)) * 0.55 + roll() * 0.35, far: 0.75 + roll() * 0.7, swirl: roll() * 6.28, scale: plan.scale * (0.9 + roll() * 0.2)};
	});
};

export const buildPile = (plan: PilePlan, make: Maker) => {
	const out = new Group();
	const looks = plan.colours.map((colour, k) => make(colour, k + 1)).slice(0, plan.count);
	const high = Math.max(...looks.flatMap((look) => meshesOf(look).map((mesh) => {
		mesh.geometry.computeBoundingBox();
		return mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld).max.y;
	}))) * plan.scale;
	const pieces = heaped(plan, high);
	const sets = looks.map((look, k) => {
		const own = pieces.filter((_, i) => i % looks.length === k);
		const copies = meshesOf(look).map((from) => {
			const to = new InstancedMesh(from.geometry, from.material, own.length);
			Object.assign(to, {castShadow: true, receiveShadow: true, frustumCulled: false});
			out.add(to);
			return {from, to};
		});
		return {own, copies};
	});
	const matrix = new Matrix4();
	const [spot, size, turned, centre] = [new Vector3(), new Vector3(), new Quaternion(), new Vector3(...plan.at)];
	const toward = new Vector3(...plan.toward);
	const spotAt = (piece: Piece, s: number) => {
		spot.copy(piece.home);
		if (s <= 0) return spot;
		const gone = (s * s) / (s + 0.7);
		const u = gone * 0.42 * piece.far;
		const way = toward.clone().sub(centre);
		const wide = 0.5 * Math.min(1, gone) * (plan.count === 1 ? 0.5 : 1) * plan.wide;
		const angle = piece.swirl + s * 3.1;
		return spot.addScaledVector(way, u).add(new Vector3(Math.cos(angle) * wide, 0, Math.sin(angle) * wide));
	};
	const pose = (t: number) => {
		for (const {own, copies} of sets) {
			own.forEach((piece, i) => {
				const s = plan.lifts === null ? 0 : t - plan.lifts - (plan.count === 1 ? 0 : piece.wait);
				spotAt(piece, s);
				turned.setFromAxisAngle(piece.axis, s > 0 ? piece.spin * (s - 0.3 * (1 - Math.exp(-s / 0.3))) : 0).multiply(piece.turn);
				for (const {from, to} of copies) to.setMatrixAt(i, matrix.compose(spot, turned, size.setScalar(piece.scale)).multiply(from.matrixWorld));
			});
			for (const {to} of copies) {
				to.instanceMatrix.needsUpdate = true;
				to.boundingSphere = null;
			}
		}
	};
	return {group: out, pose};
};

export const birdShape = (colour: string, beak = '#f09a2a') => {
	const feathers = plain(colour, 0.85);
	const dark = plain(tint(colour, -0.3), 0.85);
	const belly = plain(tint(colour, 0.35), 0.85);
	const orange = plain(beak, 0.5);
	const ink = plain('#15161a', 0.3);
	const body = group(at(box(0.3, 0.28, 0.44, feathers, 0.09), 0, 0, 0), at(box(0.24, 0.2, 0.2, belly, 0.08), 0, -0.03, 0.16));
	const tail = at(box(0.2, 0.06, 0.22, dark, 0.02), 0, 0.08, -0.27);
	tail.rotation.x = 0.5;
	body.add(tail);
	for (const x of [-1, 1]) body.add(at(box(0.05, 0.2, 0.34, dark, 0.025), x * 0.165, 0.02, -0.03));
	const head = group(at(box(0.13, 0.22, 0.13, feathers, 0.05), 0, 0.06, 0), at(box(0.22, 0.2, 0.22, feathers, 0.07), 0, 0.22, 0.02), at(box(0.1, 0.06, 0.16, orange, 0.02), 0, 0.2, 0.18));
	for (const x of [-1, 1]) head.add(at(ball(0.036, '#ffffff', 0.3), x * 0.102, 0.25, 0.07), at(ball(0.02, ink), x * 0.13, 0.25, 0.085));
	head.position.set(0, 0.12, 0.19);
	const legs = [-1, 1].map((side) => {
		const leg = group(at(post(0.016, 0.18, orange, 0.016, 8), 0, -0.09, 0), at(box(0.1, 0.02, 0.14, orange, 0.008), 0, -0.18, 0.03));
		leg.position.set(side * 0.075, -0.1, 0);
		return leg;
	});
	const all = group(group(body, head), ...legs);
	all.children.forEach((part) => (part.position.y += 0.29));
	return {all, body: all.children[0], head, legs};
};

export const buildBirds = (plan: BirdsPlan) => {
	const out = new Group();
	const roll = seeded(plan.seed * 37 + 3);
	const way = new Vector3(plan.to[0] - plan.from[0], 0, plan.to[1] - plan.from[1]);
	const length = way.length();
	way.normalize();
	const birds = Array.from({length: plan.count}, (_, i) => {
		const bird = birdShape(plan.colours[i % plan.colours.length]);
		bird.all.scale.setScalar(plan.size * (0.9 + roll() * 0.2));
		bird.all.rotation.y = Math.atan2(way.x, way.z);
		out.add(bird.all);
		return {...bird, aside: (roll() - 0.5) * plan.gap * 0.35, phase: roll() * 6.28, glance: roll() * 6.28};
	});
	const stride = 0.26 * plan.size;
	const pose = (t: number) => {
		birds.forEach(({all, body, head, legs, aside, phase, glance}, i) => {
			const gone = plan.speed * t - i * plan.gap;
			const walked = Math.min(length, gone);
			const moving = gone < length ? 1 : 0;
			const step = (walked / stride) * Math.PI + phase;
			all.position.set(plan.from[0] + way.x * walked - way.z * aside, plan.lift, plan.from[1] + way.z * walked + way.x * aside);
			legs[0].rotation.x = Math.sin(step) * 0.6 * moving;
			legs[1].rotation.x = -Math.sin(step) * 0.6 * moving;
			body.rotation.z = Math.sin(step) * 0.09 * moving;
			head.position.z = 0.19 + 0.055 * Math.sin(step * 2) * moving;
			head.rotation.y = 0.5 * Math.sin(t * 1.3 + glance);
		});
	};
	const spots = () => birds.map(({all}) => all.position);
	return {group: out, pose, spots};
};
