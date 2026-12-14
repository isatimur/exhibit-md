// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/exhibit-md/scripts/exhibit-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'exhibit-md.mjs');
const ENGINE = path.join(root, 'skills', 'exhibit-md', 'scripts', 'exhibit-md.mjs');
const example = path.join(root, 'examples', 'harbour-light.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'exhibit-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const mini = { title: 'T', dates: 'D', venue: 'V', works: [{ artist: 'A', title: 'W', year: '2024', medium: 'M' }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /--mode labels\|guide\|prices/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', dates: 'x', venue: 'v', works: [{}], theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /7 problems/);
  assert.match(bad.stderr, /works\[0\]: "artist" is required/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(mini))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; mode, theme and paper flags apply', () => {
  const out = path.join(tmp, 'out', 'labels.html');
  const r = run(['render', example, '--theme', 'salon', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /wall labels, theme salon, paper US Letter, 6 pages/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /theme-salon/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  const g = run(['render', example, '--mode', 'guide', '--out', path.join(tmp, 'g.html')]);
  assert.equal(g.status, 0, g.stderr);
  assert.match(g.stdout, /gallery guide, theme wall, paper A5, 12 pages/);
  assert.match(fs.readFileSync(path.join(tmp, 'g.html'), 'utf8'), /@page\{size:148mm 210mm/);
});

test('render finds images next to the JSON file, whatever the working folder', () => {
  const out = path.join(tmp, 'img.html');
  assert.equal(run(['render', example, '--mode', 'prices', '--out', out]).status, 0);
  assert.match(fs.readFileSync(out, 'utf8'), /data:image\/svg\+xml;base64,/);
});

test('render defaults the output next to the input file, named by mode', () => {
  const input = write('show.json', mini);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'show-labels.html')));
  assert.equal(run(['render', input, '--mode', 'prices']).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'show-prices.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('a missing image exits 1 and says how to fix it', () => {
  const input = write('noimg.json', { ...mini, works: [{ ...mini.works[0], image: 'gone.png' }] });
  const r = run(['render', input]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /cannot read image "gone.png"/);
  assert.match(r.stderr, /relative to the JSON file/);
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'wall,fair', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
  const three = run(['preview', example, '--out', out]);
  assert.match(three.stdout, /3 theme previews/);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--mode', 'poster']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--mode', 'labels', '--paper', 'a5']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
