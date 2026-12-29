// Build-output check: the home page uses the shared kit shell (owner rules 2026-12-20).
// Run `pnpm build` first, then `pnpm test`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const html = readFileSync(new URL('../out/index.html', import.meta.url), 'utf8');
const header = html.match(/<header data-oriz-header[\s\S]*?<\/header>/)?.[0] ?? '';
const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';

test('header is the kit header with no pills and nothing sticky', () => {
  assert.ok(header, 'kit header missing');
  assert.doesNotMatch(header, /rounded-full/);
  assert.doesNotMatch(html, /\bsticky\b/);
  const nav = header.match(/<nav aria-label="Sections"[\s\S]*?<\/nav>/)?.[0] ?? '';
  assert.match(nav, /<a href="\/work\/" aria-current="page" class="[^"]*bg-muted/);
});

test('page uses the kit page frame and sidebar, with the right current page', () => {
  assert.match(html, /data-oriz-frame-content/);
  const sidebar = html.match(/<nav aria-label="Work pages"[\s\S]*?<\/nav>/)?.[0] ?? '';
  assert.ok(sidebar, 'kit sidebar missing');
  const current = [...sidebar.matchAll(/<a href="([^"]+)" aria-current="page"/g)].map((m) => m[1]);
  assert.deepEqual(current, ['/work/']);
});

test('footer is the kit footer with MIT and Cookies', () => {
  assert.match(footer, /href="\/"[^>]*>Oriz home<\/a>/);
  assert.match(footer, /© \d{4} Oriz by Chirag Singhal\. Open source under/);
  assert.match(footer, /href="https:\/\/github\.com\/chirag127\/oriz-work"[^>]*>MIT<\/a>/);
  assert.match(footer, /href="\/legal\/cookies\/"[^>]*>Cookies</);
});

test('no home-made card styles', () => {
  assert.doesNotMatch(html, /<li class="rounded-lg border p-4">/);
});

test('kit button classes are generated in the CSS', () => {
  const cssHref = html.match(/href="(\/work\/_astro\/[^"]+\.css)"/)?.[1];
  assert.ok(cssHref, 'stylesheet link missing');
  const css = readFileSync(new URL(`../out${cssHref}`, import.meta.url), 'utf8');
  assert.match(css, /rounded-\\\[0\\\.5rem\\\]/);
});
