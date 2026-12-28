import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { canonicalUrl } from '../../src/data/seo/site.js';
import { plainText } from '../../src/lib/seo/structured-data.js';

let server, origin;
const root = resolve('.vercel/output/static');
const handlerPath = resolve('.vercel/output/functions/_render.func/dist/server/entry.mjs');

before(async () => {
  // Exercise the actual Vercel production output, not Astro's development renderer.
  const { default: handler } = await import(pathToFileURL(handlerPath).href);
  server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'https://kitstation.pe').pathname);
      const local = resolve(root, `.${pathname}`);
      if (local === root || local.startsWith(root + sep)) {
        for (const candidate of [local, resolve(local, 'index.html')]) {
          if ((await stat(candidate).catch(() => null))?.isFile()) {
            response.end(await readFile(candidate));
            return;
          }
        }
      }
      await handler(request, response);
    } catch { response.statusCode = 500; response.end('Production render failed'); }
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { if (server) await new Promise(done => server.close(done)); });

const hasType = (node, type) => [].concat(node['@type']).includes(type);
const extractGraphs = html => [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
const decode = value => plainText(value.replace(/&#39;/g, "'").replace(/&quot;/g, '"'));

test('all discovered public routes render one coherent, safe production graph', async t => {
  const pages = (await readdir('src/pages')).filter(name => name.endsWith('.astro') && name !== '404.astro').map(name => name === 'index.astro' ? '/' : `/${name.replace('.astro', '')}`);
  const serviceSource = await readFile('src/data/servicePages.ts', 'utf8');
  pages.push(...[...serviceSource.matchAll(/slug: "([^"]+)"/g)].map(match => `/servicios/${match[1]}/`));
  for (const path of pages) await t.test(path, async () => {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200);
    const html = await response.text();
    const graphs = extractGraphs(html);
    assert.equal(graphs.length, 1, 'one script, no old JSON-LD duplicates');
    const graph = graphs[0];
    assert.equal(graph['@context'], 'https://schema.org');
    const nodes = graph['@graph'];
    assert.equal(new Set(nodes.map(node => node['@id'])).size, nodes.length);
    const page = nodes.find(node => hasType(node, 'WebPage'));
    const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)[1];
    assert.equal(canonical, canonicalUrl(path));
    assert.equal(page.url, canonical);
    assert.equal(page['@id'], `${canonical}#webpage`);
    assert.equal(page.name, decode(html.match(/<title>([\s\S]*?)<\/title>/)[1]));
    assert.equal(page.description, decode(html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/)[1]));
    assert.equal(html.match(/<meta\b[^>]*property="og:url"[^>]*content="([^"]+)"/)[1], canonical);
    assert.doesNotMatch(html, /localhost|127\.0\.0\.1|https?:\/\/[^"\s<>]*\.vercel\.app/i);
    assert.doesNotMatch(JSON.stringify(graph), /TURNSTILE|MAIL_FROM|SMTP_|middlewareSecret|api[_-]?key/i);
    const visibleHtml = html.replace(/<script\b[\s\S]*?<\/script>/g, ' ').replace(/<style\b[\s\S]*?<\/style>/g, ' ');
    const visible = decode(visibleHtml);
    for (const faq of nodes.filter(node => hasType(node, 'FAQPage'))) {
      for (const question of faq.mainEntity) {
        assert.ok(visible.includes(question.name), `visible question: ${question.name}`);
        assert.ok(visible.includes(question.acceptedAnswer.text), 'visible answer');
      }
    }
    for (const list of nodes.filter(node => hasType(node, 'ItemList'))) {
      for (const entry of list.itemListElement) assert.ok(visible.includes(entry.item.name), 'published project');
    }
  });
});

test('production errors and API endpoints have no commercial JSON-LD', async () => {
  for (const path of ['/404', '/admin/not-a-page', '/not-a-real-page', '/api/enviar-formulario']) {
    const response = await fetch(origin + path);
    assert.ok(response.status >= 400, path);
    assert.equal(extractGraphs(await response.text()).length, 0, path);
  }
});

test('query strings and trailing slashes cannot change the canonical entity', async () => {
  for (const path of ['/contacto/?campaign=test', '/desarrollo-de-software/?sol=2']) {
    const response = await fetch(origin + path);
    const graph = extractGraphs(await response.text())[0];
    assert.equal(graph['@graph'].find(node => hasType(node, 'WebPage')).url, canonicalUrl(path));
  }
});

test('the advertised generated sitemap uses the same canonical URLs', async () => {
  const robots = await readFile('public/robots.txt', 'utf8');
  assert.match(robots, /Sitemap: https:\/\/kitstation\.pe\/sitemap-index\.xml/);
  const xml = await readFile(resolve(root, 'sitemap-0.xml'), 'utf8');
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(urls.length, 35);
  for (const url of urls) assert.equal(url, canonicalUrl(url));
  assert.ok(urls.includes('https://kitstation.pe/desarrollo-de-software'));
  assert.ok(urls.every(url => !url.includes('/404')));
});
