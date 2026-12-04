'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const {
  verifyHealthResponses,
  healthBuildGuard
} = require('../scripts/health-build-guard.cjs');
const root = path.resolve(__dirname, '..');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');

test('real Vite configuration loads the guard through its ESM config bundler', async () => {
  const { resolveConfig } = await import('vite');
  const config = await resolveConfig(
    { root, configFile: path.join(root, 'vite.config.mjs') },
    'build',
    'production'
  );
  assert.ok(
    config.plugins.some(
      plugin => plugin.name === 'smart-press-health-response-gate'
    )
  );
});

test('build gate accepts real source but rejects the old leaking source', t => {
  verifyHealthResponses(root);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sp-health-negative-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.mkdirSync(path.join(tmp, 'src/stores'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'tests'));
  fs.symlinkSync(
    path.join(root, 'node_modules'),
    path.join(tmp, 'node_modules'),
    'junction'
  );
  const source = fs.readFileSync(
    path.join(root, 'src/stores/backend-connection.ts'),
    'utf8'
  );
  assert.ok(source.includes('await response.body?.cancel();'));
  fs.writeFileSync(
    path.join(tmp, 'src/stores/backend-connection.ts'),
    source.replace('await response.body?.cancel();', '')
  );
  fs.copyFileSync(
    path.join(root, 'tests/backend-connection-response.test.cjs'),
    path.join(tmp, 'tests/backend-connection-response.test.cjs')
  );
  assert.throws(() => verifyHealthResponses(tmp), /regression gate failed/);
});

test('build-only plugin emits source, test and actual bundle hashes', () => {
  const plugin = healthBuildGuard(root);
  assert.equal(plugin.apply, 'build');
  let emitted;
  plugin.generateBundle.handler.call(
    {
      emitFile: value => {
        emitted = value;
      }
    },
    {},
    {
      'assets/test.js': { type: 'chunk', code: 'example-code' },
      'assets/test.css': { type: 'asset', source: 'example-style' },
      'index.html': { type: 'asset', source: 'example-html' }
    }
  );
  const manifest = JSON.parse(emitted.source);
  assert.equal(emitted.fileName, 'release-manifest.json');
  assert.equal(manifest.healthResponseGate, 'passed');
  assert.equal(
    manifest.healthSourceSha256,
    hash(fs.readFileSync(path.join(root, 'src/stores/backend-connection.ts')))
  );
  assert.deepEqual(manifest.files, {
    'assets/test.js': hash('example-code'),
    'assets/test.css': hash('example-style')
  });
});

test('real Vite build hashes final CSS and JS after normal generateBundle hooks', async t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sp-manifest-test-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.writeFileSync(
    path.join(tmp, 'index.html'),
    '<script type="module" src="/entry.js"></script>'
  );
  fs.writeFileSync(
    path.join(tmp, 'entry.js'),
    'import "./style.css"; console.log("fixture");'
  );
  fs.writeFileSync(path.join(tmp, 'style.css'), 'body { color: red }');
  const { build } = await import('vite');
  const result = await build({
    root: tmp,
    configFile: false,
    logLevel: 'silent',
    plugins: [
      healthBuildGuard(root),
      {
        name: 'synthetic-final-transform',
        generateBundle(_options, bundle) {
          for (const entry of Object.values(bundle)) {
            if (entry.type === 'chunk') entry.code += '\n/* final transform */';
            else if (entry.fileName.endsWith('.css'))
              entry.source += '\n/* final transform */';
          }
        }
      }
    ],
    build: { write: false }
  });
  const output = result.output;
  const manifest = JSON.parse(
    output.find(entry => entry.fileName === 'release-manifest.json').source
  );
  for (const [file, digest] of Object.entries(manifest.files)) {
    const entry = output.find(asset => asset.fileName === file);
    assert.equal(
      hash(entry.type === 'chunk' ? entry.code : entry.source),
      digest,
      file
    );
  }
  assert.ok(Object.keys(manifest.files).some(file => file.endsWith('.css')));
  assert.ok(Object.keys(manifest.files).some(file => file.endsWith('.js')));
});
