# Write a piece in code

A piece is a build written in JavaScript with three.js.
It is the normal way for anything whose body bends, flows or stretches, or moves in a way of its own; shapes make stiff blocky bodies only.
The kit hands it its shapes, surfaces, faces and movement, so it keeps the look, see [look.md](look.md).

```text
shorts/kite/pieces/robot.js
```

The file name is its name, used in a shot exactly like a build: `{"build": "robot", "name": "bolt", ...}`.
The file has no `import` lines.
It gives back a function that gets `kit`, and that function gives back what to draw.

```js
export default (kit) => {
  const {THREE} = kit;
  const body = kit.parts([
    {name: 'body', size: [0.7, 0.8, 0.5], at: [0, 1.0, 0], colour: '#8fa3b8', look: 'metal'},
    {name: 'head', size: [0.6, 0.5, 0.5], at: [0, 1.7, 0], on: 'body', kind: 'head', colour: '#b8c7d6', look: 'metal', face: {eyes: 'wide', draw: ['eyes']}},
    {name: 'arm', pair: true, size: [0.2, 0.7, 0.2], at: [0.46, 1.0, 0], on: 'body', kind: 'arm', colour: '#6d7f93', look: 'metal'},
    {name: 'leg', pair: true, size: [0.24, 0.6, 0.24], at: [0.18, 0.3, 0], on: 'body', kind: 'leg', colour: '#5a6a7c', look: 'metal'}
  ]);
  const aerial = new THREE.Group();
  aerial.position.set(0, 2.05, 0);
  aerial.add(kit.cylinder([0.04, 0.2, 0.04], '#333840'));
  const bulb = kit.ball([0.12, 0.12, 0.12], '#ff5a4a', {look: 'glow', at: [0, 0.14, 0]});
  aerial.add(bulb);
  body.attach('head', aerial);
  return {
    root: body.root,
    pose: (state) => {
      aerial.rotation.y = state.t * 6;
      const beep = state.word('beep');
      bulb.visible = beep === null || state.t < beep || Math.floor((state.t - beep) * 8) % 2 === 0;
    },
  };
};
```

Build it as a shapes file: in metres, standing on the ground at height 0, its front toward +z.

## Parts

Any object in a piece that its code gives a name is a part: `hand.name = 'hand';`.
The parts of `kit.parts` have their names already.
Wherever the kit takes a name, it takes `giant.hand` too, see [builds.md](builds.md#use-it-in-a-shot).
Whatever sits on a part moves with it, also when `pose` moves it.
To lift a figure from the ground within one shot, let it ride an empty named object: `pose` leaves it on the ground, then moves it with the hand, and `seat` is the spot where your code first puts it.

## What `kit` holds

| Name | What it gives |
| --- | --- |
| `kit.THREE` | all of three.js |
| `kit.box`, `kit.ball`, `kit.cylinder`, `kit.cone`, `kit.wedge`, `kit.wheel` | `(size, colour, {at, turn, look, trim, round})`: a part with the kit's surfaces and light |
| `kit.material` | `(colour, look, trim)`: the kit's surface for a mesh of your own shape |
| `kit.parts` | a list of parts written as in a shapes file, with faces, `when` and `swing`; they move by their `kind` by themselves. It gives back `root`, `part(name)` and `attach(name, object)`, which hangs your own object on a part at a spot in the build's own space |
| `kit.face` | `(width, height, {eyes, draw})`: a flat face for any surface you like; `draw` lists `eyes`, `brows`, `mouth`, and is eyes and brows if you leave it out. The shot's `faces` change it |
| `kit.swing` | `(state, offset, size)`: a step-in-time swing for legs, arms or anything that moves with the walk |
| `kit.wave` | `(t, period, size, phase)`: a slow back and forth |
| `kit.random` | a function that gives the same numbers on every drawing |

## What it gives back

A three.js object, or an object with any of these:

| Name | What it does |
| --- | --- |
| `root` | everything that is drawn |
| `faces` | the faces made with `kit.face`; the kit finds them by itself too. Your own drawing stays as it is |
| `feet` | the objects it stands on; without them the kit stands it on its lowest part, or on the `leg` and `wheel` parts of `kit.parts` |
| `ground` | `false`: the kit does not stand it on anything; its height 0 sits at the height of its `at`, and `pose` moves it up, down, under water, anywhere |
| `shadows` | `false`: the kit leaves your own shadow settings alone and draws no soft patch under it |
| `head` | turns toward what it looks at |
| `pose` | `(state) => {}`, run before every picture |

`state` holds:

| Name | What it is |
| --- | --- |
| `t` | seconds into the shot |
| `shot` | `{name, length}` of this shot |
| `words` | the words said in this shot, each `{text, start}`, with `start` in seconds into the shot |
| `word(text, n)` | the time of that word in this shot, the `n`th time it is said (1 if you leave it out), or `null` |
| `face` | the name of the face the shot gives the build now |
| `moves` | the build's moves in this shot, each with its time `t` |
| `moving`, `travelled`, `phase`, `gait` | 0 standing to 1 travelling, metres gone, steps so far, `walk`, `run`, `crawl` or `drive` |
| `flying`, `air`, `kind` | how far it is off the ground, metres up, `ground`, `fly` or `float` |
| `roar`, `wave`, `breath` | 0 to 1 while those moves play, and a slow breath |
| `look` | the spot it looks at, in its own space |
| `at`, `scale` | where its height 0 is now, `[x, height, z]` in metres in the shot, and how much the kit scales it |


Give the same result on every drawing: work from `state.t` and use `kit.random` in place of `Math.random`.

The checks measure a piece where `pose` has moved it, and they count every part three.js draws, also one under the sea or behind a wall.
The whole-in-the-picture check leaves out parts with `visible = false`; the overlap and face checks do not, so shrink a part that is out of sight to almost nothing, such as `part.scale.setScalar(0.0001)`.
Draw `--builds robot` beside a person before you use it, see [look.md](look.md).
