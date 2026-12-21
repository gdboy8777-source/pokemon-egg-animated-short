# The files

All files are JSON with no comments.
A wrong name or field stops the kit, and the message says what to use.

```text
shorts/kite/
  script.txt
  voice.txt             the script marked for acting
  words.json
  cast.json
  short.json
  shots/1-opening.json
  shots/2-market.json
  places/roof.json      only for places of your own
  faces.json            only for faces of your own
  builds/goose.json     creatures and things of your own, from shapes, see builds.md
  pieces/robot.js       creatures and things of your own, in code, see builds.md
  sound/                the voice, made by the kit
  notes.md
```

## words.json

Make temporary times from the script.

```powershell
node words.mjs shorts/kite/script.txt shorts/kite/words.json
```

```json
{"voice_seconds": 3.1, "words": [["In", 0.1], ["this", 0.32], ["town,", 0.54]], "shown_as": {"ok": "OK"}}
```

Each word has its start in seconds.
When there is a recording, [sound.md](sound.md) puts in the real times, and the cuts, moves and captions follow.
`shown_as` changes what a caption shows.
`"coloured": {"storm": "#ffd84a"}` gives a key word its own colour.
Colour about one word in ten, the ones the story turns on.

Captions need no work.
One word shows at a time, low in the picture, white with a black edge, and changes on its time.
Write the words as in a normal sentence, with a capital only at the start of a sentence and in names.
Punctuation at the end of a word is left out of the picture.
Check the spelling against the script.

## short.json

```json
{
 "name": "kite",
 "words": "words.json",
 "cast": "cast.json",
 "shots": [
  {"name": "opening", "file": "shots/1-opening.json", "shows": "the hero, then the whole beach"},
  {"name": "market", "file": "shots/2-market.json", "starts_on": "So", "shows": "she buys string"}
 ]
}
```

The first shot starts at 0.
Every other shot starts on a word.
A word that is said more than once anywhere in the script, not only in this shot, needs a number: add `"occurrence": 2` for the second time, counted from the start of the script.
Capitals do not count: "so" and "So" are the same word.
Use `"starts_at": 6.5` for a time in seconds instead of a word.
`"hold_after"`, next to `"name"` at the top of the file, is how long the last picture stays after the last word, 0.9 seconds if you leave it out, so the music can ring out.
Use `"faces": "faces.json"` if you drew faces.

Most shots last 1.5 to 4 seconds.
The opening and the big moment may last longer, if something new keeps happening in them.

## A shot

```json
{
 "place": "beach",
 "time": "noon",
 "figures": [
  {"who": "ana", "at": [0, 1], "facing": 10,
   "moves": [{"at": 0, "move": "wave"}, {"at": "kite", "move": "point", "target": [0, 6, -10]}],
   "faces": [[0, "happy"], ["kite", "surprised"]]}
 ],
 "camera": {"move": "push_in", "on": "ana"}
}
```

| Field | What it holds |
| --- | --- |
| `place` | a kit place by name, or your own file such as `"../places/roof.json"` |
| `time` | `noon`, `morning`, `golden`, `sunset`, `overcast` or `night` |
| `figures` | who is there, see [moves.md](moves.md) |
| `crowds` | many people at once, see [moves.md](moves.md) |
| `things` | things to hold or to place, see [places.md](places.md) |
| `builds` | creatures and things built from shapes, see [builds.md](builds.md) |
| `ropes`, `piles`, `birds` | ropes, heaps the wind can take, birds that walk, see [places.md](places.md) |
| `effects` | rain, fire, glow and more, see [effects.md](effects.md) |
| `sounds` | sounds for this shot, see [sound.md](sound.md) |
| `lamps` | `0` turns every lamp and window off |
| `captions` | the height of the captions in this shot, 0.5 to 0.86; 0.69 if you leave it out |
| `camera` | see [camera.md](camera.md) |

## Where things are

Distances are in metres.
A spot on the ground is `[x, z]`.
A spot in the air is `[x, height, z]`.
x grows to the right and z grows toward the usual camera.
A grown figure is 1.8 metres tall.

`facing` is in degrees: 0 looks at the usual camera, 90 to the right of the picture, -90 to the left, 180 away.

Keep 1.4 metres between two figures side by side, or put one half a metre further back.
The kit reports figures that go through each other.

## When things happen

Every time in a shot file can be:

| Write | Meaning |
| --- | --- |
| `1.5` | 1.5 seconds after the cut |
| `"bell"` | when that word is said |
| `"bell#2"` | the second time it is said in this shot |
| `"bell-0.2"`, `"bell+0.5"` | a little before or after |
| `"end-1"` | one second before the next cut |

Use words wherever you can, because they stay right when the voice changes.
A word must be said inside the same shot.
