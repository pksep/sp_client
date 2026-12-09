import {
  constants,
  copyFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync
} from 'node:fs';
import { basename, join } from 'node:path';

const [source, destination] = process.argv.slice(2);
const { GITHUB_REPOSITORY: repository, RELEASE_TAG: tag } = process.env;
const version =
  /^desktop-v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/.exec(
    tag ?? ''
  )?.[1];
if (!source || !destination || !repository || !version) {
  throw new Error(
    'Expected bundle directories, repository and a desktop-vX.Y.Z release tag'
  );
}

const formats = {
  'darwin-aarch64': ['.app.tar.gz', '.dmg'],
  'windows-x86_64': ['.exe'],
  'linux-x86_64': ['.AppImage', '.deb'],
  'linux-aarch64': ['.AppImage', '.deb']
};

const platforms = {};
mkdirSync(destination, { recursive: true });

for (const [platform, extensions] of Object.entries(formats)) {
  const root = join(source, `smart-press-${platform}`);
  const files = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name));

  for (const extension of extensions) {
    const matches = files.filter(file => file.endsWith(extension));
    if (matches.length !== 1)
      throw new Error(`Expected one ${extension} for ${platform}`);

    const [file] = matches;
    const asset = basename(file).replaceAll(' ', '.');
    copyFileSync(file, join(destination, asset), constants.COPYFILE_EXCL);
    if (extension === '.dmg') continue;

    const signature = readFileSync(file + '.sig', 'utf8').trim();
    if (!signature) throw new Error(`Missing signature for ${asset}`);
    copyFileSync(file + '.sig', join(destination, asset + '.sig'));
    const key = extension === '.deb' ? `${platform}-deb` : platform;
    platforms[key] = {
      signature,
      url: `https://github.com/${repository}/releases/download/${tag}/${encodeURIComponent(asset)}`
    };
  }
}

const manifest = { version, pub_date: new Date().toISOString(), platforms };
writeFileSync(
  join(destination, 'latest.json'),
  JSON.stringify(manifest, null, 2) + '\n'
);
