// Publishes the website (plus the Android APK) to the gh-pages branch.
//   node scripts/deploy.mjs            build the site, include the newest debug APK and push
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, rmSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const run = (cmd, args, cwd = root) => execFileSync(cmd, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
const out = (cmd, args) => execFileSync(cmd, args, { cwd: root }).toString().trim();

run('npm', ['run', 'build']);
const site = mkdtempSync(join(tmpdir(), 'metro-site-'));
cpSync(join(root, 'dist'), site, { recursive: true });
const apk = join(root, 'android/app/build/outputs/apk/debug/app-debug.apk');
if (existsSync(apk)) copyFileSync(apk, join(site, 'metro-drive-3d.apk'));
else console.warn('No APK found: publishing the website only.');
writeFileSync(join(site, '.nojekyll'), '');

const remote = out('git', ['config', '--get', 'remote.origin.url']);
const name = out('git', ['config', 'user.name']);
const email = out('git', ['config', 'user.email']);
run('git', ['init', '-q', '-b', 'gh-pages'], site);
run('git', ['config', 'user.name', `"${name}"`], site);
run('git', ['config', 'user.email', email], site);
run('git', ['add', '-A'], site);
run('git', ['commit', '-q', '-m', `"Publish site ${new Date().toISOString().slice(0, 16)}"`], site);
run('git', ['push', '-q', '--force', remote, 'gh-pages'], site);
rmSync(site, { recursive: true, force: true });
console.log('Published.');
