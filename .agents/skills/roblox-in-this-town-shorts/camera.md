# Camera

The camera almost always moves, and it cuts when the words move on.
Choose one travel for a shot and give it a reason.

## Ready-made moves

```json
"camera": {"move": "push_in", "on": "ana", "framing": "waist_up", "to": "chest_up", "side": -15}
```

| Move | What it does | Extra fields |
| --- | --- | --- |
| `push_in` | goes closer to a face, for a thought or a shock | `to` |
| `pull_out` | shows what is around | `to` |
| `orbit` | goes round a figure | `side`, `to_side` |
| `slide` | passes sideways | `slide`, `to_slide` |
| `follow` | travels with a figure that walks or runs | `side`, `to_side` |
| `fly_out` | starts on the hero and flies out into the world | `leave`, `via`, `end` |

`on` can also be a named thing, a build, or a part of one after a dot, such as `giant.hand`.
On a build of any size, `face` and `chest_up` are close on its head and `whole_body` shows all of it.

Framings, from close to far: `face`, `chest_up`, `waist_up`, `whole_body`, `wide`, `far`.

`side` turns the camera round the figure in degrees, and 0 is straight in front of the face.
Between -25 and 25 the face reads well.
`rise` lifts the camera in metres.
`slide` moves the view sideways in metres, to leave room for a second figure.
With `include`, the kit moves the view until everyone named fits, so `slide` makes no difference there.
The camera `on` somebody who rides a build can end up at the rider's shoulder; place it with `from` and `look`, or put it `on` the build.

## Keep a thing in the picture

```json
{"at": "bell", "on": "ana", "include": "bell", "framing": "waist_up"}
```

`include` names a figure, a thing, a build or a part, or a list of them, of any size.
The kit moves the camera back and aside until they are whole in the picture, and works in every key and ready-made move.
Use it whenever a figure holds something that matters.
When that puts the camera inside or behind a wall or a thing, or leaves a build's face too small to read, the checks say so, with the shot and the camera key.

## The opening move

Use it for the first shot.
Leave the hero after about a second and a quarter, and arrive high and far away while the rule is still being said.

```json
"camera": {"move": "fly_out", "on": "ana", "framing": "chest_up", "side": -14, "leave": 1.2,
 "end": {"from": [7.5, 6.4, 18.5], "look": [-1.2, 2.6, -8], "fov": 50}}
```

`from` is where the camera ends and `look` is the spot it looks at.
Keep that line free of buildings and trees.
It suits a hero who stands alone.
With a second figure close by, start on `waist_up` or write your own path, or one of them covers the other.

## Your own path

```json
"camera": {"keys": [
 {"at": 0, "on": "ana", "framing": "waist_up", "side": -20},
 {"at": "laugh", "from": [-0.3, 1.75, 6.6], "look": [0, 1.4, 0], "fov": 35, "focus": "ana"},
 {"at": "end", "from": [0.1, 1.6, 5.5], "look": [0, 1.4, 0], "fov": 35, "focus": "ana"}
]}
```

Each key is a view at a time, and the kit glides from one to the next.
Give at least two keys, so the camera never stops.
Use `on` for one figure, and `from` with `look` for a group.
`fov` is how wide the lens is: 24 to 35 for people, 40 to 50 for places.
Add `"follow": "ana"` next to `keys` so the keys on that figure travel with it.

## Rules

**The face is the subject.**
Say who the picture is about with `on` or `focus`.
That figure stays sharp and the rest goes soft.
A view written with `from` and `look` needs `focus`, or the kit cannot check the face.
The kit reports a face that leaves the picture, hides behind something or goes soft.

**Figures fill the picture.**
In a shot about people, come close enough that they take up at least half of the height.
With a sign beside them they are smaller, and that is fine for a second or two.
Aim `look` at their chests, about 1.3 high, not at the ground.

**A group fits a narrow picture.**
The picture is about half as wide as it is tall.
Two figures side by side need the camera 7 metres away at `fov` 35.
Name them in `include`, such as `"include": ["ana", "ben"]`, and the kit finds the distance.
Put the second one half a metre back, and a third one behind, in the gap between the first two.

**The caption has its own place.**
Words sit at about two thirds of the height, on the chest of a close figure.
Keep faces and the things that matter above it.
Aim `look` lower, so the face stays in the upper half, or give the shot another height with `"captions"`.
Words on a sign never sit behind a caption: give that shot `"captions": 0.8`, or move the sign up in the picture.

**Nobody stands in front of words.**
An arm that points at a sign easily covers it.
Give every sign that matters a `name`: the kit then keeps the crowd out of the way and reports a person or an arm in front of the letters.
Point with the hand on the far side, or put the sign higher.

**A crowd needs its heads in the picture.**
An audience seen from behind at eye level is only a few cut-off shoulders.
Put the camera high and far behind it, for instance at `[2.6, 5.6, 12.6]` for people who stand from z 0 to 5, and cut to a close shot of the speaker.
The kit leaves out people who would show only as a block at the edge, and reports a crowd of which fewer than three heads are seen.

**A big picture needs distance and one small thing in it.**
Show the whole of it from far away, with the hero small at the bottom, and start from close by or cut to it.
Put a light behind dark figures, such as a `moon`, so each one can be told apart.

**Do not pass through empty ground.**
A fast swing between two figures shows nothing on the way, and the kit reports it.
Put them closer together, or cut.

**What the words name is whole.**
A bell that is half outside the picture looks like a mistake.
Use `include`, and hold the view until the next word moves on.
