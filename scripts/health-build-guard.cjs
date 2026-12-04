'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const cp = require('node:child_process');

const hash = value => crypto.createHash('sha256').update(value).digest('hex');

function verifyHealthResponses(root) {
  const env = { ...process.env };
  // A nested node:test child must run its own runner, not inherit the parent's
  // IPC protocol (which can otherwise mask failing tests behind exit code 0).
  delete env.NODE_TEST_CONTEXT;
  const result = cp.spawnSync(
    'node',
    ['--test', 'tests/backend-connection-response.test.cjs'],
    { cwd: root, env, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 }
  );
  if (result.error || result.status !== 0) {
    throw new Error(
      'Health-response regression gate failed; build blocked.\n' +
        (result.stdout || '') +
        (result.stderr || '')
    );
  }
}

function revision(root) {
  const explicit =
    process.env.SOURCE_COMMIT ||
    process.env.CI_COMMIT_SHA ||
    process.env.GITHUB_SHA;
  if (explicit) {
    if (!/^[a-f\d]{40}$/i.test(explicit))
      throw new Error('Invalid source commit');
    return explicit;
  }
  try {
    return cp
      .execFileSync('git', ['rev-parse', 'HEAD'], {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      })
      .trim();
  } catch {
    return null; // No guessed commit in Docker contexts without .git.
  }
}

function healthBuildGuard(root) {
  return {
    name: 'smart-press-health-response-gate',
    apply: 'build',
    enforce: 'post',
    buildStart() {
      verifyHealthResponses(root);
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const files = Object.fromEntries(
          Object.entries(bundle)
            .filter(([name]) => /\.(?:js|css)$/.test(name))
            .map(([name, entry]) => [
              name,
              hash(entry.type === 'chunk' ? entry.code : entry.source)
            ])
        );
        this.emitFile({
          type: 'asset',
          fileName: 'release-manifest.json',
          source:
            JSON.stringify(
              {
                schema: 1,
                commit: revision(root),
                healthResponseGate: 'passed',
                healthSourceSha256: hash(
                  fs.readFileSync(
                    path.join(root, 'src/stores/backend-connection.ts')
                  )
                ),
                regressionTestSha256: hash(
                  fs.readFileSync(
                    path.join(
                      root,
                      'tests/backend-connection-response.test.cjs'
                    )
                  )
                ),
                files
              },
              null,
              2
            ) + '\n'
        });
      }
    }
  };
}

module.exports = { healthBuildGuard, verifyHealthResponses };
