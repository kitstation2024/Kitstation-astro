import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStructuredData, serializeStructuredData, plainText } from '../../src/lib/seo/structured-data.js';
import { canonicalUrl, semanticIds } from '../../src/data/seo/site.js';
import { serviceDefinitions } from '../../src/data/seo/pages.js';
import { mainFaqs, softwareFaqs, faqsPageData, legacyFaqSections } from '../../src/data/seo/faqs.js';
import { projectServices } from '../../src/data/projects.js';

const build = (path, extra = {}) => buildStructuredData({ path, title: 'Página de Kitstation', description: 'Descripción publicada.', ...extra });
const hasType = (node, type) => [].concat(node['@type']).includes(type);
const nodeOf = (graph, type) => graph['@graph'].find(node => hasType(node, type));

test('stable identity, graph relationships, and canonical URLs independent of host', () => {
  for (const path of ['/', '/sobre-kit', '/contacto', '/desarrollo-de-software']) {
    const graph = build(path);
    assert.equal(graph['@context'], 'https://schema.org');
    assert.equal(nodeOf(graph, 'Organization')['@id'], semanticIds.organization);
    assert.equal(nodeOf(graph, 'WebSite').publisher['@id'], semanticIds.organization);
    assert.equal(nodeOf(graph, 'WebPage').isPartOf['@id'], semanticIds.website);
    const ids = graph['@graph'].map(node => node['@id']);
    assert.equal(new Set(ids).size, ids.length);
  }
  for (const input of ['http://localhost:4321/proyectos/?x=1#test', 'https://preview.example/proyectos/', '/proyectos?x=1']) {
    assert.equal(canonicalUrl(input), 'https://kitstation.pe/proyectos');
  }
});

test('each service has specific content and points to the shared provider', () => {
  for (const [path, service] of Object.entries(serviceDefinitions)) {
    const graph = build(path);
    const node = nodeOf(graph, 'Service');
    assert.equal(node.description, service.description);
    assert.equal(node.name, service.name);
    assert.equal(node.provider['@id'], semanticIds.organization);
    assert.equal(node['@id'], `${canonicalUrl(path)}#service`);
    assert.equal(nodeOf(graph, 'WebPage').mainEntity['@id'], node['@id']);
  }
});

test('new services can be declared without modifying a layout or route switch', () => {
  const service = { name: 'Integración nueva', description: 'Contenido real de la página.', serviceType: 'Integración de APIs' };
  const graph = build('/servicios/nuevo', { seo: { service } });
  assert.equal(nodeOf(graph, 'Service').name, service.name);
  assert.equal(nodeOf(graph, 'Service').provider['@id'], semanticIds.organization);
});

test('FAQPage uses the same published data as the visual components', () => {
  const cases = [['/', mainFaqs], ['/desarrollo-de-software', softwareFaqs], ['/faqs', faqsPageData], ['/preguntas-frecuentes', legacyFaqSections.map(section => ({ question: section.title, answer: section.content }))]];
  for (const [path, source] of cases) {
    const graph = build(path);
    const faq = nodeOf(graph, 'FAQPage');
    assert.deepEqual(faq.mainEntity.map(question => ({ question: question.name, answer: question.acceptedAnswer.text })), source.map(item => ({ question: plainText(item.question), answer: plainText(item.answer) })));
  }
  assert.equal(nodeOf(build('/contacto'), 'FAQPage'), undefined);
  assert.ok(nodeOf(build('/desarrollo-de-software'), 'Service'));
});

test('only published projects are included, without ownership or application assumptions', () => {
  const graph = build('/proyectos');
  const list = nodeOf(graph, 'ItemList');
  const published = projectServices.flatMap(service => service.projects);
  assert.equal(list.numberOfItems, published.length);
  assert.deepEqual(list.itemListElement.map(entry => entry.item.name), published.map(project => project.title));
  assert.ok(list.itemListElement.every(entry => entry.item['@type'] === 'CreativeWork'));
  for (const path of ['/proyectos', '/linkstation']) {
    const json = JSON.stringify(build(path));
    assert.doesNotMatch(json, /"(?:owns|parentOrganization|subOrganization|brand|offers|price|aggregateRating)"/);
    assert.equal(nodeOf(build(path), 'SoftwareApplication'), undefined);
  }
  assert.equal(nodeOf(build('/linkstation'), 'WebPage').about, undefined);
});

test('page subtypes and breadcrumbs match public navigation', () => {
  for (const [path, type] of [['/sobre-kit', 'AboutPage'], ['/contacto', 'ContactPage'], ['/proyectos', 'CollectionPage']]) {
    const graph = build(path);
    assert.ok(nodeOf(graph, type));
    const crumbs = nodeOf(graph, 'BreadcrumbList').itemListElement;
    assert.equal(crumbs[0].item, 'https://kitstation.pe/');
    assert.equal(crumbs.at(-1).item, canonicalUrl(path));
    assert.deepEqual(crumbs.map(item => item.position), [1, 2]);
  }
});

test('private routes, APIs, errors and noindex pages emit no commercial graph', () => {
  for (const path of ['/api/enviar-formulario', '/api/chat-web', '/admin', '/dashboard/users', '/privado', '/login', '/404', '/500', '/robots.txt', '/sitemap.xml', '/%61pi/test']) assert.equal(build(path), null, path);
  assert.equal(build('/unknown', { status: 404 }), null);
  assert.equal(build('/private-landing', { robots: 'noindex,follow' }), null);
});

test('safe JSON serialization preserves special characters and prevents script breakout', () => {
  const hostile = { text: '</script><script>alert("x")</script> & Perú \u2028 \u2029', nested: ['<', '>', '&', 'ñ', '"'] };
  const encoded = serializeStructuredData(hostile);
  assert.doesNotMatch(encoded, /[<>&\u2028\u2029]/);
  assert.deepEqual(JSON.parse(encoded), hostile);
  const graph = build('/nuevo', { title: hostile.text, description: hostile.text });
  assert.deepEqual(JSON.parse(serializeStructuredData(graph)), graph);
});

test('graphs contain no private configuration, invented credentials or local hostnames', () => {
  const encoded = JSON.stringify(build('/'));
  assert.doesNotMatch(encoded, /localhost|127\.0\.0\.1|TURNSTILE|MAIL_|password|token|secret|api[_-]?key/i);
  assert.doesNotMatch(encoded, /"(?:taxID|vatID|foundingDate|numberOfEmployees|award|aggregateRating|review)"/);
  assert.equal(nodeOf(build('/'), 'LocalBusiness'), undefined);
  assert.equal(nodeOf(build('/'), 'Article'), undefined);
});

test('future published articles require explicit data and have related authorship', () => {
  const graph = build('/articulos/prueba', { seo: { article: { headline: 'Artículo publicado', datePublished: '2026-12-01', author: { name: 'Autor confirmado' } } } });
  const article = nodeOf(graph, 'Article');
  assert.equal(article.author.name, 'Autor confirmado');
  assert.equal(article.publisher['@id'], semanticIds.organization);
  assert.equal(article.mainEntityOfPage['@id'], 'https://kitstation.pe/articulos/prueba#webpage');
});
