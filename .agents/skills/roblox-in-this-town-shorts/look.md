# The look

Everything in the kit is an offer: a face, a body, a move, a place, a sound.
Take it, change it, or draw your own.
The one thing that stays is the look: whatever you make sits beside the kit's people and places as if the same hand made it.

## What the look is

**Shapes.**
Chunky blocks with softly rounded edges, about an eighth of the smallest side.
Balls, cylinders, cones and wedges where a block would read wrong.
Few parts: a creature reads best with six to thirty.
Big heads and short, thick limbs.
Sharp edges only where the thing itself is sharp: horns, spikes, fins, claws.

**Surfaces.**
Matte, with a fine painted texture that shows up close and reads as flat colour from far away: fur strokes, scales, cloth, wood grain, stone.
Metal and glass now and then, glow only for lights, eyes and magic.
No photos and no realistic textures.

**Faces and other drawn details.**
Flat drawings in black ink on a flat side of a part, with a hand-drawn line that tapers and wobbles a little.
Eyes are large white rings with a black dot, brows are thick strokes, a mouth is one simple shape.
A face can be the kit's, part of it, one you draw in the same ink, one made of shapes, or none at all.
A head has one mouth: a snout, a jaw, a beak or a muzzle is that mouth, so ask the kit for no other.
For anything but the kit's people, the kit's face is eyes and brows, and its mouth comes only when you name it in `draw`.

**Colours.**
Full, clean colours, like the clothes in the wardrobe.
One main colour, one lighter one for a belly or a face, one dark one for details.
Black parts and hair a step lighter than black, so their shape shows.
White stays white.

**Light and shadow.**
The kit sets the sun, the sky and the night once for every Short.
Things of your own take the same light when they use the kit's surfaces: a `look` in a shapes file, or `kit.material` in code.
Everything solid casts a shadow and stands on the ground with a soft dark patch under it, unless it flies, floats or swims.

**Detail at each distance.**
Up close, the texture and the face carry the picture.
In a wide view, only the outline and the colours are left, so a part thinner than about a tenth of the body disappears.
Make a thing read from its outline first.

**Movement.**
Bouncy and toy-like.
Everything breathes or sways a little, and nothing stands perfectly still.
Heavy things move slowly and land hard; small things are quick.

## How to check yours

Draw it beside a kit person, in the same light:

```powershell
node render/short.mjs shorts/kite --builds dragon --name look-1
```

The first picture on the sheet shows the build next to the first figure of your cast, or a stand-in person when there is no cast yet.
A grown kit person is 1.8 m tall; check a size word in the member's sentence, such as "tiny" or "giant", on this picture.

1. Open the sheet at full size.
2. Name the largest thing that does not match the person beside it: the edges, the surface, a colour, the face, the size of the details.
3. Fix that one thing, draw again with a new `--name`, and compare.
4. Stop when nothing next to the person looks as if it came from somewhere else.
