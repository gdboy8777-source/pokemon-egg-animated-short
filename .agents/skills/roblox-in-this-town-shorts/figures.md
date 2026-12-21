# The cast

The cast is blocky people.
An animal, a monster, a robot or anybody else who is not a blocky person is a build, see [builds.md](builds.md).

Every figure stands on one body with measured sizes: a box torso, box arms and legs, and a tall rounded head with no neck.
The head is 1.07 times as tall as it is wide and two thirds as wide as the body.
Keep those sizes for people: figures look right because the body is measured.
Make people different with clothes, hair, hats and height.
A body of another shape is a build, see [builds.md](builds.md).

```json
{
 "ana": {
  "skin": "#f3c9a4",
  "hair": {"style": "ponytail", "colour": "#54301c", "band": "#e2483d"},
  "top": {"kind": "hoodie", "colour": "#2f7fd0", "trim": "#fff3cf", "emblem": "star", "second": "#ffd24a"},
  "legs": {"kind": "jeans", "colour": "#2f4f86"},
  "shoes": "#d23b32",
  "extras": [{"kind": "satchel"}]
 },
 "grandpa": {
  "skin": "#e9b995", "height": 1.05, "eyes": "small",
  "hair": {"style": "bald", "colour": "#000000"},
  "top": {"kind": "plaid", "colour": "#b5402f", "trim": "#f3d9a8"},
  "legs": {"kind": "trousers", "colour": "#46506a"},
  "hat": {"kind": "straw", "colour": "#e6c987", "trim": "#b5402f"},
  "extras": [{"kind": "moustache", "colour": "#c9c4ba"}]
 }
}
```

Skin, hair, top and legs are needed for everybody.
The kit stops on an unfinished figure, so a placeholder can never reach a shot.

| Part | Choices |
| --- | --- |
| `hair` style | `spiky`, `swept`, `mop`, `long`, `ponytail`, `pigtails`, `bun`, `curls`, `afro`, `buzz`, `bald` |
| `top` | `hoodie`, `tee`, `jersey`, `stripes`, `knit`, `plaid`, `blazer`, `puffer`, `raincoat`, `overalls` |
| `legs` | `jeans`, `shorts`, `trousers`, `track`, `skirt` |
| `hat` | `cap`, `beanie`, `straw`, `hard_hat`, `anvil`, `top_hat`, `crown`, `headphones`, `bow` |
| `extras` | `satchel`, `backpack`, `scarf`, `glasses`, `moustache`, `beard`, `apron`, `rope` (a coil on the belt), `chain` (a gold chain with a medal), `sash` (a band from one shoulder to the other hip) |
| `feet` | `shoes`, `boots`, `bare` |
| `eyes` | `round`, `wide`, `small`, `storybook` |
| `emblem` | `star`, `heart`, `bolt`, `wave`, `sun`, `shield` |
| `height` | 1 is a normal figure, about 0.78 is a small child; 0.1 to 40 makes a tiny or a giant one; a giant needs `at` far behind the houses and a camera low and far away |

`colour` is the garment, `trim` its edges or second stripe, `second` the print or the number.
A hat flattens the hair under it, so the hair shows only below the brim.
`"feet": {"kind": "boots", "colour": "#7d8899", "trim": "#d9a63c", "size": 1.3}` puts large boots on a figure.
`size` goes from 1 to 1.6, and `"off": "left"` leaves that foot bare.
`"shoes"` is still the short way to colour ordinary shoes.
`text` prints a number or a short word on a tee, a jersey, a knit or a hoodie.
These are the ready-made clothes.
Anything else to wear, such as a cape, a helmet, a costume or a hat of your own, is a build worn on the figure, see [builds.md](builds.md#wear-it).

## Dress a role so it reads at a glance

A viewer names a role from one or two things, so choose the thing people expect.
A crown says king or queen, not mayor.
For a mayor or a town leader take `top_hat` and `chain`.
For a winner, a host or a guest of honour take `sash`.
Look at the close face in the cast sheet and ask what the person is, before you use them in a shot.

## Make the hero easy to find

Give the hero one strong colour that nobody else wears.
Give every figure in a shot a different hair shape and a different top, so each can be told apart from far away.
Use clear, full colours for clothes, and keep hair a step lighter than black so its shape shows.
Keep the cast file the same for the whole Short.

Somebody who loses a hat or changes clothes needs a second entry in the cast, such as `ana_no_hat`, with everything else the same.
Cut to a new shot for the change, and hide it with a `puff`.

## Look at them first

```powershell
node render/short.mjs shorts/kite --cast --name cast-1
```

This draws every figure from the front, the side, the back and close, in daylight.
Judge shape first, then clothes, then hair, then the face.
Judge the colours again in the Short's own places, because light changes them.

## Faces

A face is a whole flat drawing.
It changes in one frame, and it never slides or blends.
Put the change on the word that causes it, or a moment before the body moves.

| Feeling | Faces |
| --- | --- |
| Calm | `smile`, `flat`, `happy`, `thinking`, `sleepy` |
| Joy | `laugh`, `giggle`, `sing`, `in_love` |
| Fear | `worried`, `scared`, `terrified`, `hollow` |
| Surprise | `surprised`, `shock`, `embarrassed` |
| Against | `angry`, `annoyed`, `stern`, `smug`, `mock`, `sideeye`, `disgusted`, `determined` |
| Pain | `sad`, `crying`, `hurt`, `dizzy` |
| Speaking | `talk` |

`"faces": [[0, "smile"], ["storm", "terrified"], ["I", "talk", 1.5]]`

`talk` moves the mouth with the words said in that time.
The third number is how many seconds it lasts.
The narrator is usually not seen speaking, so use `talk` only when we look at the one who speaks.
Calm faces blink by themselves.

A fringe hides the brows, and anger and worry sit in the brows.
Give a figure who must look angry or worried `long`, `swept` or `buzz` hair.

See them all with `--faces ana ben`, on figures or on builds; a build is seen from the front, so a face on its side shows edge-on.
The same command checks every face, your own ones too.

## A new face

The library's faces are a start.
Draw any face you need once in `faces.json`, give it a name, and use that name in a shot's `faces`, on a figure or a build.
It is drawn with the same ink as the library, so it matches.
To keep it for later Shorts, put it in the kit's `library/faces.json`.

```json
{"doubt": [
 {"ring": [0.34, 0.45, 0.13], "look": [0.2, 0]},
 {"ring": [0.66, 0.45, 0.14], "look": [0.2, 0], "lid": 0.45},
 {"line": [0.4, 0.68, 0.52, 0.75, 0.64, 0.67]}
]}
```

Places run from 0 to 1, from the left and the top of the face.
`ring` is an eye: middle x, middle y, size.
`"lid": 0.4` in a ring closes that share of the eye from the top, and `tilt` slants the lid: above 0 looks angry, below 0 sad.
Never draw a lid as a line over an open eye, because the white then shows above it.
The kit refuses nothing here, but `--faces` reports it.
`line` bends from the first point past the middle point to the last.
`dot` is x, y, size.
`shape` is a list of points, with `"fill"` set to `ink`, `white`, `teeth`, `tongue`, `mouth` or `tear`.
Eyes sit near 0.45 from the top and the mouth near 0.68.
Make one eye a little larger than the other, as the library does.
