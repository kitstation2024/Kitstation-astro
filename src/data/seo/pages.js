import { mainFaqs, softwareFaqs, faqsPageData, legacyFaqSections } from './faqs.js';
import { projectServices } from '../projects.js';

// Descriptions describe the actual published service, not a site-wide fallback.
export const serviceDefinitions = {
  '/desarrollo-de-software': {
    name: 'Desarrollo de software a medida',
    description: 'Desarrollamos software a medida, aplicaciones móviles, sistemas empresariales y soluciones de inteligencia artificial y automatización para empresas en Perú.',
    serviceType: ['Desarrollo de software a medida', 'Sistemas empresariales', 'Aplicaciones web y móviles', 'Integración de sistemas', 'Modernización de software', 'Diseño UX/UI', 'Mantenimiento y evolución tecnológica'],
  },
  '/automatizaciones-con-ia': {
    name: 'Automatizaciones con inteligencia artificial',
    description: 'Automatización de respuestas, ventas y atención con inteligencia artificial para reducir tareas repetitivas en empresas.',
    serviceType: ['Inteligencia artificial aplicada', 'Automatización de procesos empresariales'],
  },
  '/diseno-desarrollo-web': {
    name: 'Comercio digital y desarrollo web',
    description: 'Diseño y desarrollo web de alto rendimiento para empresas, con páginas profesionales y soluciones de comercio electrónico adaptadas al negocio.',
    serviceType: ['Desarrollo web', 'Comercio electrónico', 'Diseño UX/UI'],
  },
  '/diseno-web': {
    name: 'Diseño web',
    description: 'Páginas web profesionales con diseño a medida, herramientas de inteligencia artificial y soluciones de comercio electrónico.',
    serviceType: ['Diseño web', 'Desarrollo web', 'Comercio electrónico'],
  },
  '/estrategias-y-campanas-digitales': {
    name: 'Estrategias y campañas digitales',
    description: 'Análisis, estrategia y gestión de campañas digitales en Meta y Google Ads para captar oportunidades comerciales.',
    serviceType: ['Estrategia digital', 'Google Ads', 'Meta Ads'],
  },
  '/identidad-de-marca-y-contenido-audiovisual': {
    name: 'Identidad de marca y contenido audiovisual',
    description: 'Identidad visual y piezas audiovisuales diseñadas para comunicar la propuesta de una marca y captar la atención.',
    serviceType: ['Identidad visual', 'Contenido audiovisual'],
  },
  '/automatizacion-con-ia': { name: 'Automatización con IA', description: 'Automatización con IA para respuestas, ventas y atención.', serviceType: ['Automatización empresarial', 'Inteligencia artificial aplicada'] },
  '/diseno-de-pagina-web': { name: 'Diseño de página web', description: 'Diseño de página web para negocios que quieren una experiencia digital memorable.', serviceType: ['Diseño web', 'Desarrollo web'] },
  '/campanas-digitales': { name: 'Campañas digitales', description: 'Campañas digitales en Meta y Google Ads para convertir mejor.', serviceType: ['Google Ads', 'Meta Ads'] },
  '/consultoria-y-soporte': { name: 'Consultoría y soporte técnico', description: 'Consultoría y soporte técnico para resolver e implementar soluciones tecnológicas.', serviceType: ['Consultoría tecnológica', 'Soporte técnico'] },
  '/creacion-de-contenido': { name: 'Creación de contenido', description: 'Creación de contenido para transformar mensajes de marca en experiencias visuales.', serviceType: 'Creación de contenido' },
  '/animacion-digital': { name: 'Animación digital', description: 'Animación digital para marcas, anuncios y piezas visuales.', serviceType: 'Animación digital' },
  '/posicionamiento-seo': { name: 'Posicionamiento SEO', description: 'Posicionamiento SEO para mejorar la presencia de negocios en los motores de búsqueda.', serviceType: 'Posicionamiento SEO' },
  '/landing-paginas-webs': { name: 'Desarrollo de páginas web', description: 'Páginas web para negocios que necesitan una plataforma digital única, veloz y lista para convertir.', serviceType: ['Desarrollo web', 'Comercio electrónico'] },
};

export const pageDefinitions = {
  '/': { name: 'Inicio', faqs: mainFaqs, services: ['/desarrollo-de-software', '/automatizaciones-con-ia', '/diseno-desarrollo-web', '/estrategias-y-campanas-digitales', '/identidad-de-marca-y-contenido-audiovisual'] },
  '/desarrollo-de-software': { name: 'Desarrollo de software', faqs: softwareFaqs },
  '/proyectos': { name: 'Proyectos', type: 'CollectionPage', description: 'Proyectos de comercio digital, desarrollo web, software e identidad de marca publicados por Kitstation.', projects: projectServices.flatMap(service => service.projects.map(project => ({ name: project.title, description: project.description, url: project.url }))) },
  '/sobre-kit': { name: 'Sobre Kit', type: 'AboutPage', description: 'Conoce el enfoque de Kitstation: tecnología que funciona y diseño con un objetivo comercial.' },
  '/nosotros': { name: 'Nosotros', type: 'AboutPage' },
  '/contacto': { name: 'Contacto', type: 'ContactPage', description: 'Contacta con Kitstation para conversar sobre el desarrollo de software y las soluciones digitales que necesita tu empresa.' },
  '/contactanos': { name: 'Contáctanos', type: 'ContactPage' },
  '/empezar': { name: 'Empezar proyecto', type: 'ContactPage' },
  '/faqs': { name: 'Preguntas frecuentes', type: 'FAQPage', description: 'Preguntas y respuestas sobre los servicios, proyectos y procesos de trabajo de Kitstation.', faqs: faqsPageData },
  '/preguntas-frecuentes': { name: 'Preguntas frecuentes', type: 'FAQPage', faqs: legacyFaqSections.map(section => ({ question: section.title, answer: section.content })) },
  '/websites': { name: 'Páginas web', type: 'CollectionPage' },
  // Linkstation is independent: only describe this presentation page, no ownership or pricing.
  '/linkstation': { name: 'LinkStation', independent: true },
  '/politicas-y-privacidad': { name: 'Política de privacidad' },
  '/politicas-de-privacidad': { name: 'Política de privacidad' },
  '/terminos-y-condiciones': { name: 'Términos y condiciones' },
  '/libro-de-reclamaciones': { name: 'Libro de reclamaciones' },
};

export function pageDefaults(path) {
  const key = new URL(path, 'https://kitstation.pe').pathname.replace(/\/+$/, '') || '/';
  return { ...serviceDefinitions[key], ...pageDefinitions[key] };
}
