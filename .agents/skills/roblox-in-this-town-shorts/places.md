# Places

These are the ready-made places.
Change one, or make your own: from a place file, from builds and pieces of your own, or both.

| Place | What is there | Good spots for figures |
| --- | --- | --- |
| `beach` | wet sand, a cliff behind, the sea in front, boats | z from -5 to 3; the water starts at z 4 |
| `street` | shops behind, a pavement, a road | pavement z -4 to -1.4 with `"lift": 0.14`, road z -0.8 to 5 |
| `schoolyard` | a school behind, a painted court, trees | z from -7 to 8 |
| `classroom` | a blackboard, desks in rows | front z -3, between the desks x 0 |
| `room` | a kitchen in warm colours | z from -1.4 to 1, camera at z 4 or nearer |
| `bedroom` | a bed, shelves, a window | x from -2 to 1.2, z from -1.4 to 1, camera at z 4 or nearer |
| `bathroom` | a tub full of foam, a sink, tiles | in the tub at `[0, -0.9]`, `facing` 90, `sit` with `"seat": 0.42`; on the floor z 0 to 0.9, camera at z 4 or nearer |
| `living_room` | a fireplace, a sofa, books | x from -1.6 to 1.8, z from -1.4 to 1.2, camera at z 4.6 or nearer |
| `shop_inside` | full shelves, a counter with a till | shopkeeper z -2.2, customers z -0.4 to 1.6 |
| `park` | a path, trees, a fountain, a slide | z from -4 to 5 |
| `forest` | a clearing with a tent and a ring for a fire | around x 0, z 0, between z -2.6 and 3 |
| `old_town` | timber houses, stalls, a fountain, a castle far behind | x from -4 to 4, z from -4 to 6 |

The same place at another time of day is a new picture.
`old_town` and `street` are strong at night, with lit windows and lamps.
`forest` is for night, with a fire as an effect.
A fire in the `living_room` goes at `[0.1, 0.15, -2.6]`, size 0.55.

On the `beach` the sea is behind the usual camera, so somebody with `facing` 0 looks out to sea.
To show the sea, film from the cliff side, with the camera at about z -8 looking toward z 10, and turn the figures to 180 to see their faces.

A figure on the pavement needs `"lift": 0.14`, because the pavement is higher than the road.
Each place's file in the kit's `library/places/` says where its houses and things stand, with their spots; read it before you put something on a roof or between the houses.
Beyond their own ground lie fields, or the sea beyond the `beach`; look at a still from high up first.

Characters matter more than the place.
Get them right first, then fill the place.

## Change a place

Make a file that starts from a kit place.

```json
{
 "base": "beach",
 "leave_out": ["parasol", "towel"],
 "things": [
  {"thing": "sign", "at": [2.6, -1], "turn": -12, "text": "FORGET IT\nLOSE IT"},
  {"thing": "jetty", "at": [-6, 7], "turn": 90}
 ],
 "scatter": [{"kind": "shells", "count": 80, "area": [-3, 0, 3, 4]}]
}
```

In a shot, write `"place": "../places/my-beach.json"`.

## Make a new place

```json
{
 "ground": [
  {"surface": "grass", "size": [200, 200]},
  {"surface": "paving", "size": [10, 30], "lift": 0.01, "wet": 0.4}
 ],
 "backdrop": [{"kind": "hills", "at": [0, -36]}, {"kind": "town", "at": [0, -16]}],
 "things": [
  {"thing": "tree", "at": [-6, -5], "scale": 1.3},
  {"thing": "lamp_post", "at": [4, -3], "repeat": {"count": 3, "step": [0, 6]}},
  {"thing": "sign", "at": [2, -2], "text": "QUIET TOWN"}
 ],
 "scatter": [{"kind": "leaves", "count": 200, "area": [-8, -6, 8, 8]}]
}
```

A ground and a `wall` take a `colour` too.
A paler one calms a picture that shouts.

Build it in this order:

1. The ground, with a real surface.
2. A backdrop with depth, and a `far` ground, so the eye meets no empty edge.
3. Three or four large things that say where we are.
4. Small things where the camera looks, and a scatter on the ground.
5. A sign in the world that tells the rule.

| Part | Choices |
| --- | --- |
| `surface` | `sand`, `asphalt`, `paving`, `grass`, `boards`, `tiles`, `carpet`, `brick`, `plaster`, `rock` |
| `backdrop` | `cliff`, `hills`, `town`, `islands` |
| `scatter` | `pebbles`, `gravel`, `shells`, `tufts`, `flowers`, `leaves`, `papers` |

`wet` from 0 to 1 adds puddles that mirror the figures.
`shore` puts the sea in front of that z.
`"far"` is what lies beyond the ground out to the horizon, seen from a high camera: a `surface`, such as `"far": "grass"` or `{"surface": "sand", "colour": "#e8d6a8"}`, or `"far": "sea"`.

Some open places:

| Wanted | Place file |
| --- | --- |
| open sea | `{"ground": [{"surface": "sand", "size": [6, 6], "lift": -0.6}], "far": "sea", "backdrop": [{"kind": "islands", "at": [0, -190]}]}`; the sea is at height 0, so a thing below 0 is under water |
| open fields | `{"ground": [{"surface": "grass", "size": [200, 200]}], "far": "grass", "backdrop": [{"kind": "hills", "at": [0, -60]}]}` |
| high in the sky | any outdoor place, with figures and builds at a height and the camera looking out or up, so the ground stays far below |

A place can also be made of builds and pieces of your own: list them under `builds` in each shot, with a `height` and no moves, or write one large piece for the whole place.
`"ambience"` is the quiet sound of the place: `sea`, `birds`, `town`, `room`, `crickets`, `rain`, `fire`, `wind` or `crowd`.
`"indoors": true` lights the place like a room; also give `"ceiling": 3.5` and `wall` things.

Things outdoors: `tree`, `pine`, `bush`, `lamp_post`, `bench`, `fence`, `railing`, `wall_low`, `sign`, `notice_board`, `car`, `boat`, `bin`, `post_box`, `hydrant`, `cone`, `crate`, `barrel`, `flag`, `bunting`, `house`, `shop`, `school`, `court`, `road_line`, `kerb`, `swing`, `slide`, `parasol`, `towel`, `rock`, `jetty`, `lighthouse`, `fountain`, `well`, `statue`, `stall`, `podium`, `banner`, `arrow_sign`, `street_lantern`, `timber_house`, `castle`, `campfire`, `tent`, `log`, `stump`, `mushroom`, `sandcastle`, `snowman`, `weathervane`, `chimney`, `bird`, `moon`.
Put a `moon` far behind, such as `[-9, 24, -60]` with `"scale": 5`: it lights up an empty night sky and makes dark figures stand out.

Things indoors: `wall`, `window`, `view_window`, `door`, `table`, `chair`, `desk`, `shelf`, `board_shelf`, `sofa`, `rug`, `bed`, `lamp`, `pendant`, `blackboard`, `fridge`, `counter`, `stove`, `picture`, `clock`, `globe`, `plant`, `jars`, `fireplace`, `tv`, `till`, `wall_sign`, `label`, `height_chart`, `fish_bowl`, `bathtub`, `sink`, `toilet`, `mirror`, `towel_rail`, `blanket`, `oven`, `bread`, `rubber_duck`.
Things that hang on a wall need a height: `[x, height, z]`.

Things to hold: `shell`, `book`, `phone`, `cup`, `bell`, `key`, `lantern`, `umbrella`, `balloon`, `ball`, `flower`, `letter`, `note_card`, `placard`, `box`, `basket`, `gift`, `cake`, `trophy`, `laptop`, `boot`, `boots`, `straw_hat`, `rope_coil`.

See what any of them looks like: `node render/short.mjs shorts/kite --things bell gift cake --name things-1`.
Without names it draws every thing in the kit.

`node render/short.mjs --names` prints every name in the kit.

These are the ready-made things.
Anything else, or a thing that moves, such as a car that drives, is a build of your own: see [builds.md](builds.md).
The `car` above stands still.

A thing takes `at`, `turn` in degrees, `scale`, `colour`, `trim`, `text` and `size` as `[width, height, depth]`.
Signs, boards and buildings show `text`, see [effects.md](effects.md).
Things face the usual camera.

## Things in a shot

List things that somebody uses in the shot file and give each a `name`.

```json
"things": [
 {"thing": "bell", "name": "bell", "held_by": "ana", "hand": "right"},
 {"thing": "letter", "name": "note", "at": [0.6, 1.2]}
]
```

A thing with a height, such as `"at": [0, 2.5, -1]`, hangs in the air.
Things keep their own size there: a `flag` is a 6-metre pole, so one on a roof wants a `scale` of about 0.3.
Make a thing larger than life, up to 1.5 times, if the story depends on it.

## A thing that spins

```json
{"thing": "weathervane", "name": "vane", "at": [-6.6, 10.1, -3.4], "spins": {"from": "midnight", "speed": 2}}
```

`speed` is turns a second.
A weathervane turns only its upper part; any other thing turns whole.
A weathervane needs a roof under it: the roofs of `old_town` end at 10.3 metres, so this one stands on the left house.

## Ropes

```json
"ropes": [
 {"name": "line", "from": "ana", "hand": "right", "through": [[-1.2, 4.6, -0.4], [1.6, 7.8, -2.2]], "to": [0, 12, -4]},
 {"name": "leash", "from": [-1.9, 0.5, 0.4], "to": "ben", "to_hand": "left"}
]
```

Each end is a figure, a named thing or a spot `[x, height, z]`.
A figure at an end holds the rope, and its arm points along it by itself.
`through` gives the rope bends, and they follow the holder a moment later when the holder walks.
Without `through` the rope sags by `slack`, 0.08 of its length.
`thick` is 0.045 metres; use 0.06 to 0.08 when the rope matters in a wide picture.
`"thrown": "high"` lets the rope shoot out of the hand at that time, in `"for"` 0.8 seconds. Start the holder's `throw` 0.35 seconds before.
Until it is thrown, the rope is a coil in that hand, and the coil gets smaller as the rope flies out.
A `throw` with nothing in that hand is a fault in the checks: give the hand a thing with `held`, or a rope that starts there with `thrown`.

Somebody in the air takes hold with `{"at": "caught", "move": "grab", "rope": "line", "along": 0.6, "hand": "right"}`.
`along` runs from 0 at the `from` end to 1 at the other end.
The body comes to the rope, so the hand always meets it.
Choose the hand on the side of the rope.
For somebody on the ground who holds a rope that goes up, take the hand that keeps the arm off the face, and draw one picture to see it.

A whole crowd hangs on a rope like this:

```json
"crowds": [{"count": 26, "rope": "line", "along": [0.25, 1]}]
```

They hold it on both sides in turn.
Keep about two people for each metre of rope, or they become one lump, and leave the lowest quarter of the rope empty so the viewer sees it.
Show such a rope far away, with the one who holds it small at the bottom and all of it in the picture.

## Piles, and wind that takes them

```json
"piles": [{"thing": "gift", "count": 40, "at": [0.8, 0.2], "wide": 0.8, "lifts": "storm", "toward": [1.6, 9, -1.5]}]
```

Any thing can be heaped up.
`lifts` is when the wind takes it, the top first, and `toward` is the spot in the sky it flies to.
Leave `lifts` out and the pile stays.
`"count": 1` is one thing blown away, such as a `straw_hat` from a head.
`colours` is a list, dealt out over the pieces.

## Birds that walk

```json
"birds": [{"count": 9, "from": [1.5, 1.5], "to": [8, 1.7], "gap": 0.7}]
```

They walk in a line.
`from` is where the first one is when the shot opens, and the others are already behind it.
`speed` is 0.9 metres a second, and a bird of `size` 1.2 is about 0.8 metres tall, as high as a figure's hips.

## Light

The light and the finish are set once, for every Short, so leave them alone and choose a time of day.
`noon` is clear and strong, `golden` warm, `sunset` has a low sun behind the place, `night` is blue with lit windows.
Start at noon and save another light for the turn of the story.

White must stay white and faces must stay sharp.
Keep the hero off a wall or a window of the same colour.
If a picture looks dull, change what is in it: a darker wall behind a light figure, a stronger colour on the clothes, another time of day.
The kit measures contrast and colour for every shot and says when one is off.
Night may be darker than day, and the kit allows for it.
