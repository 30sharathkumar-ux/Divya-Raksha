/* Dependency-free syntax and offline-shell consistency checks. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const web = path.join(root, 'public');
function checkTree(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) checkTree(file);
    else if (entry.name.endsWith('.js')) new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
  }
}
for (const dir of ['public', 'scripts', 'test']) checkTree(path.join(root, dir));
new vm.Script(fs.readFileSync(path.join(root, 'server.js'), 'utf8'), { filename: 'server.js' });

const html = fs.readFileSync(path.join(web, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
assert.equal(scripts.length, (html.match(/<script\b/g) || []).length, 'Use external classic scripts');
assert.equal(new Set(scripts).size, scripts.length, 'Duplicate script in index.html');
const worker = fs.readFileSync(path.join(web, 'sw.js'), 'utf8');
const shell = vm.runInNewContext(worker + '\nSHELL', { self: { addEventListener() {} } });
assert.deepEqual(scripts, Array.from(shell).filter((file) => file.endsWith('.js')), 'Offline script order differs');
for (const asset of shell) assert.ok(fs.existsSync(path.join(web, asset)), 'Missing offline asset ' + asset);
console.log('JavaScript syntax, script order and offline assets passed.');
