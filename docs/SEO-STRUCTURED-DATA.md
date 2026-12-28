# Informe técnico: datos estructurados de Kitstation

## Resultado y alcance

Se implementó una capa central JSON-LD renderizada en servidor para las **35 páginas públicas** actuales. El repositorio es **Astro 5.18.2 con adaptador Vercel**, no Laravel; se respetaron sus convenciones reales.

No se modificaron estilos, tipografía, colores, animaciones, formularios, scripts de interacción, enlaces de navegación ni rutas. No hubo commit, push ni despliegue.

## Auditoría previa

- `Layout.astro` y `BaseLayout.astro` son los layouts compartidos. El primero no tenía JSON-LD; el segundo serializaba objetos individuales enviados por algunas vistas.
- `SeoServicePage.astro` repetía la organización sin `@id`, generaba un `Service` y un breadcrumb aislados. El breadcrumb apuntaba a `/#servicios`, un ancla heredada que ya no aparece en la portada actual. El grafo nuevo usa la jerarquía directa Inicio → página, sin cambiar los enlaces visibles antiguos.
- `linkstation.astro` declaraba `SoftwareApplication` con precio cero sin una oferta verificable. Se eliminó ese marcado comercial. Ahora solo describe la página de presentación, sin propietario ni proveedor atribuido al producto.
- Las FAQs estaban duplicadas como arrays locales. Se trasladaron literalmente a una fuente compartida; los textos visibles no se reescribieron.
- Los proyectos publicados se encontraban en un array local. Se comparten ahora entre el portfolio y el generador. No se reclasificaron todos como aplicaciones.
- El dominio de `astro.config.mjs` ya era correcto. Open Graph y canonical de ambos layouts ya utilizaban el dominio oficial al comenzar esta tarea; la implementación nueva centraliza esa garantía y elimina variantes por query o barra final.
- Había descripciones predeterminadas antiguas centradas en marketing digital. Se sustituyeron los valores SEO de respaldo por la identidad tecnológica y descripciones específicas de cada servicio. Se conservaron los títulos y descripciones explícitos de las páginas.
- Hay dos juegos de páginas y navegación, modernos y heredados: `/sobre-kit` y `/nosotros`, `/contacto` y `/contactanos`, `/faqs` y `/preguntas-frecuentes`, entre otras. No se borraron ni redirigieron.
- Los footers contienen dos perfiles de LinkedIn diferentes. Para `sameAs` se tomó el perfil de empresa del footer actual; la confirmación de cuál debe conservarse en todos los componentes queda pendiente.

## Arquitectura

- `src/data/seo/site.js`: identidad pública, idioma, contactos, logo, redes, dominio e identificadores globales. Nunca consulta variables de entorno privadas.
- `src/data/seo/pages.js`: definiciones de servicios y especialización por ruta. Las páginas desconocidas renderizadas por los layouts reciben un `WebPage` genérico, salvo rutas excluidas, errores o `noindex`.
- `src/data/seo/faqs.js`: contenido compartido por componentes visibles y FAQPage.
- `src/data/projects.js`: proyectos publicados, compartidos con el portfolio.
- `src/lib/seo/structured-data.js`: funciones puras para construir `@graph`, canonical, texto plano, exclusiones y serialización segura.
- `src/components/seo/StructuredData.astro`: único punto de emisión del `<script type="application/ld+json">` en servidor. Ambos layouts lo integran en `<head>`.
- Las páginas pueden declarar `seo={{ service, faqs, projects, article }}`. Las seis páginas de servicios generadas desde `servicePages.ts` entregan su configuración existente al mismo constructor.

La implementación no añade dependencias, solicitudes HTTP ni JavaScript del cliente. Las importaciones y el grafo principal se resuelven exclusivamente al renderizar en servidor.

## Identificadores y relaciones

- `https://kitstation.pe/#organization`
- `https://kitstation.pe/#website`
- `https://kitstation.pe/#logo`
- `{canonical}#webpage`, `{canonical}#service`, `{canonical}#breadcrumb`
- `{canonical}#faq`, `{canonical}#question-N`, `{canonical}#projects`, `{canonical}#project-N` cuando corresponda.

`WebSite.publisher` referencia a Organization; `WebPage.isPartOf`, a WebSite; `Service.provider`, a Organization. La página del servicio apunta a su Service como `mainEntity`. Las FAQs dentro de una landing son una parte de esa WebPage, con sus preguntas y respuestas publicadas.

Las URLs semánticas, canonical y Open Graph comparten el dominio oficial. Se normalizan sin query, fragmento ni barra final, salvo la raíz. No se cambian las rutas ni los enlaces visibles.

## Tipos incluidos

Organization, ImageObject, WebSite, WebPage, Service, BreadcrumbList, FAQPage, Question, Answer, CollectionPage, ItemList, ListItem, CreativeWork, AboutPage y ContactPage. Se usan PostalAddress, Country y ContactPoint para datos públicos mínimos.

No se declara LocalBusiness. Lima/Perú están confirmados en el encargo, pero no hay dirección de calle ni código postal verificados. No se declaran RUC, empleados, premios, certificaciones, reseñas, valoraciones, facturación ni fechas de fundación.

El soporte de Article queda preparado mediante datos explícitos de contenido, fecha y autor. Ninguna ruta actual emite Article o BlogPosting.

Linkstation y Tapstation no figuran como marcas propiedad de Kitstation. Smarticket se describe únicamente como trabajo publicado; no se atribuye la propiedad de la empresa o producto.

## Mapeo completo por página

Todas las siguientes páginas incluyen Organization, ImageObject y WebSite. La tabla muestra sus entidades adicionales; Question/Answer y los elementos de listas se anidan donde corresponde.

| Ruta existente | Entidades específicas |
| --- | --- |
| `/` | `WebPage`, `Service`, `FAQPage` |
| `/animacion-digital` | `WebPage`, `Service`, `BreadcrumbList` |
| `/automatizacion-con-ia` | `WebPage`, `Service`, `BreadcrumbList` |
| `/automatizaciones-con-ia` | `WebPage`, `Service`, `BreadcrumbList` |
| `/campanas-digitales` | `WebPage`, `Service`, `BreadcrumbList` |
| `/consultoria-y-soporte` | `WebPage`, `Service`, `BreadcrumbList` |
| `/contactanos` | `WebPage`, `ContactPage`, `BreadcrumbList` |
| `/contacto` | `WebPage`, `ContactPage`, `BreadcrumbList` |
| `/creacion-de-contenido` | `WebPage`, `Service`, `BreadcrumbList` |
| `/desarrollo-de-software` | `WebPage`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/diseno-de-pagina-web` | `WebPage`, `Service`, `BreadcrumbList` |
| `/diseno-desarrollo-web` | `WebPage`, `Service`, `BreadcrumbList` |
| `/diseno-web` | `WebPage`, `Service`, `BreadcrumbList` |
| `/empezar` | `WebPage`, `ContactPage`, `BreadcrumbList` |
| `/estrategias-y-campanas-digitales` | `WebPage`, `Service`, `BreadcrumbList` |
| `/faqs` | `WebPage`, `FAQPage`, `BreadcrumbList` |
| `/identidad-de-marca-y-contenido-audiovisual` | `WebPage`, `Service`, `BreadcrumbList` |
| `/landing-paginas-webs` | `WebPage`, `Service`, `BreadcrumbList` |
| `/libro-de-reclamaciones` | `WebPage`, `BreadcrumbList` |
| `/linkstation` | `WebPage`, `BreadcrumbList` |
| `/nosotros` | `WebPage`, `AboutPage`, `BreadcrumbList` |
| `/politicas-de-privacidad` | `WebPage`, `BreadcrumbList` |
| `/politicas-y-privacidad` | `WebPage`, `BreadcrumbList` |
| `/posicionamiento-seo` | `WebPage`, `Service`, `BreadcrumbList` |
| `/preguntas-frecuentes` | `WebPage`, `FAQPage`, `BreadcrumbList` |
| `/proyectos` | `WebPage`, `CollectionPage`, `BreadcrumbList`, `ItemList` |
| `/sobre-kit` | `WebPage`, `AboutPage`, `BreadcrumbList` |
| `/terminos-y-condiciones` | `WebPage`, `BreadcrumbList` |
| `/websites` | `WebPage`, `CollectionPage`, `BreadcrumbList`, `ItemList` |
| `/servicios/diseno-web/` | `WebPage`, `Service`, `BreadcrumbList` |
| `/servicios/google-ads/` | `WebPage`, `Service`, `BreadcrumbList` |
| `/servicios/meta-ads/` | `WebPage`, `Service`, `BreadcrumbList` |
| `/servicios/automatizacion-whatsapp/` | `WebPage`, `Service`, `BreadcrumbList` |
| `/servicios/crm-personalizado/` | `WebPage`, `Service`, `BreadcrumbList` |
| `/servicios/desarrollo-web/` | `WebPage`, `Service`, `BreadcrumbList` |

Las rutas API, administrativas/privadas, páginas con estado >=400, `/404`, `/500`, recursos y páginas `noindex` no emiten el grafo comercial.

## Seguridad

`JSON.stringify` genera el JSON; después se escapan `<`, `>`, `&`, U+2028 y U+2029 para impedir cierres de script inyectados, sin alterar los datos al hacer `JSON.parse`. No hay concatenación manual de datos para construir JSON ni acceso a tokens, claves, correos internos o configuración del servidor.

## Ejemplo real

El grafo completo de `/desarrollo-de-software` está en [seo-example-software.json](./seo-example-software.json). Incluye la identidad global, WebPage, Service, BreadcrumbList y sus seis FAQs visibles.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": "https://kitstation.pe/desarrollo-de-software#service",
      "name": "Desarrollo de software a medida",
      "url": "https://kitstation.pe/desarrollo-de-software",
      "provider": { "@id": "https://kitstation.pe/#organization" },
      "areaServed": { "@type": "Country", "name": "Perú" }
    }
  ]
}
```

Este extracto ilustra la relación; el archivo enlazado contiene el grafo completo.

## Pruebas automatizadas

No había un comando de pruebas previo en package.json. Se añadieron pruebas nativas de Node, sin librerías nuevas:

- `npm run test:seo`: 10 pruebas unitarias de identidad, servicios, extensibilidad, FAQs, proyectos, tipos, exclusiones, serialización segura, datos públicos y soporte futuro de artículos.
- `npm test`: compila y ejecuta ambos archivos de pruebas. **49 comprobaciones aprobadas, 0 fallos**: 10 unitarias, 35 subpruebas por rutas públicas y 4 grupos de integración.
- La integración usa el handler de Vercel y los archivos prerenderizados reales de `.vercel/output`, servidos temporalmente en loopback. Comprueba un solo JSON-LD por ruta, JSON válido, IDs, canonical, Open Graph, correspondencia con title/description, FAQs/proyectos visibles, ausencia de hosts locales y configuración privada, errores/API sin marcado y consistencia con parámetros/barras finales.
- La compilación conserva una advertencia de Vite por un bundle 3D ya existente mayor de 500 kB. No se cambió esa funcionalidad.

## Comprobación de ausencia de cambios visuales

Se compararon las 35 respuestas originales con las nuevas, normalizando únicamente espacios no significativos y las anotaciones de archivo/número de línea que Astro añade en desarrollo. Se excluyó el contenido de script/style del cálculo del cuerpo visible.

**35/35 cuerpos visibles idénticos; ninguna página cambió.** Resultado: [seo-visible-regression.json](./seo-visible-regression.json). Además, no se modificó ningún CSS ni script funcional del cliente. Esta verificación no sustituye una medición de Core Web Vitals, que no se realizó.

## Robots y sitemaps

Se revisó `public/robots.txt`: permite rastreo y apunta a `https://kitstation.pe/sitemap-index.xml`. El sitemap generado por Astro contiene las 35 páginas públicas actuales y excluye 404.

Existe también `/sitemap.xml`, mantenido manualmente, con 23 entradas y rutas antiguas. No es el sitemap anunciado en robots y no incluye varias páginas modernas. Se alineó la serialización del sitemap automático con el canonical central, sin cambiar rutas ni navegación. El dominio de Astro también procede ahora de la misma configuración pública. Se añadió una prueba que verifica sus 35 URLs. No se modificó robots.txt ni el sitemap manual.

## Validaciones externas realizadas

Se enviaron **fragmentos de código públicos generados localmente**, sin desplegar cambios ni validar una nueva versión del dominio público:

- [Schema.org Validator](https://validator.schema.org/): grafo completo de desarrollo de software, **0 errores y 0 advertencias**.
- [Google Rich Results Test](https://search.google.com/test/rich-results/result?id=CiH5WBjaGbphQwQ_WWEgzQ): **3 elementos válidos**. Organization muestra **dos avisos no críticos** por `streetAddress` y `postalCode` opcionales, que se dejan sin inventar. La interfaz agrupa también un resultado como «Empresas locales», aunque el JSON generado mantiene `@type: Organization` y no declara LocalBusiness.

La validez del vocabulario Schema.org es distinta de la elegibilidad para una función de Google. Ni este resultado, ni FAQPage, ni los datos estructurados garantizan aparición de resultados enriquecidos, rankings o recomendaciones de IA. No se ha comprobado la rastreabilidad de una versión desplegada que contenga estos cambios.

## Datos pendientes y mejoras futuras

1. Confirmar el perfil oficial de LinkedIn y unificarlo en los componentes visibles cuando se autorice.
2. Añadir calle/código postal solo si se verifica una dirección pública de la empresa.
3. Resolver el contenido y las rutas heredadas mediante una decisión editorial independiente; no alterar URLs por esta implementación.
4. Consolidar o retirar el sitemap manual heredado cuando se decida la estrategia de esas páginas; el sitemap anunciado en robots ya está alineado con las URLs canónicas.
5. Revisar los metadatos de imagen de las páginas modernas: el layout utiliza una miniatura con nombre de Linkstation. Se conserva por no ser parte del cambio solicitado; convendría una imagen corporativa verificada.
6. Al publicar artículos, proporcionar sus datos explícitos en `seo.article`, sin crear entidades ficticias.
7. Tras un despliegue autorizado, volver a ejecutar los validadores por URL pública y comprobar Search Console. Las pruebas actuales se hicieron por código.
8. Las pruebas no enviaron formularios reales ni realizaron llamadas a servicios de correo o chat.

## Archivos creados

- `docs/seo-example-software.json`
- `docs/seo-visible-regression.json`
- `src/components/seo/StructuredData.astro`
- `src/data/projects.js`
- `src/data/seo/faqs.js`
- `src/data/seo/pages.js`
- `src/data/seo/site.js`
- `src/lib/seo/structured-data.js`
- `tests/seo/rendered.test.mjs`
- `tests/seo/structured-data.test.mjs`
- `docs/SEO-STRUCTURED-DATA.md` (este informe).

## Archivos modificados

- `astro.config.mjs` (dominio central y serialización canónica del sitemap automático).
- `package.json`
- `src/components/FAQ.astro`
- `src/components/SeoServicePage.astro`
- `src/layouts/BaseLayout.astro`
- `src/layouts/Layout.astro`
- `src/pages/desarrollo-de-software.astro`
- `src/pages/faqs.astro`
- `src/pages/linkstation.astro`
- `src/pages/preguntas-frecuentes.astro`
- `src/pages/proyectos.astro`
- `src/pages/websites.astro`
