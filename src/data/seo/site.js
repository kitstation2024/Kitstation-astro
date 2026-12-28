// Public identity only. Sources: HeaderKit, FooterKit, ContactLauncher and privacy page.
// Lima/Perú and the software-first positioning are confirmed in the project brief.
export const siteIdentity = Object.freeze({
  name: 'Kitstation',
  origin: 'https://kitstation.pe',
  language: 'es-PE',
  description: 'Diseño e ingeniería de software, aplicaciones web y móviles, sistemas empresariales, inteligencia artificial y automatización para empresas en Perú.',
  email: 'contacto@kitstation.pe',
  telephone: '+51901637020',
  logo: '/logokit/logo-it.svg',
  city: 'Lima',
  country: 'PE',
  sameAs: [
    'https://www.instagram.com/kitstationpe/',
    'https://www.linkedin.com/company/kitstation',
    'https://www.facebook.com/profile.php?id=61564378176610',
  ],
});

/** Ignore the request host, query strings and fragments, including on SSR previews. */
export function canonicalUrl(path = '/') {
  const pathname = new URL(path, `${siteIdentity.origin}/`).pathname;
  return `${siteIdentity.origin}${pathname.replace(/\/+$/, '') || '/'}`;
}

export const semanticIds = Object.freeze({
  organization: `${siteIdentity.origin}/#organization`,
  website: `${siteIdentity.origin}/#website`,
  logo: `${siteIdentity.origin}/#logo`,
});
