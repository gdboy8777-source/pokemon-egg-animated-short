# Build anything

The cast is blocky people.
Everything else the story needs, you build, in the Short's own folder, so an update of the kit never wipes it.
Writing new pieces for a scene is the normal way to work with this kit.

There are two ways:

- **Shapes**: a JSON file in `builds/` that lists boxes, balls and wheels and says how they join.
  Shapes make stiff blocky bodies whose parts turn at joints: a leg swings at the hip, a head turns on the neck, a wheel rolls.
- **Code**: a JavaScript file in `pieces/`, see [pieces.md](pieces.md).
  Anything whose body bends, flows or stretches, or moves in a way of its own, is written in code.
  That is the normal way for it, not a fallback: a chain of shapes stays a row of stiff blocks.

The kit treats both the same: it places them, moves them, lets people ride any named part, points the camera at them, and checks them.
Every choice below is a default; only the look stays, see [look.md](look.md).
Leave the kit's own files as they are, so the member can update the kit.

Contents: [The file](#the-file) · [Faces](#faces) · [Break it into parts](#break-it-into-parts) · [A worked example](#a-worked-example-a-goose) · [Check it](#check-it-on-a-picture) · [Use it in a shot](#use-it-in-a-shot) · [How it moves](#how-it-moves) · [People with things](#people-with-things) · [Wear it](#wear-it) · [The checks](#what-the-checks-report)

## The file

```text
shorts/kite/builds/goose.json
```

The file name is the build's name: `goose`.
Build it at its real size in metres, standing on the ground at height 0.
Its front looks toward +z, the usual camera, and its own left is +x.
`at` is the middle of a part as it stands still, in the build's own space.

| Field | What it holds |
| --- | --- |
| `name` | the part's name, one word |
| `shape` | `box` (the default), `ball`, `cylinder` (upright), `cone` (point up), `wedge`, `wheel` |
| `size` | `[width, height, depth]` in metres, before any `turn` |
| `at` | `[x, height, z]`, the middle of the part |
| `colour` | `#rrggbb` |
| `look` | `plain` (the default), `fur`, `scales`, `metal`, `glass`, `stone`, `wood`, `spots`, `stripes`, `cloth`, `glow` |
| `trim` | the second colour of `spots` and `stripes` |
| `on` | the part it hangs on, so it moves with it; leave it out for the body |
| `kind` | how the kit moves it, see [How it moves](#how-it-moves) |
| `swing` | a movement of your own for this part, in place of its kind's |
| `pair` | `true` makes two: this one, and the same on the other side, called `name_left` and `name_right` |
| `face` | a face drawn on this part, see [Faces](#faces) |
| `when` | a list of face names; the part shows only while the build has one of them |
| `turn` | `[x, y, z]` in degrees, the part tilted round its own middle |
| `round` | how round the edges of a box are, 0 to 0.5 of its smallest side; 0.12 if you leave it out |
| `joint` | `[x, height, z]`, the spot it turns round, when the kit's choice is wrong |
| `shadow` | `false` for a part that casts no shadow, such as a beam |

Beside `parts`, the file takes `"ground": false` for a build that is not stood on the ground: something that hovers, swims or hangs.
Its height 0 then sits at the height of its `at` in the shot.
`"shadow": false` leaves out the soft patch under it.

A `wedge` is a ramp: full height at its front, an edge at its back; `"turn": [0, 180, 0]` makes it rise toward the back.
A `wheel` lies on its side across x, so `size` is `[thickness, height, height]`.
`glass` is see-through, and faces behind it show.
A part that is `on` a pair names one side, such as `"on": "leg_left"`, or is a pair too and follows its own side.

## Faces

A face is an offer.
Nothing is drawn unless you ask:

| Wanted | Write |
| --- | --- |
| the kit's eyes and brows | `"face": true` on one part |
| its mouth too, on a head with no mouth of its own | `"face": {"draw": ["eyes", "brows", "mouth"]}` |
| its mouth on a snout | `"face": true` on the head, and `"face": {"draw": ["mouth"]}` on the snout |
| eyes only | `"face": {"draw": ["eyes"]}` |
| a face you draw yourself | a face in `faces.json` (see [figures.md](figures.md#a-new-face)), named in the shot's `faces` |
| a face made of shapes: a beak, one big eye, a visor | parts of its own, with `when` for each expression |
| no face | leave `face` out |

More than one part may carry a face, and they all change together on the shot's `faces`.
A face sits on the flat front of its part; `"side"` puts it on `back`, `left`, `right`, `top`, `bottom`, or `out` (the outer side of each part of a pair).
`size` is how much of that side it covers, 0.9 if you leave it out; `raise` moves it up and `across` moves it sideways, as a share of the side.
`eyes` chooses the cast's eyes: `round`, `wide`, `small`, `storybook`.

A face of your own made of shapes changes with `when`:

```json
{"name": "jaw_shut", "size": [0.3, 0.08, 0.2], "at": [0, 0.82, 0.8], "on": "head", "colour": "#f0d9b5", "when": ["smile", "flat", "sad"]},
{"name": "jaw_open", "size": [0.3, 0.06, 0.2], "at": [0, 0.76, 0.82], "on": "head", "colour": "#f0d9b5", "when": ["angry", "scared", "laugh"]}
```

How many mouths a head has: [look.md](look.md#what-the-look-is).

## Break it into parts

1. Write one line: the two or three things a viewer recognises it by.
2. Make the body first: one large block.
3. Then what moves, then two to four details that name it.
4. Then the face it needs, if any.
5. Stop there and look, see [look.md](look.md).

The kit stands the build on its legs and wheels, or on its lowest part when it has none, unless the file says `"ground": false`.
Parts may sink into each other where they join; the checks report only parts that go further in when the build moves.

## A worked example: a goose

One line: "a white goose, long neck, orange beak, flat feet".

```json
{
 "about": "a white goose",
 "parts": [
  {"name": "body", "size": [0.4, 0.34, 0.6], "at": [0, 0.42, 0], "colour": "#f4f1ea", "look": "cloth"},
  {"name": "neck", "size": [0.14, 0.34, 0.14], "at": [0, 0.72, 0.22], "on": "body", "kind": "head", "colour": "#f4f1ea"},
  {"name": "head", "size": [0.38, 0.34, 0.3], "at": [0, 1.0, 0.27], "on": "neck", "colour": "#f4f1ea", "face": {"eyes": "small", "draw": ["eyes", "brows"], "raise": 0.12}},
  {"name": "beak", "size": [0.16, 0.07, 0.16], "at": [0, 0.92, 0.47], "on": "head", "colour": "#f08a24"},
  {"name": "wing", "pair": true, "size": [0.06, 0.24, 0.46], "at": [0.23, 0.45, -0.02], "on": "body", "kind": "wing", "colour": "#e4dfd3", "look": "cloth"},
  {"name": "tail", "shape": "wedge", "size": [0.3, 0.16, 0.16], "at": [0, 0.52, -0.36], "turn": [0, 180, 0], "on": "body", "kind": "tail", "colour": "#e4dfd3"},
  {"name": "leg", "pair": true, "size": [0.06, 0.26, 0.06], "at": [0.1, 0.13, 0], "on": "body", "kind": "leg", "colour": "#f08a24"},
  {"name": "foot", "pair": true, "size": [0.12, 0.03, 0.14], "at": [0.1, 0.015, 0.04], "on": "leg", "colour": "#f08a24"}
 ]
}
```

Why it is made this way:

- The neck is of kind `head`, so neck and head turn together.
- The head draws eyes and brows only, because the beak is its mouth.
- The legs are a `pair`, and the feet follow their own leg.

## Check it on a picture

```powershell
node render/short.mjs shorts/kite --builds goose --name goose-1
```

This draws the build beside a person, then from the front, the side and the back, the face close up with a scared face, and in the middle of a walk and a run.
Without names it draws every build in the folder; it works before there is a `short.json`.

A grown kit person is 1.8 m tall: legs 0.66 m, body 0.66 m, head 0.48 m tall and 0.44 m wide, 1.3 m across the arms.
A cast `height` of 0.78 makes a child of about 1.4 m.
Draw the new thing beside a person before the scene, and check every size word in the member's sentence, such as "tiny" or "giant", on that picture.
`--faces goose` draws every face on it, seen from the front; judge a face on a side of the build on a still.

Look at the sheet at full size and ask, in this order:

1. Beside the person, does it look as if the same hand made it?
2. From the front, would a viewer name it at once?
3. If it has a face, can it be read, and does it have one mouth?
4. In the walk and the run, does anything poke through, fly off or bend the wrong way?
5. Do the colours read against both a light and a dark ground?


## Use it in a shot

List it under `builds` in the shot file.

```json
"builds": [
 {"build": "goose", "name": "hank", "at": [-2, 1], "facing": 60, "height": 1.2,
  "moves": [{"at": 0, "move": "walk", "to": [1, 1.5]}, {"at": "honk", "move": "roar"}],
  "faces": [[0, "smile"], ["honk", "angry"]]}
]
```

| Field | Meaning |
| --- | --- |
| `build` | the file's name in `builds` or `pieces` |
| `name` | its name in this shot, for the camera and for others; the file's name if you leave it out |
| `at` | `[x, z]` on the ground, or `[x, height, z]` on a roof, a table, or in the air |
| `facing` | degrees, as for figures |
| `height` | how tall it stands in metres, 0.02 to 400; leave it out for the size in its file |
| `moves`, `faces` | as for figures, with the moves below |

Its steps, speed, sounds and the camera's distance grow with `height`.
Everything that works with a named thing works with a build, and with any part of a build or a figure after a dot, such as `giant.hand` or `ana.head`: the camera can be `on` it, `include` it, `follow` it and `focus` on it; figures `look` and `point` at it; an effect can be `on` it; a rope can end at it; a thing can be `held_by` it; a rider can sit on it.
A part of a shapes build is the `name` of one of its parts; a part of a piece is any object its code names, see [pieces.md](pieces.md#parts).
A crowd keeps out of its way.
The camera's framings work on a build of any size: `face` is close on its face, `chest_up` on its head, `whole_body` shows all of it.
A build can have a speech bubble, written as for a figure: `"says": [["honk", "Mine!"]]`.

## How it moves

You say what it does.
The kit works out how its body does it, from the `kind` of each part.

| Move | What it does |
| --- | --- |
| `stand` | stands and breathes; the head looks round a little and a tail sways |
| `walk`, `run` | goes to `"to": [x, z]`; add `"speed"` in metres a second |
| `crawl` | goes slowly, low steps |
| `drive` | rolls to `"to"`; 6 metres a second if you give no `speed` |
| `fly` | rises to `"height"` metres, and flies to `"to"` if you give it; `"height": 0` lands. A height in the build's `at` adds to this one, so give a flying build `"at": [x, z]` |
| `float` | hangs in the air at `"height"`, bobbing, with no wing beats |
| `rise` | comes up out of the ground in `"for"` seconds, 2.5 if you leave it out |
| `sink` | goes down into the ground |
| `jump` | jumps where it stands |
| `turn` | turns to `"facing"` |
| `look` | turns the head to `"target"`: `"camera"`, a figure, a named thing or a build |
| `roar` | opens the jaw, throws the head back and lifts the arms, for `"for"` seconds |
| `wave` | lifts and waves the arm on its left |

| Kind | How the kit moves it |
| --- | --- |
| `body` | the part everything hangs on; it breathes, rocks when it runs and leans back in a roar |
| `head` | looks at the target, nods with the steps; everything `on` it turns with it |
| `leg` | steps when it travels: two in turn, four in diagonal pairs, six or more in threes; at a run four legs bound |
| `arm` | swings against the legs and goes up in a roar |
| `wing` | beats when it flies, rests when it stands |
| `tail` | wags, faster when it runs |
| `ear` | flops with the steps |
| `jaw` | opens in a roar |
| `wheel` | turns as far as the build rolls |
| `segment` | turns a little from side to side at its joint, each a moment after the one it hangs on; it stays a stiff block |
| `loose` | sways, for antennae, flags, plants and hair |
| `fixed` | moves only with what it hangs on; the default for a part that is `on` another |

A `swing` replaces the kind's movement with your own back and forth:

```json
{"name": "wing", "pair": true, "size": [0.06, 0.5, 0.9], "at": [0.42, 1.6, 0], "on": "body", "colour": "#e07a2f", "swing": {"axis": "z", "size": 50, "speed": 2.5, "while": "flying"}}
```

`axis` is `x` (forward and back), `y` (turning round) or `z` (side to side, mirrored on a pair); `size` is degrees each way; `speed` is swings a second; `phase` from 0 to 1 starts it later; `while` is `always`, `moving`, `standing` or `flying`.
For movement no table can give, such as a body that bends, a wing that folds or a dive along a curve, write the build in code, where `pose` moves every part as you like.

Legs and arms turn at their top, every other part at its side nearest the part it hangs on; give `joint` when that is wrong.
Rising, sinking, flying and floating happen on the spot or on the way; combine them with `walk`, `run` and `look` freely.

## People with things

A figure can sit in, on or astride a build, or be carried by one of its parts.

```json
"figures": [
 {"who": "ana", "rides": "car", "seat": [0.4, 0.97, 0.1], "facing": -30, "moves": [{"at": "go", "move": "wave"}]},
 {"who": "ben", "rides": "dragon.body", "seat": [0, 1.6, -0.2], "moves": [{"at": 0, "move": "ride"}]},
 {"who": "kim", "rides": "giant.arm_left", "seat": [1.5, 2.1, 0.6], "moves": [{"at": 0, "move": "cower"}]}
]
```

`rides` names a build in this shot, or one of its parts after a dot, built either way.
`seat` is a spot in the build's own file, where the figure's hips go: the top of a seat, a back or a palm.
The figure moves, turns and bobs with the build, and with the part it sits on, also when the piece's own code moves that part, and needs no `at`.
A figure can also ride another figure's part, such as `"rides": "dad.body"`, with the seat in metres from that part.
`facing` is turned with the build, so 0 looks where the build looks.
A rider sits unless its first move says otherwise: `ride` sits astride, `stand` stands on it, `cower` crouches in a hand.
Riders do everything else figures do; move the build to move them.
Put the seat on top of the floor or the seat, not inside a solid part, and keep about 0.8 metres between seats side by side.
Turn riders toward the camera with `facing` so their faces show.

## Wear it

A build can sit on a part of a figure or of another build and move with it: a hat that is not in the wardrobe, a jetpack, a cup in a giant's hand.

```json
"builds": [{"build": "tophat", "name": "hat", "on": "ana.head", "at": [0, 0.38, 0]}]
```

`on` is a figure in this shot and one of its parts: `head`, `body`, `hips`, `hand_left`, `hand_right`, `arm_left`, `arm_right`, `leg_left`, `leg_right`; or a part of another build, such as `"giant.hand"`, which carries it.
`at` is `[x, y, z]` in metres from that part: on `head`, 0.38 up is the top of the head.
`facing` turns it on the part.

## What the checks report

| It checks | It asks for |
| --- | --- |
| Parts of a build | no two parts going further into each other than they do at rest |
| The ground | no part but legs and wheels in the ground, for a build that stands on it |
| Riders | head, body and arms not inside the build; their legs may be |
| Figures and builds | nobody going through a build |
| The face | when it has one and the camera is on the build: in the picture, not turned away, not hidden behind something solid, not cut in half by the edge |
| Mouths | no drawn mouth beside a part named jaw, beak, snout, muzzle, mouth or tongue |
| Things that matter | a build the camera is `on` is whole in the picture, measured on what is drawn |

A build with no face, or with a face of its own made of shapes, is not a fault.
The checks look through glass and other see-through parts.
`--strip chase hank body` or `hank head` draws the build through a whole shot on one sheet.
