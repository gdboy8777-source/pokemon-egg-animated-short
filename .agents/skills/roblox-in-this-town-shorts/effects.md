# Signs, speech bubbles and effects

These are the cheapest ways to give the viewer something new.
Use one when the words name it or when a shot would otherwise stay the same for more than two seconds.

## Words in the world

A thing with `text` carries words.
Put `\n` between lines, and keep it to about four words.

| Thing | Use |
| --- | --- |
| `sign` | a board on two legs, for the rule of the town |
| `banner` | cloth between two poles |
| `arrow_sign` | shows the way |
| `wall_sign` | a board on a wall; give it a height, such as `"at": [0, 2.2, -2.5]` |
| `label` | a small card on a table |
| `podium` | a speaker's stand with a name |
| `placard`, `note_card` | to hold up |
| `blackboard`, `tv`, `laptop` | a screen or a board with words |
| `shop`, `timber_house`, `stall`, `statue` | a name on a building, a stall or a statue |

Give a sign that matters a `name` and list it in the shot, so the kit checks that it can be read.
The camera can look straight at it.

```json
"things": [{"thing": "sign", "name": "rule", "at": [0.8, -0.2], "text": "NO\nWHISTLING", "trim": "#c8322b"}],
"camera": {"keys": [
 {"at": 0, "on": "rule", "framing": "face"},
 {"at": "never", "from": [0.5, 1.6, 5], "look": [0.2, 1.4, 0], "include": ["ana", "rule"], "focus": "ana"}
]}
```

## Speech bubbles

A line in a bubble belongs to a figure or a build.

```json
{"who": "ben", "at": [0.6, 0], "says": [["laugh", "Nice hat!", 1.6]], ...}
```

The three parts are the time, the words and how many seconds it stays.
Leave the last one out and the kit gives it time to be read.

Keep it to four words.
Use it for what another says, or a joke beside the story.
Do not repeat the caption in it.
Show the face of the one who speaks, and leave room above the head.
The kit reports a bubble that is too short, covers a face or comes from somebody we cannot see.

## Effects

```json
"effects": [
 {"effect": "rain"},
 {"effect": "fire", "at": [0, 0.1, 0], "size": 0.7},
 {"effect": "glow", "on": "lantern", "colour": "#ffb45a"},
 {"effect": "words", "on": "ana", "text": "-1 inch", "from": "shrink"}
]
```

| Effect | What it does |
| --- | --- |
| `rain`, `snow` | falls over the whole picture; rain makes the ground wet |
| `lightning` | two flashes and a bolt; put it far behind, such as `"at": [1, 4, -30]` |
| `fire`, `smoke` | burns or smokes at a spot, with light on what is near |
| `glow`, `sparks` | light round a thing or a hand |
| `glow_eyes` | the eyes of a figure shine |
| `puff` | a burst of dust, for a landing or something that vanishes |
| `confetti`, `notes` | paper in the air, music notes |
| `words` | big letters that rise from a figure |
| `shake` | the camera shakes for a moment |
| `drain` | the colour goes out of the world, as if time stops |

| Field | Meaning |
| --- | --- |
| `on` or `at` | where it is: a figure, a named thing, a build, or a spot; rain, snow, shake and drain need none |
| `hand` | `"left"` or `"right"`, to put it in a figure's hand |
| `from`, `to` | when it starts and stops, as any other time; here `at` is a place, never a time |
| `size`, `amount` | 1 is normal |
| `colour`, `rise` | another colour; metres higher |

An effect the list does not have, such as a splash, a beam, a portal or a swarm of sparks, is a piece of your own code, see [pieces.md](pieces.md).

Use one or two in a shot.
An effect has to change something in the story: somebody looks up, runs or laughs.
Keep fire and glow off a face, because the face must stay the clearest thing.

## Lights out

`"lamps": 0` in a shot turns every lamp and window off, indoors and outdoors.
Cut from the same shot with the lamps on to the same shot with them off, and the viewer sees the light go.
