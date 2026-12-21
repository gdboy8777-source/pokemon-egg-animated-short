import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const RENDER = join(dirname(fileURLToPath(import.meta.url)), '..', 'render');
const BROWSER = join(RENDER, 'node_modules', '.remotion', 'chrome-headless-shell', 'win64', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const install = process.argv.includes('--install');

const wanted = JSON.parse(readFileSync(join(RENDER, 'package.json'), 'utf8')).dependencies;

const packagesReady = () =>
	Object.entries(wanted).every(([name, version]) => {
		const path = join(RENDER, 'node_modules', name, 'package.json');
		return existsSync(path) && JSON.parse(readFileSync(path, 'utf8')).version === version;
	});

const run = (command) => spawnSync(command, {cwd: RENDER, stdio: 'inherit', shell: true}).status === 0;

const steps = [
	{name: 'Node.js 24 or newer', size: 'about 100 MB', ready: () => Number(process.versions.node.split('.')[0]) >= 24, fix: null, help: 'Install the LTS version from nodejs.org, then open the AI app again.'},
	{name: 'Renderer packages', size: 'about 75 MB to download, 285 MB on disk', ready: packagesReady, fix: 'npm.cmd ci --ignore-scripts --no-audit --no-fund', help: 'Comes from npm, at the versions fixed in package-lock.json.'},
	{name: 'Drawing browser', size: 'about 120 MB to download, 285 MB on disk', ready: () => existsSync(BROWSER), fix: 'node node_modules/@remotion/cli/remotion-cli.js browser ensure', help: 'Chrome Headless Shell from Google. It stays inside the kit folder.'},
];

if (process.platform !== 'win32') {
	console.error('This kit is made for Windows.');
	process.exit(1);
}

let missing = 0;
for (const {name, size, ready, fix, help} of steps) {
	if (ready()) {
		console.log(`ready    ${name}`);
		continue;
	}
	if (install && fix && run(fix) && ready()) {
		console.log(`ready    ${name}`);
		continue;
	}
	missing++;
	console.log(`missing  ${name} (${size}). ${help}`);
}
const listens = spawnSync('powershell.exe', ['-NoProfile', '-Command', "Add-Type -AssemblyName System.Speech; ([System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers() | Where-Object { $_.Culture.Name -like 'en*' }).Count -gt 0"], {encoding: 'utf8', windowsHide: true});
const canListen = /True/.test(listens.stdout ?? '');
console.log(canListen ? 'ready    English speech in Windows, to time words from a voice recording' : 'optional English speech in Windows is missing. Add "English (United States)" with speech in Settings, Time & language. Everything else works without it.');
console.log(missing ? `\n${missing} missing. ${install ? 'Read the message above, then run this again.' : 'After the member says yes: node setup/check.mjs --install'}` : '\nEverything is ready.');
process.exit(missing ? 2 : 0);
