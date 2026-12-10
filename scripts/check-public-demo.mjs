import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

// Inspect what will actually be served, including generated scripts and the outer page's binding.
export async function checkPublicDemo(root, description) {
  const forbidden = [
    ['private ticket', /\b(?!FILM-)[A-Z]{2,8}-\d{3,}(?:-\d+)?\b/],
    ['source path', /(?:backend\/app\/|frontend\/src\/|docs\/architecture\/|\/Users\/[a-zA-Z][^/ ]*\/)/],
    ['service route', /\/api\/[a-zA-Z0-9_{-]+/],
    ['internal capacity code', /\b[A-Z]+_(?:QUEUE|WORKER|QUOTA|PERSON)_(?:FULL|LIMIT|HOST)\b/],
    [
      'credential',
      /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|(?:sk_live_|sb_secret_|ghp_)[A-Za-z0-9_-]{20,}|\beyJ[\w-]+\.eyJ[\w-]+\.[\w-]{16,}/,
    ],
    ['database connection', /\b(?:postgres(?:ql)?|mongodb(?:\+srv)?|redis|mysql):\/\/[^\s"']+:[^\s"']+@/],
    ['signed media URL', /[?&](?:X-Amz-Signature|X-Goog-Signature)=[a-f\d]{20,}/i],
    ['credentialed URL', /https?:\/\/[^\s/"']+:[^\s/"']+@/],
    [
      'credential',
      /\bAIza[\w-]{35}\b|\bgithub_pat_[\w]{65,}|\bxox[bpaors]-[\w-]{20,}|\bsk-(?:proj-|ant-)[\w-]{25,}/,
    ],
  ];
  function verify(name, text) {
    for (const [label, pattern] of forbidden)
      if (pattern.test(text)) throw new Error('Public demo includes ' + label + ' in ' + name);
  }
  verify('outer binding', JSON.stringify(description));
  const spec = JSON.parse(await readFile(path.join(root, 'canvas/upserve.json'), 'utf8'));
  const ids = new Set(spec.nodes.map(({ node }) => node.id));
  if (ids.size !== spec.nodes.length || !ids.has(description.scenario))
    throw new Error('Broken public scenario ID');
  for (const mark of description.bookmarks) if (!ids.has(mark.id)) throw new Error('Broken public bookmark');
  for (const { file, node } of spec.nodes) {
    if (file !== 'studio/' + node.id + '.yaml' || !/^([SLDE]|ST|SC)-47-\d+$/.test(node.id))
      throw new Error('Non-public node identity');
    for (const id of [
      ...(node.uses ?? []),
      ...(node.reads ?? []),
      ...(node.writes ?? []),
      ...(node.screens ?? []),
      ...(node.emits ?? []),
      ...(node.steps ?? []).map((s) => s.step),
    ]) {
      if (!ids.has(id)) throw new Error('Dangling public node reference');
    }
  }
  for (const name of await readdir(root, { recursive: true })) {
    const segment = name.split(path.sep)[0];
    if (!['canvas', 'index.html', 'studio.js', 'studio.css'].includes(segment))
      throw new Error('Unexpected application asset in public demo');
    if (/(?:\.map$|\.env(?:\.|$)|\.(?:pem|p12|key|p8)$)/i.test(name))
      throw new Error('Private file type in public demo');
    if (/\.(?:js|mjs|json|html|css|svg|txt)$/.test(name))
      verify(name, await readFile(path.join(root, name), 'utf8'));
  }
}
