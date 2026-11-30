'use strict';

const { execFileSync } = require('node:child_process');

const files = new Set([
  'graphify-out/graph.json',
  'graphify-out/graph.html',
  'graphify-out/GRAPH_REPORT.md',
  'graphify-out/.graphify_analysis.json',
  'graphify-out/.graphify_labels.json',
  'graphify-out/.graphify_labels.json.sig',
]);

function changedPaths(range, run = execFileSync) {
  return run('git', ['diff', '--name-only', '--no-renames', '-z', range], { encoding: 'utf8' })
    .split('\0').filter(Boolean);
}

function isMapInput(file) {
  return ['.graphifyignore', '.gitignore'].includes(file) || (
    /^(bin|lib|scripts)\//.test(file)
    && !/\.(md|mdx|json|css)$/.test(file)
    && !/(?:^|\/)(?:dist|build|node_modules|fixtures|tests?|__tests__|generated|__generated__|__pycache__|\.venv)\//.test(file)
    && !/\.(?:spec|test|selftest|generated)\./.test(file)
    && !file.startsWith('scripts/wiki/graph/viewer/vendor/')
  );
}

function mapOnly(paths) {
  return paths.length > 0 && paths.every(file => files.has(file));
}

module.exports = { changedPaths, isMapInput, mapOnly };
