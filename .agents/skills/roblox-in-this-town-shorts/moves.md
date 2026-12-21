# Moves

Joints are at the neck, the shoulders and the hips.
There are no elbows or knees.
Every figure breathes and shifts its weight by itself, but that is not acting.

```json
{"who": "ana", "at": [-3, 0], "facing": 20,
 "moves": [
  {"at": 0, "move": "walk", "to": [0, 1], "facing": 0},
  {"at": "kite", "move": "look", "target": "ben"},
  {"at": "kite+0.3", "move": "point", "target": "ben", "hand": "left", "for": 1.2},
  {"at": "wind", "move": "recoil"}
 ],
 "faces": [[0, "smile"], ["wind", "shock"]]}
```

## Ways to be, which last until the next one

| Move | What it does |
| --- | --- |
| `stand` | stands loosely |
| `walk`, `run` | goes to `"to": [x, z]` and then stands; add `"facing"` for how it ends, `"speed"` in metres a second |
| `kneel`, `sit` | sits on the ground with the legs forward; for a chair add `"seat": 0.62`; to leave the chair, `walk` to a spot in front of it, because `stand` stands up inside it |
| `doze` | sits asleep |
| `crouch`, `cower`, `cheer`, `dance`, `lie_down` | as named |
| `sleep` | on the back with the arms at the sides; add `"seat"`, the height of the bed, 0.56 in the `bedroom` |
| `float` | hangs in the air at `"height"` metres, see [In the air](#in-the-air) |
| `ride` | sits astride a build, legs down both sides, see [builds.md](builds.md#people-with-things) |

A way to be that starts at 0 is already there when the shot opens.
Somebody in a car, on an animal or in a giant's hand rides a build, see [builds.md](builds.md#people-with-things).

## Things to do, which end by themselves

| Move | What it does |
| --- | --- |
| `look` | turns the head to `"target"` and keeps it there; `"high": true` for something far up |
| `turn` | turns the body to `"facing"` |
| `point` | points at `"target"`; `"high": true` for something far up |
| `wave`, `nod`, `shake_head`, `shrug`, `laugh`, `jump`, `shift` | as named |
| `talk` | small gestures while speaking |
| `recoil` | jolts back in shock |
| `shout` | both hands at the mouth, the head back |
| `throw` | swings an arm up and over; what it throws leaves the hand after 0.35 seconds. The hand must hold something from the start |
| `grab` | takes hold of a `"rope"`, see [places.md](places.md) |
| `hold_up` | lifts the hand and what it holds |
| `pick_up`, `put_down` | reaches for a named `"thing"`; `put_down` also needs `"to": [x, z]` |
| `hand_over` | gives a `"thing"` to `"who"`, who reaches for it without being told |

`target` is `"camera"`, a figure, a named thing or a spot `[x, height, z]`.
`hand` is `"left"` or `"right"`, the figure's own.
Leave it out for `hand_over` and `put_down`, and the kit takes the hand that holds the thing.
Leave it out for `point`, and the kit takes the hand on the side of the target, so the arm does not cross the body.
`for` sets the seconds.

## In the air

```json
{"at": 0, "move": "float", "height": 5},
{"at": "music", "move": "float", "height": 3, "to": [1, -2], "for": 1.5}
```

A `float` at 0 is in the air when the shot opens.
A later one rises from where the figure is, and `"height": 0` brings it down again.
Arms and legs paddle by themselves, and each figure hangs in its own way.
Figures in the air still `look`, `wave`, `laugh`, `point` and `grab`.

Put the camera at their height for a face, and far below for feet that kick.
From below, a face that looks at the `camera` reads much better than one that looks ahead.

## Rules

**At rest, the arms hang down.**
Arms go out when a move asks for it and come back when it ends.
Do not stretch `wave`, `shrug` or `recoil` with a long `for` to fill time; use another move.

**Nobody stands frozen.**
Give every figure the camera stops on a pose and something to do, and give the others a reaction.
A face change is not a move.
The kit reports a figure with no move, and one that hardly moves for a second.

**Start a move on its word.**
Let the face change first, the head turn next and the body follow.

**Do not start everybody at once.**
Give each friend another move, or the same move a few tenths of a second later.

**A hand reaches what it takes.**
Stand about half a metre from a thing on the ground, and face it.
The kit measures the gap and reports it.

**A hand-over happens behind, not in front.**
Give with the hand on the far side from the camera, so the arm never covers the body.
For a giver on the left of the picture that is the left hand, and for a giver on the right it is the right hand.
Hold the thing in that hand from the start of the shot.
Stand about 1.6 metres apart, or 1.5 with a small child, with `facing` 50 and -50, so both faces can still be seen.
The kit reports an arm that covers its own body in a hand-over.

**Turn the face to us.**
A figure that looks at someone beside it shows only its hair.
Put the other one a little behind or in front, or bring the look back to the camera within a second.
After a hand-over, turn both figures back with `turn`.
The kit reports a face that stays turned away.
A head that looks far up shows its chin and hides its face, so a `look` tips the head only a little by itself.
For something high in the sky, add `"high": true` to the `look` or the `point`: the head tips further and the body leans back, so the face still shows to a camera at eye level or above.
A `point` with `"high": true` also looks where it points.
A head that tips back rolls on its front edge, so no gap opens under the chin.
A camera far below a close face still sees the dark underside of the head, which reads as a hole where the mouth is; the kit reports it, and the fix is a higher camera or a lower look.
A `look` at 0 is already there when the shot opens.

**A head never hangs.**
A block head that tips forward shows its hair and hides its face.
The kit stops a `look` from tipping the head far down, and reports a close face that still does.
For a sad figure use a sad face, not a bowed head.

**A run needs room.**
It covers 3.7 metres a second, so one second needs almost four metres of free ground.

Use `"still": true` only for a statue.

These moves are made for the blocky body.
A body that moves in a way of its own is a build; in code, `pose` moves each part as it likes, see [pieces.md](pieces.md).

## Crowds

```json
"crowds": [
 {"count": 40, "area": [-5, -8, 5, 0.6], "facing": [0, 14],
  "faces": [[0, ["smile", "happy", "flat", "talk-C"]], ["wave", ["shock", "surprised", "scared"]]],
  "moves": [{"at": "wave", "move": "recoil"}]}
]
```

The kit makes the people itself, up to 18 different ones, with clothes, hair and hats from the whole wardrobe.
Nobody in the crowd wears the colour of a named figure in the shot.
Most of them look where `facing` says, some talk to each other, and they all do small things by themselves.

| Field | Meaning |
| --- | --- |
| `count` | how many people |
| `area` | left, back, right, front |
| `facing` | degrees, a spot `[x, z]` they look at, or the name of a figure, a thing or a build |
| `attention` | the share that looks there, 0.6 if you leave it out; 0.9 for an audience |
| `faces` | at each time one name, or a list that is dealt out over the people |
| `move` | what most of them do: `talk`, `cheer`, `cower` or another move |
| `moves` | what they do at a moment; `share` says how many of them, 0.7 if you leave it out; a `look` or a `point` takes a `target`, such as a giant above the roofs, and `"high": true` for one far up |
| `feet` | `"boots"` or `"bare"` for everybody in the crowd |
| `height` | for a crowd that floats, `[lowest, highest]` in metres |
| `rope`, `along` | everybody holds this rope, see [places.md](places.md) |
| `cast` | people from your cast who are in the crowd, each one once |
| `gap` | the space between people, 1.5 metres if you leave it out |
| `lift` | 0.14 on the pavement of the street |
| `seed` | another number gives other people |

A crowd can leave the ground.

```json
{"count": 26, "area": [-3.4, -6.5, 3.4, -0.8], "move": "talk",
 "moves": [{"at": "noon", "move": "float", "height": [2, 6], "share": 1, "for": 1.8, "spread": 0.5}]}
```

`spread` is how many seconds lie between the first and the last one to go.
Rising takes time, so start it half a second before the word that names it, and let the camera rise with them.
With `"move": "float"` they are up there from the start.
Give a crowd in the sky more room: a `gap` of 2 and heights at least 8 metres apart.

A crowd reacts to what happens, so give it a face and a move on the same word.
The kit leaves out people who would show only as a block or a sliver at the edge of the picture, and reports one that still does.
It keeps out of the line between the camera and the face we watch, out of the line to a sign that has a name, and away from the spot right behind a close face, so nobody seems to grow out of the hero's head.
When two figures do something together, keep the crowd three metres behind them and give it `"attention": 1`.
Keep `area` narrow, about 4 metres to each side, because the picture is narrow.
For an audience seen from behind, use no more than 18 people, a `gap` of 1.4 and the high camera in [camera.md](camera.md).
A crowd of six or more that does `recoil`, `cower`, `cheer` or `laugh` makes that sound by itself.
