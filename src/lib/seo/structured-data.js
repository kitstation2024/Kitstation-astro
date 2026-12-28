import { siteIdentity, canonicalUrl, semanticIds } from '../../data/seo/site.js';
import { serviceDefinitions, pageDefaults } from '../../data/seo/pages.js';

/** @typedef {{question: string, answer: string}} Faq */
/** @typedef {{name: string, description?: string, url?: string}} PublishedProject */
/** @typedef {{name: string, description: string, serviceType?: string|string[]}} Service */
/** @typedef {{headline: string, datePublished: string, dateModified?: string, author: {name: string, url?: string}, image?: string}} PublishedArticle */
/** @typedef {{name?: string, type?: string, description?: string, service?: Service, faqs?: Faq[], projects?: PublishedProject[], article?: PublishedArticle}} PageSemantics */
/** @typedef {Record<string, any>} SchemaNode */

const reference = id => ({ '@id': id });
const country = { '@type': 'Country', name: 'Perú' };

export function plainText(value) {
  return String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/&#(x[0-9a-f]+|\d+);/gi, (_, code) => String.fromCodePoint(code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, entity) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' })[entity]).replace(/\s+/g, ' ').trim();
}

/** Safe inside <script>: JSON remains parseable without an HTML closing-tag escape. */
export function serializeStructuredData(value) {
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, character => ({ '<': '\\u003c', '>': '\\u003e', '&': '\\u0026', '\u2028': '\\u2028', '\u2029': '\\u2029' })[character]);
}

export function isPublicPage(path, status = 200, robots = '') {
  let pathname;
  try { pathname = decodeURIComponent(new URL(path, siteIdentity.origin).pathname); } catch { return false; }
  return status < 400 && !/\bnoindex\b/i.test(robots) &&
    !/^\/(?:api|admin|administracion|dashboard|private|privado|auth|login|logout|404|500|_astro|_image)(?:\/|$)/i.test(pathname) &&
    !/\.(?:xml|txt|json|js|css|map|png|jpe?g|svg|webp|ico|woff2?)$/i.test(pathname);
}

function organizationNodes() {
  return [
    { '@type': 'Organization', '@id': semanticIds.organization, name: siteIdentity.name, url: `${siteIdentity.origin}/`, description: siteIdentity.description,
      logo: reference(semanticIds.logo), image: reference(semanticIds.logo), email: siteIdentity.email, telephone: siteIdentity.telephone,
      address: { '@type': 'PostalAddress', addressLocality: siteIdentity.city, addressCountry: siteIdentity.country },
      sameAs: [...siteIdentity.sameAs], areaServed: { ...country }, contactPoint: { '@type': 'ContactPoint', contactType: 'Atención al cliente', email: siteIdentity.email, telephone: siteIdentity.telephone, availableLanguage: ['es'], areaServed: { ...country } } },
    { '@type': 'ImageObject', '@id': semanticIds.logo, url: new URL(siteIdentity.logo, siteIdentity.origin).href, contentUrl: new URL(siteIdentity.logo, siteIdentity.origin).href, caption: siteIdentity.name },
    { '@type': 'WebSite', '@id': semanticIds.website, name: siteIdentity.name, url: `${siteIdentity.origin}/`, description: siteIdentity.description, inLanguage: siteIdentity.language, publisher: reference(semanticIds.organization) },
  ];
}

function serviceNode(path, service) {
  const url = canonicalUrl(path);
  return { '@type': 'Service', '@id': `${url}#service`, name: service.name, description: service.description,
    serviceType: service.serviceType || service.name, url, provider: reference(semanticIds.organization), areaServed: { ...country } };
}

/**
 * Every public page rendered through either layout is covered automatically.
 * Explicit page data supplies only real content: no remote calls or client scripts.
 * @param {{path: string, title: string, description: string, status?: number, robots?: string, seo?: PageSemantics}} input
 */
export function buildStructuredData({ path, title, description, status = 200, robots = '', seo = {} }) {
  if (!isPublicPage(path, status, robots)) return null;
  const url = canonicalUrl(path);
  const key = new URL(url).pathname;
  const config = { ...pageDefaults(key), ...seo };
  const type = config.type || 'WebPage';
  const graph = organizationNodes();
  /** @type {SchemaNode} */
  const page = { '@type': type === 'WebPage' ? 'WebPage' : ['WebPage', type], '@id': `${url}#webpage`, url, name: title, description, inLanguage: siteIdentity.language, isPartOf: reference(semanticIds.website) };
  if (!config.independent) page.about = reference(semanticIds.organization);
  graph.push(page);
  if (key === '/' || type === 'AboutPage' || type === 'ContactPage') page.mainEntity = reference(semanticIds.organization);

  const service = seo.service || serviceDefinitions[key];
  if (service && !config.independent) {
    const node = serviceNode(key, service);
    graph.push(node);
    page.mainEntity = reference(node['@id']);
  }
  if (config.services) {
    page.mentions = config.services.filter(path => serviceDefinitions[path]).map(path => {
      const node = serviceNode(path, serviceDefinitions[path]);
      graph.push(node);
      return reference(node['@id']);
    });
  }
  if (key !== '/') {
    const name = config.name || plainText(title).split(/\s[|–-]\s/)[0];
    const crumb = { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${siteIdentity.origin}/` },
      { '@type': 'ListItem', position: 2, name, item: url },
    ] };
    graph.push(crumb);
    page.breadcrumb = reference(crumb['@id']);
  }
  if (config.faqs?.length) {
    const questions = config.faqs.map((faq, index) => ({ '@type': 'Question', '@id': `${url}#question-${index + 1}`, name: plainText(faq.question), acceptedAnswer: { '@type': 'Answer', text: plainText(faq.answer) } }));
    if (type === 'FAQPage') page.mainEntity = questions;
    else {
      const faq = { '@type': 'FAQPage', '@id': `${url}#faq`, url, inLanguage: siteIdentity.language, isPartOf: reference(page['@id']), mainEntity: questions };
      graph.push(faq);
      page.hasPart = reference(faq['@id']);
    }
  }
  if (config.projects) {
    const list = { '@type': 'ItemList', '@id': `${url}#projects`, name: config.name || 'Proyectos', numberOfItems: config.projects.length,
      itemListElement: config.projects.map((project, index) => ({ '@type': 'ListItem', position: index + 1, item: {
        '@type': 'CreativeWork', '@id': `${url}#project-${index + 1}`, name: project.name,
        ...(project.description ? { description: plainText(project.description) } : {}),
        ...(project.url && project.url !== '#' ? { url: project.url } : {}),
      } })) };
    graph.push(list);
    page.mainEntity = reference(list['@id']);
  }
  // Future articles require explicit published content, dates and authorship.
  if (seo.article) {
    const article = seo.article;
    const node = { '@type': 'Article', '@id': `${url}#article`, headline: article.headline, datePublished: article.datePublished,
      ...(article.dateModified ? { dateModified: article.dateModified } : {}),
      author: { '@type': 'Person', ...article.author }, publisher: reference(semanticIds.organization), inLanguage: siteIdentity.language, mainEntityOfPage: reference(page['@id']),
      ...(article.image ? { image: new URL(article.image, siteIdentity.origin).href } : {}),
    };
    graph.push(node);
    page.mainEntity = reference(node['@id']);
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
