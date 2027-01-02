// Published portfolio data; independent brands are not owned entities.
export const projectServices = [
  { 
    id: 'web', name: 'Comercio digital y desarrollo web', formattedName: 'Comercio digital y<br />desarrollo web', colorClass: 'bg-[#c4a3f8]', rgb: '196, 163, 248',
    circleImage: '/images/projects/web/circulo-web.jpg',
    projects: [
      { title: 'Exiven', description: 'Catálogo digital autogestionable en WordPress, optimizado para la exhibición ágil de productos.', media: '/videos/diseno-web/diseno-web-portafolio.mp4', poster: '/images/projects/web/1-Web-Exiven.jpg', type: 'video', tags: ['catálogo', 'web'], url: 'https://www.exiven.com/' },
      { title: 'Bodega Olcese', description: 'E-commerce con logística dual (entregas inmediatas o programadas) y cálculo de envío dinámico por zonas.', media: '/videos/diseno-web/diseno-web-ecomerce-2.mp4', poster: '/images/projects/web/2-Web-bodegaolcese.jpg', type: 'video', tags: ['e-commerce', 'logística'], url: 'https://bodegaolcese.pe/' },
      { title: 'Versounited', description: 'Portafolio 3D inmersivo desarrollado en Astro y Three.js, con físicas de movimiento en tiempo real.', media: '/videos/diseno-web/diseno-web-3d.mp4', poster: '/images/projects/web/3-web-versounited.jpg', type: 'video', tags: ['portfolio', '3D'], url: 'https://versounited.com/' },
      { title: 'Alfra', description: 'Landing page financiera orientada a la conversión, con embudo integrado para segmentación de leads.', media: '/videos/diseno-web/diseno-web-corporativas.mp4', poster: '/images/projects/web/4-web-alfra.jpg', type: 'video', tags: ['landing page', 'finanzas'], url: 'https://www.contadoresalfra.pe/' },
      { title: 'Corfrut', description: 'Catálogo corporativo bilingüe (ES/EN) estructurado para el posicionamiento de productos de exportación B2B.', media: '/videos/diseno-web/diseno-web-multilenguaje.mp4', poster: '/images/projects/web/5-web-corfrut.jpg', type: 'video', tags: ['web corporativa', 'B2B'], url: 'https://corfrutfresh.com/' },
      { title: 'EvilWorld', description: 'Tienda en línea optimizada para conversiones con pasarelas de pago y gestión de inventario.', media: '/videos/diseno-web/diseno-web-ecomerce.mp4', type: 'video', tags: ['e-commerce'], url: 'https://evilworld.pe/' },
    ]
  },
  { 
    id: 'ia', name: 'Automatizaciones con IA', formattedName: 'Automatizaciones<br />con IA', colorClass: 'bg-[#52a0ff]', rgb: '82, 160, 255',
    circleImage: '/images/projects/ia/circulo-ia.jpg',
    projects: [] // Se muestra la interfaz del Chat
  },
  { 
    id: 'software', name: 'Desarrollo de software', formattedName: 'Desarrollo de<br />software', colorClass: 'bg-[#187ab0]', rgb: '24, 122, 176',
    circleImage: '/images/projects/software/circulo-software.jpg',
    projects: [
      { title: 'Smarticket', description: 'Estructura de impacto orientada a máxima conversión, diseñada para transformar clics en ventas reales.', media: '/videos/diseno-web/diseno-web-landing.mp4', type: 'video', tags: ['landing page', 'ventas'], url: 'https://www.smarticket.pe/' },
      { title: 'Linkstation', description: 'Sistema de mensajería unificada, diseñado para centralizar y agilizar toda la comunicación en una sola plataforma.', media: '/images/projects/software/1-crm-linksation.jpg', type: 'image', tags: ['software', 'CRM'], url: 'https://linkstation.pe/' }
    ]
  },
  { 
    id: 'marca', name: 'Identidad de marca', formattedName: 'Identidad de<br />marca', colorClass: 'bg-[#ff9768]', rgb: '255, 151, 104',
    circleImage: '/images/projects/marca/circulo-marca.jpg',
    projects: [
      { title: 'Animación 2D', description: 'Pieza híbrida desarrollada con la suite Adobe (After Effects, Illustrator, Photoshop), que integra elementos 3D en secuencias clave para aportar profundidad y dinamismo visual.', media: '/images/projects/marca/2-2D.mp4', type: 'video', tags: ['animación', '2D'], startTime: 4.6 },
      { title: 'Corrección de color', description: 'Etalonaje profesional en DaVinci Resolve para campaña de moda (fashion film), enfocado en potenciar la estética y consolidar la identidad visual de la marca.', media: '/images/projects/marca/3-CORRECCION.mp4', type: 'video', tags: ['video', 'color'], startTime: 148.26 },
      { title: 'Efectos visuales (VFX)', description: 'Integración de efectos digitales para una campaña estacional de Halloween (Ignacio Baladán), orientada a maximizar el engagement y la retención en redes sociales.', media: '/images/projects/marca/4-EFECTOS-V.mp4', type: 'video', tags: ['VFX', 'campaña'] },
      { title: 'Animación 3D', description: 'Producción y secuenciación visual (Blender, Cinema 4D, Premiere Pro) ejecutada por Kitstation, transformando el guion original del cliente en una pieza inmersiva de alto impacto.', media: '/images/projects/marca/1-3D.mp4', type: 'video', tags: ['animación', '3D'], isWide: true }
    ]
  }
];
