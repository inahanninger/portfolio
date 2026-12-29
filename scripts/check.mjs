// Run after astro build. Validate the actual static files, including project URLs.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = 'dist';
const read = filename => readFileSync(join(root, filename), 'utf8');
const files = readdirSync(root, { recursive: true }).map(p => p.split(sep).join('/'));
const sitemap = read('sitemap.xml');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.ok(pages.length, 'No pages in sitemap');
const base = new URL(pages[0]);
if (process.env.PAGES_URL) assert.equal(base.href, process.env.PAGES_URL.replace(/\/?$/, '/'));
assert.ok(read('robots.txt').includes(new URL('sitemap.xml', base).href));
assert.ok(files.includes('404.html'));
assert.ok(!files.some(f => f.startsWith('qa-')));
let assets = 0;
function check(raw, from) {
  const url = new URL(raw.replaceAll('&amp;', '&'), from);
  if (url.origin !== base.origin) return;
  assert.ok(url.pathname.startsWith(base.pathname), raw + ' escapes the base URL on ' + from);
  let file = decodeURIComponent(url.pathname.slice(base.pathname.length));
  if (!file || file.endsWith('/')) file += 'index.html';
  const path = join(root, file);
  assert.ok(!relative(root, path).startsWith('..') && files.includes(file),
    'Missing ' + file + ' referenced on ' + from);
  assert.ok(statSync(path).isFile() && statSync(path).size > 0, 'Empty file ' + file);
  if (url.hash) {
    const id = decodeURIComponent(url.hash.slice(1));
    assert.ok(read(file).includes('id="' + id + '"'), 'Missing target ' + raw + ' on ' + from);
  }
  assets++;
}
for (const page of pages) check(page, base);
for (const file of files.filter(f => f.endsWith('.html'))) {
  const from = new URL(file.replace(/index\.html$/, ''), base);
  const source = read(file);
  assert.equal((source.match(/<h1[ >]/g) || []).length, 1, 'Check h1 in ' + file);
  assert.ok(source.includes('<meta name="description" content="'));
  if (file === 'play/index.html') {
    assert.ok(source.includes('rel="canonical" href="' + new URL('art/',base).href + '"'));
    assert.ok(source.includes('location.hash') && source.includes('location.replace('));
  } else if (file !== '404.html') {
    assert.ok(pages.includes(from.href), 'No sitemap entry for ' + file);
    assert.ok(source.includes('rel="canonical" href="' + from.href + '"'), 'Wrong canonical on ' + file);
  }
  for (const [,link] of source.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    assert.ok(link && !link.includes('undefined'), 'Empty or invalid link on ' + file);
    check(link, from);
  }
  for (const [,image] of source.matchAll(/property="og:image" content="([^"]+)"/g)) check(image, from);
}
for (const file of files.filter(f => f.endsWith('.css'))) {
  for (const [,url] of read(file).matchAll(/url\(["']?([^)'"]+)/g)) check(url, new URL(file, base));
}
assert.ok(pages.includes(new URL('art/', base).href) && !pages.includes(new URL('play/', base).href));
const research = read('research/index.html');
for (const key of ['heart-thesis','linear-regression']) {
  const file = 'reports/' + key + '.pdf';
  assert.ok(research.includes('href="' + base.pathname + file + '"'), 'Missing PDF link for ' + key);
  const pdf = readFileSync(join(root,file));
  assert.ok(pdf.subarray(0,5).toString() === '%PDF-' && pdf.includes('%%EOF'), 'Bad PDF for ' + key);
  assert.ok(pdf.equals(readFileSync(join('public',file))), 'PDF differs from original');
}
assert.ok(read('art/index.html').includes('<h1>Art</h1>'));
assert.ok(!read('index.html').includes('/play/'));
assert.ok(read('interests/index.html').includes('class="topic-row"'));
assert.equal((research.match(/class="glyph glyph-document"/g) || []).length, 2);
const books = [...read('interests/index.html').matchAll(/<img [^>]*src="[^"]*\/books\/([^"]+)"/g)];
assert.ok(books.length && books.length === new Set(books.map(m => m[1])).size, 'Check book covers');
console.log('Passed for ' + base.href + ' — ' + pages.length + ' pages, ' + books.length +
  ' books and ' + assets + ' local references, including assets and section anchors.');
