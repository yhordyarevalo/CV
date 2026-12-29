export type Lang = 'es' | 'en';

/** Foto de perfil con el filtro duotono tinta/papel del CV (la usan el CV y el plano 3D). */
export const PHOTO_URL = '/foto/yhordy.webp';

export interface Item {
  title: string;
  meta?: string;
  tag?: string;
  bullets?: string[];
  href?: string;
}

/** Un certificado (o un título en curso). */
export interface Cert {
  title: string;
  issuer: string;
  date: string;
  /** Enlace de verificación pública (Credly, etc.). */
  href?: string;
  /** Detalle corto: duración, nivel… */
  note?: string;
  /** Sigla para el sello de los títulos destacados. */
  badge?: string;
}

/** Grupo de certificados de un mismo ámbito. */
export interface CertGroup {
  id: 'back' | 'front' | 'tools' | 'ai';
  title: string;
  /** Tecnologías del grupo, como etiquetas. */
  stack: string;
  certs: Cert[];
}

/** Tecnologías de un proyecto, agrupadas por capa. */
export interface StackGroup {
  area: string;
  items: string[];
}

export interface ProjectLink {
  label: string;
  href: string;
}

/** Un proyecto del portfolio: primero las tecnologías, después lo desarrollado. */
export type ProjectType = 'fullstack' | 'front' | 'back' | 'devops' | 'ai';

/** Cabecera de cada grupo de proyectos, para orientar a quien visita. */
export interface ProjectTypeInfo {
  id: ProjectType;
  title: string;
  desc: string;
}

export interface Project {
  type: ProjectType;
  /** Tecnologías principales, visibles con el acordeón cerrado. */
  highlights: string[];
  title: string;
  year: string;
  summary: string;
  stack: StackGroup[];
  features: string[];
  links: ProjectLink[];
}

export interface Room {
  id: string;
  nav: string;
  kicker: string;
  title: string;
  paragraphs?: string[];
  chips?: string[];
  items?: Item[];
  /** Títulos destacados en curso (solo en Certificaciones). */
  featured?: Cert[];
  featuredLabel?: string;
  groupsLabel?: string;
  groups?: CertGroup[];
  verify?: string;
  /** Portfolio. */
  projects?: Project[];
  projectTypes?: ProjectTypeInfo[];
  stackLabel?: string;
  featuresLabel?: string;
}

export interface Ui {
  world: string;
  classic: string;
  hint: string;
  print: string;
  open: string;
  webglFail: string;
  designSide: string;
  codeSide: string;
  roomsNav: string;
  langLabel: string;
  brand: string;
  /** Texto alternativo de la foto de perfil. */
  photoAlt: string;
}

export interface Content {
  ui: Ui;
  rooms: Room[];
}

const es: Content = {
  ui: {
    world: 'Plano 3D',
    classic: 'CV',
    hint: 'Desplázate, desliza o usa ↑ ↓ para recorrer el plano',
    print: 'Descargar PDF',
    open: 'Abrir',
    webglFail: 'Tu navegador no puede mostrar el plano 3D. Puedes ver mi CV clásico.',
    designSide: 'diseño',
    codeSide: 'código',
    roomsNav: 'Secciones del currículum',
    langLabel: 'Idioma',
    brand: 'Yhordy Alejandro Arevalo',
    photoAlt: 'Foto de Yhordy Alejandro Arevalo',
  },
  rooms: [
    {
      id: 'entrada',
      nav: 'Entrada',
      kicker: 'Desarrollador Full Stack · DevOps en Azure · Diseño multimedia',
      title: 'Yhordy Alejandro Arevalo',
      paragraphs: ['DevOps y Cloud en Azure\u00a0· Desarrollo Full Stack'],
    },
    {
      id: 'sobre-mi',
      nav: 'Sobre mí',
      kicker: 'Desarrollador Full Stack · DevOps · Diseño multimedia',
      title: 'Sobre mí',
      paragraphs: [
        'Soy desarrollador full stack en formación (DAM y DAW) y trabajo en DevOps e infraestructura cloud en Azure: pipelines de CI/CD, infraestructura como código y contenedores.',
        'Vengo del diseño multimedia y el e-learning, con experiencia en motion graphics y animación de personajes 2D y 3D. Esa base visual me ayuda a construir interfaces cuidadas y fáciles de usar.',
      ],
      chips: [
        'Front-End: JavaScript, Angular, HTML, CSS',
        'Back-End: Python, C#',
        'DevOps y Cloud: Azure, Azure DevOps, Bicep, Docker, GitHub',
        'IA: MCP, herramientas de IA',
        'Diseño: Suite Adobe, motion graphics 2D y 3D',
        'E-learning: Articulate Storyline y Rise',
      ],
    },
    {
      id: 'experiencia',
      nav: 'Experiencia',
      kicker: 'Trayectoria profesional',
      title: 'Experiencia',
      items: [
        {
          title: 'Infrastructure Assistant · AI Projects',
          meta: 'GMSTEK · DevOps e Infraestructura Cloud en Azure · 2025 - Actualidad',
          tag: 'Actual',
          bullets: [
            'Configuro y valido pipelines de CI/CD en Azure DevOps.',
            'Preparo cambios de infraestructura como código con Bicep y automatizo la construcción de imágenes con Docker.',
            'Doy seguimiento a los despliegues en desarrollo y QA y diagnostico problemas de acceso.',
            'Documento los avances en GitHub y trabajo con repositorios y herramientas de IA como MCP.',
          ],
        },
        {
          title: 'Especialista en E-learning',
          meta: 'byLittle LLC · USA · 2024 - 2025',
          bullets: [
            'Diseño, desarrollo e implementación de soluciones digitales de aprendizaje: módulos de capacitación, producción multimedia, animaciones y presentaciones.',
            'Gestión de contenido en plataformas LMS, integración de herramientas interactivas y evaluación del impacto del aprendizaje.',
          ],
        },
        {
          title: 'Diseñador de contenidos E-learning',
          meta: 'Universidad Javeriana Cali · Colombia · 2024',
          bullets: [
            'Desarrollo de módulos de capacitación, aplicativos web, producciones multimedia, animaciones, presentaciones y recursos gráficos.',
          ],
        },
        {
          title: 'Diseñador de contenido E-learning y web',
          meta: 'Eficacia S.A. · Colombia · 2020 - 2023',
          bullets: [
            'Creación de páginas web en HTML.',
            'Creación de cursos e-learning interactivos y visualmente atractivos con Articulate Storyline.',
            'Integración de componentes multimedia: vídeos, infografías y animaciones.',
            'Colaboración con expertos en contenido para transformar temas complejos en materiales didácticos atractivos.',
            'Aseguramiento de accesibilidad y cumplimiento de normativas.',
          ],
        },
        {
          title: 'Diseñador de contenidos E-learning / Multimedia',
          meta: 'EH! Ideas · Argentina · 2018 - 2020',
          bullets: [
            'Desarrollo de contenido e-learning interactivo con Articulate Storyline y la suite de Adobe.',
          ],
        },
      ],
    },
    {
      id: 'certificaciones',
      nav: 'Estudios',
      kicker: 'Aprendizaje continuo',
      title: 'Estudios',
      groupsLabel: 'Certificaciones obtenidas',
      featuredLabel: 'Títulos oficiales · en curso',
      featured: [
        {
          title: 'Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)',
          badge: 'DAM',
          issuer: 'Formación Profesional de Grado Superior',
          date: 'Finalizo en 2027',
          note: 'En curso',
        },
        {
          title: 'Técnico Superior en Desarrollo de Aplicaciones Web (DAW)',
          badge: 'DAW',
          issuer: 'Formación Profesional de Grado Superior',
          date: 'Finalizo en 2027',
          note: 'En curso',
        },
      ],
      verify: 'Ver certificado',
      groups: [
        {
          id: 'back',
          title: 'Programación y Back-end',
          stack: 'Python',
          certs: [
            { title: 'Web Development with Python', issuer: 'IBM SkillsBuild', date: 'Dic 2026', href: '/certificados/web-development-with-python-ibm.pdf' },
            { title: 'Intermediate Python for Developers', issuer: 'DataCamp', date: 'Dic 2026', href: '/certificados/intermediate-python-for-developers-datacamp.pdf' },
            { title: 'Python Essentials 2', issuer: 'Cisco Networking Academy · Python Institute', date: 'Nov 2026', href: '/certificados/python-essentials-2-cisco.pdf' },
            { title: 'Python Essentials 1', issuer: 'Cisco Networking Academy · Python Institute', date: 'Nov 2026', href: '/certificados/python-essentials-1-cisco.pdf' },
            { title: 'Introduction to Python for Developers', issuer: 'DataCamp', date: 'Dic 2026', href: '/certificados/introduction-to-python-for-developers-datacamp.pdf' },
          ],
        },
        {
          id: 'front',
          title: 'Desarrollo web y Front-end',
          stack: 'HTML · CSS · JavaScript',
          certs: [
            {
              title: 'Web Development Fundamentals',
              issuer: 'IBM SkillsBuild',
              date: 'Nov 2026',
              href: '/certificados/web-development-fundamentals-ibm.pdf',
            },
          ],
        },
        {
          id: 'tools',
          title: 'DevOps y Cloud',
          stack: 'Azure · Git',
          certs: [
            { title: 'Microsoft Applied Skills: Get started with cloud security and monitoring tasks', issuer: 'Microsoft', date: 'Dic 2026', href: '/certificados/cloud-security-monitoring-microsoft.pdf' },
            { title: 'Microsoft Applied Skills: Get started with Azure management tasks', issuer: 'Microsoft', date: 'Dic 2026', href: '/certificados/azure-management-tasks-microsoft.pdf' },
            { title: 'Azure Compute Solutions', issuer: 'DataCamp', date: 'Dic 2026', href: '/certificados/azure-compute-solutions-datacamp.pdf' },
            { title: 'Azure App Services', issuer: 'DataCamp', date: 'Dic 2026', href: '/certificados/azure-app-services-datacamp.pdf' },
            { title: 'Introduction to Azure', issuer: 'DataCamp', date: 'Dic 2026', href: '/certificados/introduction-to-azure-datacamp.pdf' },
            { title: 'Introduction to Git', issuer: 'DataCamp', date: 'Dic 2026', href: '/certificados/introduction-to-git-datacamp.pdf' },
          ],
        },
        {
          id: 'ai',
          title: 'Inteligencia artificial',
          stack: 'Fundamentos de IA',
          certs: [
            { title: 'Understanding Artificial Intelligence', issuer: 'DataCamp', date: 'Dic 2026', href: '/certificados/understanding-artificial-intelligence-datacamp.pdf' },
            {
              title: 'AI Fundamentals: Foundations for Understanding AI',
              issuer: 'IBM SkillsBuild',
              date: 'Nov 2026',
              href: '/certificados/ai-fundamentals-ibm.pdf',
            },
          ],
        },
      ],
    },
    {
      id: 'proyectos',
      nav: 'Proyectos',
      kicker: 'Portfolio',
      title: 'Proyectos',
      items: [],
      stackLabel: 'Tecnologías',
      featuresLabel: 'Qué desarrollé',
      projectTypes: [
        { id: 'fullstack', title: 'Full stack', desc: 'Front-end y back-end en el mismo proyecto.' },
        { id: 'front', title: 'Front-end', desc: 'Interfaces, interacción y gráficos que corren en el navegador.' },
        { id: 'back', title: 'Back-end', desc: 'APIs, bases de datos y lógica de servidor.' },
        { id: 'devops', title: 'DevOps y Cloud', desc: 'Infraestructura, CI/CD y despliegues.' },
        { id: 'ai', title: 'Inteligencia artificial', desc: 'Proyectos con modelos y agentes de IA.' },
      ],
      projects: [
        {
          type: 'front',
          highlights: ['Angular', 'Three.js', 'TypeScript', 'WebGL'],
          title: 'CV interactivo 3D',
          year: '2026',
          summary:
            'Mi currículum web, en yhordyarevalo.com: bilingüe, con una portada 3D interactiva y una versión editorial lista para imprimir.',
          stack: [
            { area: 'Front-end', items: ['Angular 22', 'TypeScript', 'Signals', 'HTML5', 'CSS3'] },
            { area: 'Gráficos 3D', items: ['Three.js', 'WebGL', 'Shaders GLSL', 'Canvas 2D'] },
            { area: 'Build', items: ['Angular CLI', 'Vite', 'esbuild', 'npm'] },
            { area: 'DevOps', items: ['Git', 'GitHub', 'Hostinger'] },
            { area: 'IA', items: ['Claude Code', 'MCP (Hostinger, GitHub)'] },
          ],
          features: [
            'Plano 3D interactivo: los bloques se elevan al pasar el ratón, la cámara se acerca y se abre la hoja de cada sección.',
            'Texturas dibujadas por código en Canvas 2D y shaders GLSL propios, sin imágenes salvo el retrato.',
            'Arquitectura con componentes standalone, rutas con carga diferida y estado con signals.',
            'Bilingüe ES/EN con un servicio propio, sin librerías, que recuerda el idioma elegido.',
            'CV editorial con hoja de estilos de impresión para descargarlo en PDF.',
            'Accesible: navegación con teclado, respeto a "reducir movimiento" y alternativa si el navegador no soporta WebGL.',
            'Publicado en Hostinger y gestionado con IA mediante servidores MCP.',
          ],
          links: [
            { label: 'Ver sitio', href: 'https://yhordyarevalo.com' },
            { label: 'Ver código', href: 'https://github.com/yhordyarevalo/CV' },
          ],
        },
      ],
    },
    {
      id: 'contacto',
      nav: 'Contacto',
      kicker: 'Hablemos',
      title: 'Contacto',
      paragraphs: ['¿Tienes un proyecto de e-learning, de diseño o de desarrollo web? Escríbeme.'],
      items: [
        
        {
          title: 'Email',
          meta: 'info@yhordyarevalo.com',
          href: 'mailto:info@yhordyarevalo.com',
        },
        {
          title: 'Email',
          meta: 'proyectosyhordy@gmail.com',
          href: 'mailto:proyectosyhordy@gmail.com',
        },
        {
          title: 'Teléfono',
          meta: '+34 614 189 442',
          href: 'tel:+34614189442',
        },
        {
          title: 'LinkedIn',
          meta: 'in/yhordy-arevalo',
          href: 'https://www.linkedin.com/in/yhordy-arevalo',
        },
      ],
    },
  ],
};

const en: Content = {
  ui: {
    world: '3D blueprint',
    classic: 'CV',
    hint: 'Scroll, swipe or use ↑ ↓ to walk the blueprint',
    print: 'Download PDF',
    open: 'Open',
    webglFail: "Your browser can't display the 3D blueprint. You can view my classic CV instead.",
    designSide: 'design',
    codeSide: 'code',
    roomsNav: 'Résumé sections',
    langLabel: 'Language',
    brand: 'Yhordy Arevalo',
    photoAlt: 'Photo of Yhordy Arevalo',
  },
  rooms: [
    {
      id: 'entrada',
      nav: 'Entrance',
      kicker: 'Full Stack Developer · DevOps on Azure · Multimedia design',
      title: 'Yhordy Arevalo',
      paragraphs: ['DevOps and Cloud on Azure\u00a0· Full Stack Development'],
    },
    {
      id: 'sobre-mi',
      nav: 'About me',
      kicker: 'Full Stack Developer · DevOps · Multimedia design',
      title: 'About me',
      paragraphs: [
        "I'm a full stack developer in training (DAM and DAW) and I work in DevOps and cloud infrastructure on Azure: CI/CD pipelines, infrastructure as code and containers.",
        'I come from multimedia design and e-learning, with experience in motion graphics and 2D and 3D character animation. That visual background helps me build polished, easy-to-use interfaces.',
      ],
      chips: [
        'Front-End: JavaScript, Angular, HTML, CSS',
        'Back-End: Python, C#',
        'DevOps and Cloud: Azure, Azure DevOps, Bicep, Docker, GitHub',
        'AI: MCP, AI tools',
        'Design: Adobe Suite, 2D and 3D motion graphics',
        'E-learning: Articulate Storyline and Rise',
      ],
    },
    {
      id: 'experiencia',
      nav: 'Experience',
      kicker: 'Career path',
      title: 'Experience',
      items: [
        {
          title: 'Infrastructure Assistant · AI Projects',
          meta: 'GMSTEK · DevOps and Cloud Infrastructure on Azure · 2025 - Present',
          tag: 'Current',
          bullets: [
            'I configure and validate CI/CD pipelines in Azure DevOps.',
            'I prepare infrastructure-as-code changes with Bicep and automate image builds with Docker.',
            'I monitor deployments to development and QA and troubleshoot access issues.',
            'I document progress on GitHub and work with repositories and AI tooling such as MCP.',
          ],
        },
        {
          title: 'E-learning Specialist',
          meta: 'byLittle LLC · USA · 2024 - 2025',
          bullets: [
            'Designed, developed and delivered digital learning solutions: training modules, multimedia production, animations and presentations.',
            'Managed content on LMS platforms, integrated interactive tools and measured learning impact.',
          ],
        },
        {
          title: 'E-learning Content Designer',
          meta: 'Universidad Javeriana Cali · Colombia · 2024',
          bullets: [
            'Developed training modules, web development, multimedia productions, animations, presentations and graphic resources.',
          ],
        },
        {
          title: 'E-learning Content Designer',
          meta: 'Eficacia S.A. · Colombia · 2020 - 2023',
          bullets: [
            'Built interactive, visually engaging e-learning courses with Articulate Storyline.',
            'Integrated multimedia components: videos, infographics and animations and HTML development',
            'Worked with subject-matter experts to turn complex topics into engaging learning materials.',
            'Ensured accessibility and regulatory compliance.',
          ],
        },
        {
          title: 'E-learning / Multimedia Content Designer',
          meta: 'EH! Ideas · Argentina · 2018 - 2020',
          bullets: [
            'Developed interactive e-learning content with Articulate Storyline and the Adobe suite.',
          ],
        },
      ],
    },
    {
      id: 'certificaciones',
      nav: 'Studies',
      kicker: 'Continuous learning',
      title: 'Studies',
      groupsLabel: 'Certifications earned',
      featuredLabel: 'Official degrees · in progress',
      featured: [
        {
          title: 'Higher Technician in Cross-platform Application Development (DAM)',
          badge: 'DAM',
          issuer: 'Higher Vocational Training (Spain)',
          date: 'Graduating in 2027',
          note: 'In progress',
        },
        {
          title: 'Higher Technician in Web Application Development (DAW)',
          badge: 'DAW',
          issuer: 'Higher Vocational Training (Spain)',
          date: 'Graduating in 2027',
          note: 'In progress',
        },
      ],
      verify: 'View certificate',
      groups: [
        {
          id: 'back',
          title: 'Programming and Back-end',
          stack: 'Python',
          certs: [
            { title: 'Web Development with Python', issuer: 'IBM SkillsBuild', date: 'Dec 2026', href: '/certificados/web-development-with-python-ibm.pdf' },
            { title: 'Intermediate Python for Developers', issuer: 'DataCamp', date: 'Dec 2026', href: '/certificados/intermediate-python-for-developers-datacamp.pdf' },
            { title: 'Python Essentials 2', issuer: 'Cisco Networking Academy · Python Institute', date: 'Nov 2026', href: '/certificados/python-essentials-2-cisco.pdf' },
            { title: 'Python Essentials 1', issuer: 'Cisco Networking Academy · Python Institute', date: 'Nov 2026', href: '/certificados/python-essentials-1-cisco.pdf' },
            { title: 'Introduction to Python for Developers', issuer: 'DataCamp', date: 'Dec 2026', href: '/certificados/introduction-to-python-for-developers-datacamp.pdf' },
          ],
        },
        {
          id: 'front',
          title: 'Web development and Front-end',
          stack: 'HTML · CSS · JavaScript',
          certs: [
            {
              title: 'Web Development Fundamentals',
              issuer: 'IBM SkillsBuild',
              date: 'Nov 2026',
              href: '/certificados/web-development-fundamentals-ibm.pdf',
            },
          ],
        },
        {
          id: 'tools',
          title: 'DevOps and Cloud',
          stack: 'Azure · Git',
          certs: [
            { title: 'Microsoft Applied Skills: Get started with cloud security and monitoring tasks', issuer: 'Microsoft', date: 'Dec 2026', href: '/certificados/cloud-security-monitoring-microsoft.pdf' },
            { title: 'Microsoft Applied Skills: Get started with Azure management tasks', issuer: 'Microsoft', date: 'Dec 2026', href: '/certificados/azure-management-tasks-microsoft.pdf' },
            { title: 'Azure Compute Solutions', issuer: 'DataCamp', date: 'Dec 2026', href: '/certificados/azure-compute-solutions-datacamp.pdf' },
            { title: 'Azure App Services', issuer: 'DataCamp', date: 'Dec 2026', href: '/certificados/azure-app-services-datacamp.pdf' },
            { title: 'Introduction to Azure', issuer: 'DataCamp', date: 'Dec 2026', href: '/certificados/introduction-to-azure-datacamp.pdf' },
            { title: 'Introduction to Git', issuer: 'DataCamp', date: 'Dec 2026', href: '/certificados/introduction-to-git-datacamp.pdf' },
          ],
        },
        {
          id: 'ai',
          title: 'Artificial intelligence',
          stack: 'AI fundamentals',
          certs: [
            { title: 'Understanding Artificial Intelligence', issuer: 'DataCamp', date: 'Dec 2026', href: '/certificados/understanding-artificial-intelligence-datacamp.pdf' },
            {
              title: 'AI Fundamentals: Foundations for Understanding AI',
              issuer: 'IBM SkillsBuild',
              date: 'Nov 2026',
              href: '/certificados/ai-fundamentals-ibm.pdf',
            },
          ],
        },
      ],
    },
    {
      id: 'proyectos',
      nav: 'Projects',
      kicker: 'Portfolio',
      title: 'Projects',
      items: [],
      stackLabel: 'Technologies',
      featuresLabel: 'What I built',
      projectTypes: [
        { id: 'fullstack', title: 'Full stack', desc: 'Front-end and back-end in the same project.' },
        { id: 'front', title: 'Front-end', desc: 'Interfaces, interaction and graphics that run in the browser.' },
        { id: 'back', title: 'Back-end', desc: 'APIs, databases and server logic.' },
        { id: 'devops', title: 'DevOps and Cloud', desc: 'Infrastructure, CI/CD and deployments.' },
        { id: 'ai', title: 'Artificial intelligence', desc: 'Projects built with AI models and agents.' },
      ],
      projects: [
        {
          type: 'front',
          highlights: ['Angular', 'Three.js', 'TypeScript', 'WebGL'],
          title: 'Interactive 3D CV',
          year: '2026',
          summary:
            'My web résumé, at yhordyarevalo.com: bilingual, with an interactive 3D cover and an editorial version ready to print.',
          stack: [
            { area: 'Front-end', items: ['Angular 22', 'TypeScript', 'Signals', 'HTML5', 'CSS3'] },
            { area: '3D graphics', items: ['Three.js', 'WebGL', 'GLSL shaders', 'Canvas 2D'] },
            { area: 'Build', items: ['Angular CLI', 'Vite', 'esbuild', 'npm'] },
            { area: 'DevOps', items: ['Git', 'GitHub', 'Hostinger'] },
            { area: 'AI', items: ['Claude Code', 'MCP (Hostinger, GitHub)'] },
          ],
          features: [
            'Interactive 3D blueprint: blocks rise on hover, the camera zooms in and each section opens as a sheet.',
            'Textures drawn in code with Canvas 2D and custom GLSL shaders, no images except the portrait.',
            'Standalone components, lazy-loaded routes and state managed with signals.',
            'Bilingual ES/EN with a custom, library-free service that remembers the chosen language.',
            'Editorial CV with a print stylesheet to download it as PDF.',
            'Accessible: keyboard navigation, respects "reduce motion" and falls back when WebGL is unavailable.',
            'Deployed on Hostinger and managed with AI through MCP servers.',
          ],
          links: [
            { label: 'View site', href: 'https://yhordyarevalo.com' },
            { label: 'View code', href: 'https://github.com/yhordyarevalo/CV' },
          ],
        },
      ],
    },
    {
      id: 'contacto',
      nav: 'Contact',
      kicker: "Let's talk",
      title: 'Contact',
      paragraphs: ['Have an e-learning, design or web development project? Get in touch.'],
      items: [
        {
          title: 'Email',
          meta: 'info@yhordyarevalo.com',
          href: 'mailto:info@yhordyarevalo.com',
        },
        {
          title: 'Email',
          meta: 'proyectosyhordy@gmail.com',
          href: 'mailto:proyectosyhordy@gmail.com',
        },
        {
          title: 'Phone',
          meta: '+34 614 189 442',
          href: 'tel:+34614189442',
        },
        {
          title: 'LinkedIn',
          meta: 'in/yhordy-arevalo',
          href: 'https://www.linkedin.com/in/yhordy-arevalo',
        },
      ],
    },
  ],
};

export const CONTENT: Record<Lang, Content> = { es, en };

/* ------------------------------------------------------------------ */
/* Textos de la escena 3D (plano, hologramas y sorpresas)              */
/* ------------------------------------------------------------------ */
