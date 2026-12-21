# Pokémon Egg – animated short (Remotion + Three.js)

A 1920×1080, 30 fps animated story (11 min 40 s) built on the *Roblox In This Town Shorts* kit
(Remotion + Three.js, blocky 3D characters) and synchronised to the supplied narration.

* `shorts/pokemon-egg/` – the project: `script.txt`, `words.json` (word timings from the narration),
  `lines.json` (speaker per line), `cast.json`, `builds/` (original blocky creatures), `shots/` (345 generated shots),
  `story/board.mjs` (the storyboard – edit this), `story/gen-shots.mjs`, `story/gen-assets.mjs`, `sound/narration.mp3`.
* `render/` – renderer. `render/src/Captions.tsx` is the premium word-highlight subtitle system.
* `.github/workflows/render.yml` – renders on GitHub Actions (parallel shards), joins, mixes sound, uploads to a Release.

## Edit & re-render
```
node shorts/pokemon-egg/story/gen-assets.mjs   # characters
node shorts/pokemon-egg/story/gen-shots.mjs    # storyboard -> shots
node render/validate.mjs shorts/pokemon-egg    # check
```
Then run the *Render video* workflow (mode `stills` for test pictures, `full` for the final MP4).

No credentials are stored in this repository; the workflow uses the built-in `GITHUB_TOKEN`.
Pokémon names/characters are © Nintendo/Game Freak; the creatures here are original blocky fan-style models.
