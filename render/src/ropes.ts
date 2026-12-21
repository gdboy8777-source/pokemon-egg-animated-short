import {BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, DynamicDrawUsage, Group, Mesh, MeshStandardMaterial, RepeatWrapping, SphereGeometry, TorusGeometry, Vector3} from 'three';
import {solid} from './body';
import {tint} from './garments';
import {type Actor, clamp, handOf, placeThing, poseActor, walkAt, type World} from './moves';
import {asTexture, canvasOf} from './pen';
import type {RopeEnd, RopePlan, Vec3} from './plan';

const ROWS = 110;
const AROUND = 9;

export type Rope = {plan: RopePlan; pathAt: (t: number) => CatmullRomCurve3; pointAt: (along: number, t: number) => Vector3; pulls: (who: string, t: number) => {hand: 'left' | 'right'; to: Vector3}[]};

const isSpot = (end: RopeEnd): end is Vec3 => Array.isArray(end);

const follower = (world: World, plan: RopePlan): Actor | null => (isSpot(plan.from) || !('who' in plan.from) ? null : (world.actors.get(plan.from.who) ?? null));

const LAG = 0.3;

export const makeRope = (world: World, plan: RopePlan): Rope => {
	const leads = follower(world, plan);
	const start = leads ? walkAt(leads, 0).place : new Vector3();
	const swayed = (spot: Vec3, i: number, t: number) => {
		const p = new Vector3(...spot);
		if (leads) p.add(walkAt(leads, Math.max(0, t - LAG * (i + 1))).place.sub(start).setY(0));
		const size = plan.sway * 0.13 * (i + 1);
		return p.add(new Vector3(Math.sin(t * 1.1 + i * 1.7) * size, Math.sin(t * 1.5 + i) * size * 0.4, Math.cos(t * 0.8 + i * 2.1) * size * 0.6));
	};
	const endAt = (end: RopeEnd, t: number) => {
		if (isSpot(end)) return end === plan.to ? swayed(end, plan.through.length, t) : new Vector3(...end);
		if ('thing' in end) return placeThing(world, end.thing, t).spot.add(new Vector3(0, world.sizes.get(end.thing)!.half.y, 0));
		const actor = world.actors.get(end.who)!;
		poseActor(world, actor, t);
		return handOf(actor.figure, end.hand);
	};
	const roughly = (end: RopeEnd, t: number) => {
		if (isSpot(end) || 'thing' in end) return endAt(end, t);
		const actor = world.actors.get(end.who)!;
		return walkAt(actor, t).place.add(new Vector3(0, 1.05 * actor.scale, 0));
	};
	let last: {t: number; path: CatmullRomCurve3} | null = null;
	const pathAt = (t: number) => {
		if (last?.t === t) return last.path;
		const [a, b] = [endAt(plan.from, t), endAt(plan.to, t)];
		const between = plan.through.map((spot, i) => swayed(spot, i, t));
		if (!between.length) {
			const middle = a.clone().lerp(b, 0.5);
			middle.y -= plan.slack * a.distanceTo(b);
			middle.x += Math.sin(t * 1.4) * 0.05 * plan.sway;
			between.push(middle);
		}
		last = {t, path: new CatmullRomCurve3([a, ...between, b], false, 'centripetal')};
		return last.path;
	};
	const pulls = (who: string, t: number) => {
		const out: {hand: 'left' | 'right'; to: Vector3}[] = [];
		const [first, final] = [plan.through[0], plan.through[plan.through.length - 1]];
		if (!isSpot(plan.from) && 'who' in plan.from && plan.from.who === who && (plan.thrown === null || t > plan.thrown - 0.05)) out.push({hand: plan.from.hand, to: first ? swayed(first, 0, t) : roughly(plan.to, t)});
		if (!isSpot(plan.to) && 'who' in plan.to && plan.to.who === who) out.push({hand: plan.to.hand, to: final ? swayed(final, plan.through.length - 1, t) : roughly(plan.from, t)});
		return out;
	};
	return {plan, pathAt, pointAt: (along, t) => pathAt(t).getPoint(clamp(along)), pulls};
};

const strands = (colour: string) => {
	const {canvas, pen} = canvasOf(128, 64);
	pen.fillStyle = tint(colour, -0.45);
	pen.fillRect(0, 0, 128, 64);
	pen.lineWidth = 17;
	pen.lineCap = 'butt';
	for (let i = -2; i < 6; i++) {
		pen.strokeStyle = i % 2 ? colour : tint(colour, 0.14);
		pen.beginPath();
		pen.moveTo(i * 32, 70);
		pen.lineTo(i * 32 + 40, -6);
		pen.stroke();
	}
	const texture = asTexture(canvas);
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	return texture;
};

const COIL_TURNS = 3;

const coilInHand = (plan: RopePlan) => {
	const coil = new Group();
	const material = new MeshStandardMaterial({map: strands(plan.colour), roughness: 0.95});
	for (let i = 0; i < COIL_TURNS; i++) {
		const turn = solid(new TorusGeometry(0.15 + i * 0.012, plan.thick * 0.9, 8, 28), material);
		turn.position.set((i - 1) * plan.thick * 1.1, -0.13 - i * 0.01, 0);
		turn.rotation.set(0.25, 0.4 + i * 0.12, 0);
		coil.add(turn);
	}
	return coil;
};

export const drawnRope = (rope: Rope) => {
	const {plan} = rope;
	const geometry = new BufferGeometry();
	const count = ROWS * (AROUND + 1);
	const [position, normal, uv] = [3, 3, 2].map((size) => new BufferAttribute(new Float32Array(count * size), size).setUsage(DynamicDrawUsage));
	geometry.setAttribute('position', position);
	geometry.setAttribute('normal', normal);
	geometry.setAttribute('uv', uv);
	const index: number[] = [];
	for (let i = 0; i < ROWS - 1; i++) {
		for (let k = 0; k < AROUND; k++) {
			const a = i * (AROUND + 1) + k;
			const b = a + AROUND + 1;
			index.push(a, b, a + 1, b, b + 1, a + 1);
		}
	}
	geometry.setIndex(index);
	const mesh = new Mesh(geometry, new MeshStandardMaterial({map: strands(plan.colour), roughness: 0.95, side: DoubleSide}));
	mesh.frustumCulled = false;
	mesh.castShadow = true;
	const knot = solid(new SphereGeometry(plan.thick * 1.7, 16, 12), new MeshStandardMaterial({color: tint(plan.colour, -0.1), roughness: 0.9}));
	const line = new Group();
	line.add(mesh, knot);
	const coil = coilInHand(plan);
	const group = new Group();
	group.add(line, coil);
	const radius = plan.thick;
	const [side, up, way, out] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
	const pose = (t: number) => {
		const shown = plan.thrown === null ? 1 : 1 - (1 - clamp((t - plan.thrown) / plan.flight)) ** 2;
		const left = plan.thrown === null || isSpot(plan.from) ? 0 : 1 - shown;
		coil.visible = left > 0.05;
		if (coil.visible) {
			coil.position.copy(rope.pathAt(t).getPoint(0));
			coil.scale.setScalar(0.45 + 0.55 * left);
		}
		line.visible = shown > 0.004;
		if (!line.visible) return;
		const path = rope.pathAt(t);
		const loose = plan.thrown === null ? 0 : Math.exp(-Math.max(0, t - plan.thrown) * 2.2) * 0.34;
		const spots = Array.from({length: ROWS}, (_, i) => {
			const u = (i / (ROWS - 1)) * shown;
			const p = path.getPoint(u);
			if (!loose) return p;
			const wide = loose * Math.sin(Math.min(1, u * 5) * 1.57);
			return p.add(new Vector3(Math.sin(u * 26 - t * 17) * wide, Math.cos(u * 21 - t * 15) * wide * 0.4, Math.cos(u * 23 - t * 13) * wide));
		});
		up.set(0.13, 0.2, 1).normalize();
		let run = 0;
		for (let i = 0; i < ROWS; i++) {
			way.copy(spots[Math.min(ROWS - 1, i + 1)]).sub(spots[Math.max(0, i - 1)]).normalize();
			side.crossVectors(way, up).normalize();
			up.crossVectors(side, way).normalize();
			if (i) run += spots[i].distanceTo(spots[i - 1]);
			for (let k = 0; k <= AROUND; k++) {
				const a = (k / AROUND) * Math.PI * 2;
				out.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
				const at = i * (AROUND + 1) + k;
				normal.setXYZ(at, out.x, out.y, out.z);
				position.setXYZ(at, spots[i].x + out.x * radius, spots[i].y + out.y * radius, spots[i].z + out.z * radius);
				uv.setXY(at, run / (radius * 7), k / AROUND);
			}
		}
		for (const attribute of [position, normal, uv]) attribute.needsUpdate = true;
		knot.position.copy(spots[ROWS - 1]);
		knot.visible = isSpot(plan.to);
	};
	return {group, pose};
};
