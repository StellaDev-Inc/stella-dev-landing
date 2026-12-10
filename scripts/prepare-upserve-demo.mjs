// Materialize the versioned static screen for Next and the standalone Docker image.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {access, chmod, mkdir, mkdtemp, readFile, readdir, rename, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkPublicDemo} from './check-public-demo.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const metadata = path.join(root, 'src/lib/upserve-demo.json');
const description = JSON.parse(await readFile(metadata, 'utf8'));
const {bundle} = description;
if (!/^[a-f0-9]{16}$/.test(bundle)) throw new Error('Invalid public demo release');
const base = path.join(root, 'public/demos/upserve');
const target = path.join(base, bundle);
const archive = path.join(root, 'assets/previews/upserve-team.tar.gz');
const hash = createHash('sha256').update(await readFile(archive)).digest('hex');
if (hash.slice(0, 16) !== bundle) throw new Error('UpServe demo archive does not match its fixture');
try {
  await access(path.join(target, 'index.html'));
} catch {
  await mkdir(base, {recursive: true});
  const staging = await mkdtemp(path.join(base, 'unpack-'));
  try {
    execFileSync('tar', ['-xzf', archive, '-C', staging]);
    try {
      await rename(staging, target);
    } catch (err) {
      if (!['EEXIST', 'ENOTEMPTY'].includes(err.code)) throw err;
      await access(path.join(target, 'index.html'));
    }
  } finally {
    await rm(staging, {recursive: true, force: true});
  }
}

// Older extractions can contain internal specs. Take only generated releases
// out of the web root, retaining them locally for recovery.
await checkPublicDemo(target, description);
// The standalone runtime serves static assets as an unprivileged user.
await chmod(target, 0o755);
const privateCache = path.join(root, '.local-preview-history');
for (const entry of await readdir(base, {withFileTypes:true})) {
  if (!entry.isDirectory() || entry.name === bundle || !/^[a-f0-9]{16}$/.test(entry.name)) continue;
  if (JSON.parse(await readFile(metadata, 'utf8')).bundle !== bundle) break;
  await mkdir(privateCache, {recursive:true});
  const retired = await mkdtemp(path.join(privateCache, entry.name+'-'));
  try {
    await rename(path.join(base,entry.name), path.join(retired,'demo'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await rm(retired, {recursive:true,force:true});
  }
}
