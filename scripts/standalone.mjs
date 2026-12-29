// Make a portable HTML copy of the production pages, including the original PDFs.
import {readFileSync, writeFileSync} from 'node:fs';
import {join, extname, basename} from 'node:path';
import assert from 'node:assert/strict';

const read = file => readFileSync(join('dist',file),'utf8');
const routes = Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g), m=>new URL(m[1]).pathname);
const base = routes[0];
const types = {'.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.pdf':'application/pdf'};
function data(url) {
  assert(url.startsWith(base), 'Unexpected asset: '+url);
  const mime = types[extname(url)];
  assert(mime, 'Unknown asset format: '+url);
  return 'data:'+mime+';base64,'+readFileSync(join('dist',url.slice(base.length))).toString('base64');
}
const scripts = new Set();
const styles = new Set();
const pages = routes.map(url=>{
  const file = url.slice(base.length);
  const html = read(file+'index.html');
  const title = html.match(/<title>(.*?)<\/title>/)[1].replaceAll('"','&quot;');
  for (const [,src] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) styles.add(src);
  for (const [,js] of html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)) scripts.add(js);
  const content = html.match(/<main [^>]*>([\s\S]*?)<\/main>/)[1]
    .replace(/href="#(?!main"|top")([^"]+)"/g, 'href="#/'+file+'$1"');
  return '<div data-section="'+file.replace(/\/$/,'')+'" data-title="'+title+'"'+(file?' hidden':'')+'>'+content+'</div>';
});
const shell = read('index.html').match(/<body[^>]*>([\s\S]*?)<script type="module">/)[1];
const body = shell.replace(/(<main [^>]*>)[\s\S]*?(<\/main>)/,(_,start,end)=>start+pages.join('')+end)
  .replace(/src="(\/[^"]+)"/g,(_,src)=>'src="'+data(src)+'"')
  .replace(/href="(\/[^"]*)"/g,(_,href)=>{
    if(href.endsWith('.pdf')) return 'download="'+basename(href)+'" href="'+data(href)+'"';
    const [path,hash=''] = href.split('#');
    assert(routes.includes(path), 'Unexpected route: '+path);
    return 'href="#/'+path.slice(base.length)+hash+'"';
  });
const css = [...styles].map(url=>read(url.slice(base.length))
  .replace(/url\(["']?(\/[^"')]+)["']?\)/g,(_,file)=>'url("'+data(file)+'")')).join('\n');

function navigate() {
  const sections = [...document.querySelectorAll('[data-section]')];
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('#toggle');
  const main = document.querySelector('main');
  function route() {
    const hash = location.hash.replace(/^#\/play(?=\/|$)/,'#/art');
    if (hash !== location.hash) {
      try { history.replaceState(null,'',hash); } catch { /* Sandboxed preview */ }
    }
    const [,key='',target] = hash.split('/');
    const current = sections.find(el=>el.dataset.section===key) || sections[0];
    for (const el of sections) el.hidden = el!==current;
    document.title = current.dataset.title;
    for (const a of menu.querySelectorAll('a')) {
      if (a.hash==='#/'+(current.dataset.section ? current.dataset.section+'/' : '')) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    if (toggle.getAttribute('aria-expanded')==='true') toggle.click();
    if (key==='research') {
      // Data URLs can always be saved. Blob URLs also open in the browser's PDF reader.
      for (const a of current.querySelectorAll('a[download][href^="data:application/pdf"]')) {
        if (!navigator.pdfViewerEnabled || !URL.createObjectURL) continue;
        const bytes = Uint8Array.from(atob(a.getAttribute('href').split(',')[1]),ch=>ch.charCodeAt(0));
        a.href = URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
        a.removeAttribute('download');
      }
    }
    const anchor = target && document.getElementById(target);
    if (anchor && current.contains(anchor)) anchor.scrollIntoView();
    else window.scrollTo(0,0);
  }
  addEventListener('hashchange',route);
  document.addEventListener('click',event=>{
    const a=event.target.closest('a');
    if (!a) return;
    if (a.hash==='#top' || a.hash==='#main') {
      event.preventDefault();
      if (a.hash==='#main') main.focus();
      document.querySelector(a.hash).scrollIntoView();
    } else if(a.hash===location.hash && a.hash.startsWith('#/')) route();
  });
  route();
}
const html = '<!doctype html><html lang="en-GB"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Ina Hanninger</title><link rel="icon" href="'+data(base+'favicon.png')+'"><style>'+css+'</style></head><body id="top">'+body+
  [...scripts].map(js=>'<script>(()=>{'+js+'})();</script>').join('')+
  '<script>('+navigate.toString()+')();</script></body></html>';
assert.equal([...html.matchAll(/data:application\/pdf;base64,/g)].length,2);
assert.equal([...html.matchAll(/<div data-section=/g)].length,routes.length);
assert(!/\s(?:href|src)="\//.test(html));
assert(!/\b(?:href|src)="undefined/.test(html));
const output = 'Ina-Hanninger-Preview.html';
writeFileSync(output,html);
console.log('Created '+output+' with '+routes.length+' pages and both PDFs.');
