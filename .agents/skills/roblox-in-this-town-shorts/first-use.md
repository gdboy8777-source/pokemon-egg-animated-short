# First use, and coming back

Run this from the kit folder.

```powershell
node setup/check.mjs
```

If `node` is not found, the member installs the LTS version of Node.js from nodejs.org and opens the AI app again.
The check lists what is missing: about 200 MB to download, 570 MB on disk.
Tell the member, get one yes, then install the rest.

```powershell
node setup/check.mjs --install
```

It adds the renderer packages and a drawing browser inside the kit folder.
It needs the internet once and takes one to five minutes, depending on the connection.
It can be run again if it stops.
Nothing is installed outside the kit folder, except the download cache npm keeps for itself.

Draw the first picture.

```powershell
node render/short.mjs setup/first-picture --stills 0.6 --name first
```

If you draw it again, use another `--name`, because the kit never writes over an old picture.
Open `setup/first-picture/renders/first-0.60s.png`.
You should see a smiling boy in a purple hoodie in front of a shop with a red and white awning, with the word "there".
The drawing also reports one fault, about pace, and ends with code 3.
That is expected here, because this test is one short shot: the setup is fine, so change nothing.
The first picture takes about a minute.
Later ones are quicker.

The last line of the check says whether Windows can listen to a voice recording.
That needs English speech in Windows, which most PCs have.
Without it everything else works, and [sound.md](sound.md) says how to bring word times instead.

## Coming back to a Short

Read the Short's `notes.md` and its newest `-checks.md` in `renders/`.
Ask the member what they approved if the notes do not say.
A file on disk does not show that the member liked it.
