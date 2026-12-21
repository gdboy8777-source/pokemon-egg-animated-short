# Sound

Every video the kit draws has sound: the voice, music under it all the time, a sound on most changes of view, and the sounds of what happens.
The kit places and levels most of it by itself.
You add the voice and the few sounds only this story needs.

Nothing extra is installed.
Steps, doors, creaks, pages, coins, cloth, knocks and falls are recordings that come with the kit, in `library/sounds`.
They are free for everybody to use, also in videos that earn money, and nobody has to be named.
`library/sounds/credits.md` says who made them.
The kit makes all other sounds and its tune with code, so there is nothing to buy.

- [The voice](#the-voice)
- [What the kit does by itself](#what-the-kit-does-by-itself)
- [Sounds for this story](#sounds-for-this-story)
- [Music](#music)
- [Check it](#check-it)

## The voice

The member records the script, or makes the voice with any service they like, and gives you one MP3 or WAV file.
The voice must read `script.txt` word for word, in English.
If your AI app has a voice service connected, such as ElevenLabs, you can make the voice there yourself: show the member the price first, and generate once on their yes.

```powershell
node sound/voice.mjs shorts/kite C:\Users\me\Downloads\voice.mp3
```

Windows listens to the file and finds where every word starts.
The command writes `sound/voice.wav` and puts the real times in `words.json`.
Cuts, moves, captions and talking mouths then follow the voice by themselves, because they are tied to words.

Read what it prints.
It names the words it did not hear for sure, with their times.
It places those words where the voice sounds, and a word after a full stop or a comma on the first sound after the pause.
Check those captions first, because the voice may say something else there.
If it finds less than half of the script, the file is not a reading of this script.

If the voice service gives word times, use them.
They are better than listening again.

```powershell
node sound/voice.mjs shorts/kite voice.mp3 --times voice.json
```

The file needs a `words` list with `text` and `start` in seconds, or letters with their start times.

Draw the draft again after any new voice.
Cuts move with the words, and a shot can become too short for what happens in it.

### No voice yet

Make a free one with the voice inside Windows.

```powershell
node sound/voice.mjs shorts/kite --stand-in
```

It writes new times in `words.json`, as a real voice does, so shots that start on a word move with it.
It sounds like a robot, and it is only for timing the pictures.
Never finish a Short with it unless the member says so.

### Choose the voice by ear

The voice is the part people notice first, before the pictures.
Choose it by ear, next to a Short in the style you want, before anybody pays for a take.
Voice services have free samples in their library: play them yourself, or ask the member to, and keep two or three.
A description such as "bright" or "young" says little about how a voice sounds.

For this style choose a voice that is already high and cartoon-like.
A normal young voice raised afterwards does not get there.
Heavy pitch correction makes any voice sound like a robot, so do not try to fix a voice that way.

Before a full take, make a short test of the first two or three lines.
It costs a small part of the full take and shows whether the voice works with the pictures.

### A voice that acts

The voice carries the Short.
A flat reading makes good pictures feel dull.
Ask for one bright storyteller, about 200 words a minute, who changes mood every few seconds and plays the other characters in another tone.

Mark the script for acting before anybody reads it.
Keep `script.txt` clean, with only the words.
Write `voice.txt` next to it, the same words with a mark in square brackets where the delivery changes.

```text
[excited] In this town, every kite tells the truth.
[sly] So nobody flies one.
[whispers] Except me.
[old man, slow and deep] Put that down, child.
[shouting] The storm is HERE!
[small, close to tears] And then nobody came.
[warmly] Now we all fly one.
```

Go through the script line by line and decide:

| Ask | Mark |
| --- | --- |
| What does the teller feel here? | a mood: excited, nervous, proud, amazed, sad |
| Is this the loudest moment? | one shout, with the word in capitals |
| Is it a secret, or a first look at something? | one whisper |
| Is another character speaking? | who it is, with a pitch and a pace: old man, slow and deep |
| Did something big just happen? | a gasp, a laugh or a short pause |

Use few marks: one where the mood really changes, about every three or four sentences.
Marks for whispering and shouting give a take with some very quiet and some very loud words, and the quiet ones get lost under the music.
Leave whispers out, and keep at most one shout in a Short.
Let the words and the pictures carry the rest.

For a member who reads it aloud, give them `voice.txt` as their directions.
For a voice service, send `voice.txt` only to a model that acts on such marks and does not read them out.
Match the recording with `script.txt` as above, because the marks are not words.

### A paid voice

Say the price and get a yes before you send anything, and make one take.
A voice service counts letters, and the marks count too.
A 30-second script with marks has about 700.
Keep the file it returns.

Some voice models follow such marks and others read them out loud; check which before you send the marked file.
Pick a voice that could be the child who tells the story, as in "Choose the voice by ear" above.

### Faster, at the same pitch

A take that is a little slow can be made faster afterwards, at the same pitch.

```powershell
ffmpeg -i take.mp3 -af "rubberband=tempo=1.16" -ar 48000 -ac 1 voice-faster.wav
```

If ffmpeg says it has no `rubberband`, write `atempo=1.16` in its place.
Up to about 20% faster still sounds like the same person.
Listen to it before you use it, and let the member choose.
Then put the faster file in with `voice.mjs` as usual: the pictures are timed to the voice as it is now.

## What the kit does by itself

| What | When |
| --- | --- |
| The voice evened out | a word much quieter than the words around it is raised, so no word is lost under music and sounds |
| A low hit with a bright top | on the first word; left out when it would cover that word |
| A passing sound: deep swoop, air zip, soft thump, rubbery flick, double whip | on almost every cut, and on a fast camera move inside a shot; never the same one twice in a row |
| A chime | when a glow, sparks or confetti start, when the lamps come back on, and when the camera first goes to a thing |
| Footsteps | while somebody walks or runs, by the ground: stone, wood, grass, sand, snow or wet stone; a heavy `stomp` in boots |
| A rush of air | when somebody or a pile leaves the ground, and when a rope is thrown |
| A creak | while something spins |
| Rustle and grip, a small knock, a thud | taking or handing over, putting down, landing or lying down |
| A gasp, a scream, a cheer, laughter | when a crowd does `recoil`, `cower`, `cheer` or `laugh` |
| A hand bell | when somebody holds up a `bell` |
| Pop, thunder, boom, flame and puff | speech bubbles, lightning, a shaking camera, fire and dust |
| The sound of the place | all through the shot, far under the voice |

It also sets how loud each one is.
Every sound is raised until it can be heard over what plays at that moment, and the place and the music stay far under the voice.
Where loud sounds hide the music, the kit lifts the music a little and softens its own sounds.

If one of its own sounds still cannot be heard, the kit tries another one or leaves it out.
So a fault about a sound is always about one that you placed.

Set `"auto_sounds": false` in a shot, or in `short.json` for the whole Short, to switch off everything in this table, the cut sounds and the footsteps too.
You seldom want that, because a cut with no sound feels empty.
Your own sound on the same moment is enough: the kit then leaves its sound out on that cut.

## Sounds for this story

Put them in the shot file, on a word or a time, as with moves.

```json
"sounds": [
 {"at": "door", "sound": "knock"},
 {"at": "laugh-0.1", "sound": "laughter", "level": -3},
 {"at": 1.2, "sound": "sounds/dog.wav"}
]
```

| For | Sounds |
| --- | --- |
| Steps and falls | `step_stone`, `step_wood`, `step_grass`, `step_sand`, `step_snow`, `step_wet`, `step_soft`, `stomp`, `thud`, `fall` |
| Things | `knock`, `door`, `door_open`, `latch`, `creak`, `click`, `page`, `coin`, `clink` (two glasses), `glass` (breaking), `take`, `set_down`, `flame`, `boing` |
| Water | `splash`, `drip`, `bubbles`, `plop` |
| Bells and horns | `bell`, `school_bell`, `shop_bell`, `church_bell`, `ding`, `whistle`, `horn` |
| People | `gasp`, `cheer`, `clapping`, `laughter`, `giggle`, `scream`, `sigh` |
| Animals | `gull` |
| Passing | `lift`, `swoop`, `dive`, `whoosh`, `zip`, `thump`, `flick`, `whip`, `puff`, `pop` |
| A reveal | `chime`, `shimmer`, `twinkle`, `glint`, `magic` |
| Story turns | `hit`, `shrink`, `grow`, `right`, `wrong`, `tension`, `boom`, `thunder` |

`level` makes one louder or softer, in decibels.
These are the ready-made sounds.
Anything else, such as a bark, a moo or a motor, is a file of the member's own in the Short's folder, named by its path as `sounds/dog.wav` above.

**Give a sound to each thing that makes one in real life.**
Put it on the moment of contact, not on the word that names it.

**Give two sounds their own moment.**
Two that start together become one, and the louder one wins.
Keep a third of a second between them.

**Use the gaps.**
A short sound between two words is clear at half the loudness it needs under a word.

## Music

Music runs from the first picture to the last, under everything.
Without a file, the kit plays its own light tune, which belongs to nobody else.

For the member's own track, put the file in the Short's folder and name it in `short.json`.

```json
"music": "music/bed.mp3", "music_level": 0
```

The kit starts it on the first picture, holds it about 14 decibels under the voice, repeats it if it is short, and lets it ring out after the last word.
Choose something light and even, with no singing and no big build.
`"music": false` switches music off.
Use only music the member may use on their channel, and note where it came from in `notes.md`.

## Change the sound without drawing again

```powershell
node sound/mix.mjs shorts/kite draft-2 draft-2-louder
```

This takes the pictures of `draft-2` and makes a new video with the sounds as they are in the files now.
It works while the words and the cuts are the same.

## Check it

The kit measures every placed sound against everything else that plays at that moment.
It reports each sound that cannot be heard, each stretch where the music is gone for about a second, each word that gets covered, a background that comes too close to the voice, and a Short whose cuts are mostly bare.
The list is in `-sound.json` next to the video.

| It says | Do this |
| --- | --- |
| other sounds cover it | move it into a gap between two words, or choose a sound that is less like its neighbours |
| it is over too soon to be noticed | raise its `level`, or choose a longer sound |
| it is a short hiss that passes for an s or a t | move it into a gap between words, or choose a sound with a lower part |
| it rings like the music and is lost in it | raise its `level`, or move it |
| the music cannot be heard for a while | let the loud sounds there come one after the other, or lower their `level` |
| it starts together with another | move one of them by 0.3 seconds, or leave one out |
| a word is hard to hear | lower the `level` of the sound it names, or move it |
| a word is too quiet for the kit to bring up | record that line again, or make the take again with fewer whisper and shout marks |
| the true peak is over -1 dBFS | lower the `level` of the loudest placed sounds |

The finished loudness is about -12 LUFS with a voice.
The kit measures the true peak of the finished video, between the samples too, and lowers its limiter until that peak is at or under -1 dBFS.
The sound line at the end of a drawing names it.

The measurement knows whether a sound comes through, not whether it sounds right.
Somebody has to listen once, at normal volume, from start to end.
If you cannot hear, ask the member these questions:

- Is every word clear, also the quietest one?
- What did you hear at each sound? Ask before you say what it should be.
- Does any sound come too early, too late or too loud?
- Does the music get in the way?
