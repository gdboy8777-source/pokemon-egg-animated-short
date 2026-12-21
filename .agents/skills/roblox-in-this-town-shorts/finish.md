# Draw, look, fix, finish

Give every drawing a new `--name`.
Old ones are kept, so you can compare.

| Step | Command | Time on an ordinary PC |
| --- | --- | --- |
| A build beside a person, from every side and moving | `node render/short.mjs shorts/kite --builds goose --name goose-1` | about a minute |
| A few pictures | `node render/short.mjs shorts/kite --stills 0.6 4.2 9 --name look-1` | about 25 seconds for each picture |
| One or more shots | `node render/short.mjs shorts/kite --draft --shots opening --name opening-1` | about 13 seconds for each second of video |
| The whole draft | `node render/short.mjs shorts/kite --draft --name draft-1` | 10 to 14 minutes for one minute |
| The finished size | `node render/short.mjs shorts/kite --full --final --name kite-final` | about 45 minutes for one minute |

Tell the member the time before you start the last one.
Draw one thing at a time, and leave the PC alone while it draws.

## The loop

1. Draw one picture for each shot, at the moment that matters most.
2. Open each picture at full size, never as a small preview.
   Look at the faces first, then hands, then clothes and hair, then the place.
3. Write down the largest thing that looks wrong.
4. Fix that one thing, draw again and compare.
5. Stop when you cannot name a fault that a viewer would see.

Do the cast first, then the pictures, then the draft.
Most first pictures need three or four rounds.

## What the kit checks by itself

Every drawing writes a `-checks.md` next to it, and the program ends with code 3 if there is a fault.

| It checks | It asks for |
| --- | --- |
| Pace | something new about every two seconds, enough different setups, and no cut to the same view |
| Head and body sizes | the measured body |
| Somebody to look at | no stretch longer than a tenth of a second without a face or a thing that matters |
| Things that matter | a thing that is named, used, held up or looked at is whole in the picture |
| Signs | in the picture, turned to us and large enough, for long enough to read |
| Speech bubbles | readable, over somebody we see, and covering no face |
| The face | in the picture, not hidden, not turned away, sharp |
| Movement | nobody frozen for a second, and a move for everyone the camera stops on |
| Arms | down at rest, and out only when a move asks for it |
| Bodies | no head, arm or leg deep inside another, in one figure or between two |
| Hands | within 6 centimetres of what they take, and never empty in a throw |
| The camera | moving on at least 85% of the frames, and not inside or behind a wall or a thing |
| Contrast and colour | inside the range of good pictures in this style, with white that is white. Too flat means: put light clothes against a dark background or dark against light. A picture that is mostly open sea, sky or snow passes when what we look at stands out |
| Captions | inside the picture, large enough, and not over a face or the words on a thing |
| Words on things | nobody, and no arm, in front of them |
| Heads | not tipped so far down that a close face is lost, and no dark underside of the head showing under a close face |
| Hand-overs | no arm across its own body |
| Crowds | at least three heads in the picture, and nobody cut off as a block or a sliver at the edge |
| Builds | no parts going into each other as it moves, nothing but legs and wheels in the ground for one that stands on it, riders not sunk into it, nobody through it, and a face it has in the picture, turned to us, not hidden and large enough to read when the camera is on it |
| Sound | every placed sound and every word can be heard, the music is never gone for a second, the background stays far under the voice, and the true peak of the finished video is at or under -1 dBFS |
| Hidden data | no program name, date or title anywhere in the video file, the sound included |

Fix every fault, or write in `notes.md` why it is wanted.
A check measures numbers, so it can be wrong about a scene it was not made for; look at the picture before you change a scene to please it.
Movement, the camera and the sound are checked on a draft, not on single pictures.

## What a person must watch

Play the draft once at normal speed, then look at the moving parts frame by frame.

```powershell
node render/short.mjs shorts/kite --strip opening ana head --every 4 --name strip-1
```

This draws one figure's head, or `body`, through a whole shot on one sheet.

Look for these, because no check sees them:

- an arm that goes through a wall, a table or a thing
- somebody in a crowd who goes through a neighbour
- a thing that floats, or sits wrong in a hand
- a face that does not fit the words
- a sentence whose picture does not show it
- a cut that jumps
- a word on screen that is not in the script

If you cannot watch or hear a video, say so, and ask the member to watch and listen to the draft.
Never say you checked something you did not look at or listen to.

## Finish

Show the member the draft, with the clock in its corner.
The clock marks a preview, and a preview is never uploaded.
After their yes, draw the finished size with `--full --final`.
Open its checks, look at one picture from each shot and at the last second, and give the member the MP4.
The kit writes it with no hidden data and searches the whole file for the names of the programs that made it.
If the checks name one, do not upload the video.

The video already has its sound, as in [sound.md](sound.md).
Use the member's real voice before the finished size, because a new voice moves every cut.
