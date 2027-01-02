// Publishes the website to the gh-pages branch. The Android app is installed from Google Play.
//   node scripts/deploy.mjs            build the site and push
import { execFileSync, execSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const git = (args, cwd = root) => execFileSync('git', args, { cwd, stdio: 'inherit' });
const out = (args) => execFileSync('git', args, { cwd: root }).toString().trim();

execSync('npm run build', { cwd: root, stdio: 'inherit' });
const site = mkdtempSync(join(tmpdir(), 'metro-site-'));
cpSync(join(root, 'dist'), site, { recursive: true });
writeFileSync(join(site, '.nojekyll'), '');

const remote = out(['config', '--get', 'remote.origin.url']);
git(['init', '-q', '-b', 'gh-pages'], site);
git(['config', 'user.name', out(['config', 'user.name'])], site);
git(['config', 'user.email', out(['config', 'user.email'])], site);
git(['add', '-A'], site);
git(['commit', '-q', '-m', `Publish site ${new Date().toISOString().slice(0, 16)}`], site);
// Push with the GitHub CLI login, whatever other credential helpers the machine has.
git(['-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential', 'push', '-q', '--force', remote, 'gh-pages'], site);
rmSync(site, { recursive: true, force: true });
console.log('Published.');
