import { Lang } from '../data/content';

export type ZoneId = 'sobre-mi' | 'experiencia' | 'certificaciones' | 'proyectos' | 'contacto';

export interface ZoneDef {
  id: ZoneId;
  /** Posición y tamaño sobre el plano (900 × 600). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Altura a la que sube el bloque. */
  rise: number;
  /** Retraso de la ola de entrada (s). */
  delay: number;
}

export const BOARD_W = 900;
export const BOARD_H = 600;
export const SLAB = 12;

export const ZONES: ZoneDef[] = [
  { id: 'sobre-mi', x: 50, y: 100, w: 270, h: 310, rise: 96, delay: 0.2 },
  { id: 'experiencia', x: 340, y: 100, w: 300, h: 310, rise: 78, delay: 0.45 },
  { id: 'certificaciones', x: 50, y: 428, w: 500, h: 116, rise: 64, delay: 1.0 },
  { id: 'proyectos', x: 660, y: 100, w: 190, h: 310, rise: 90, delay: 0.9 },
  { id: 'contacto', x: 570, y: 428, w: 280, h: 116, rise: 52, delay: 1.1 },
];

export interface ZoneText {
  label: string;
  tipTitle: string;
  tipSub: string;
  /** Líneas de código que se ven cuando el bloque sube (el diseño se hace código). */
  code: string[];
}

export interface BpText {
  name: string;
  role: string;
  hint: string;
  hintTouch: string;
  loading: string;
  open: string;
  close: string;
  design: string;
  code: string;
  sheetOf: string;
  planTitle: string;
  planSub: string;
  zones: Record<ZoneId, ZoneText>;
}

const codes: Record<ZoneId, string[]> = {
  'sobre-mi': [
    '<section class="perfil">',
    '  <h1>Yhordy Arevalo</h1>',
    '  <p>diseño → código</p>',
    '</section>',
  ],
  experiencia: [
    'const experiencia = [',
    "  { rol: 'DevOps · Azure', año: 2025 },",
    "  { rol: 'E-learning', año: 2024 },",
    '];',
  ],
  certificaciones: [
    'const certs = await verify({',
    "  oficial: ['DAM', 'DAW'], // 2027",
    "  stack: ['python', 'web', 'git', 'ia'],",
    '});',
  ],
  proyectos: [
    'proyectos.map((p) => (',
    '  <Tarjeta p={p} />',
    '));',
  ],
  contacto: [
    "fetch('/contacto', {",
    "  method: 'POST',",
    '  body: tuMensaje,',
    '});',
  ],
};

export const BP_TEXT: Record<Lang, BpText> = {
  es: {
    name: 'Yhordy Arevalo',
    role: 'Desarrollo Full Stack · DevOps · Diseño',
    hint: 'Pasa el ratón por una zona · clic para abrirla',
    hintTouch: 'Toca una zona para abrirla',
    loading: 'Cargando plano',
    open: 'ABRIR',
    close: 'Cerrar',
    design: 'DISEÑO',
    code: 'CÓDIGO',
    sheetOf: 'Hoja',
    planTitle: 'IDEA → COMMIT → DEPLOY',
    planSub: 'PLANO 01 · ESC 1:1 · BUILD ✓ OK',
    zones: {
      'sobre-mi': { label: 'SOBRE MÍ', tipTitle: 'Sobre mí', tipSub: 'Quién soy y qué hago', code: codes['sobre-mi'] },
      experiencia: { label: 'EXPERIENCIA', tipTitle: 'Experiencia', tipSub: 'GMSTEK, byLittle, Javeriana…', code: codes.experiencia },
      certificaciones: { label: 'ESTUDIOS', tipTitle: 'Estudios', tipSub: 'DAM, DAW, Python, IBM…', code: codes.certificaciones },
      proyectos: { label: 'PROYECTOS', tipTitle: 'Proyectos', tipSub: 'Portfolio', code: codes.proyectos },
      contacto: { label: 'CONTACTO', tipTitle: 'Contacto', tipSub: 'Email, teléfono y LinkedIn', code: codes.contacto },
    },
  },
  en: {
    name: 'Yhordy Arevalo',
    role: 'Full Stack Developer · DevOps · Design',
    hint: 'Hover a zone · click to open it',
    hintTouch: 'Tap a zone to open it',
    loading: 'Loading plan',
    open: 'OPEN',
    close: 'Close',
    design: 'DESIGN',
    code: 'CODE',
    sheetOf: 'Sheet',
    planTitle: 'IDEA → COMMIT → DEPLOY',
    planSub: 'PLAN 01 · SCALE 1:1 · BUILD ✓ OK',
    zones: {
      'sobre-mi': { label: 'ABOUT', tipTitle: 'About me', tipSub: 'Who I am and what I do', code: codes['sobre-mi'] },
      experiencia: { label: 'EXPERIENCE', tipTitle: 'Experience', tipSub: 'GMSTEK, byLittle, Javeriana…', code: codes.experiencia },
      certificaciones: { label: 'STUDIES', tipTitle: 'Studies', tipSub: 'DAM, DAW, Python, IBM…', code: codes.certificaciones },
      proyectos: { label: 'PROJECTS', tipTitle: 'Projects', tipSub: 'Portfolio', code: codes.proyectos },
      contacto: { label: 'CONTACT', tipTitle: 'Contact', tipSub: 'Email, phone and LinkedIn', code: codes.contacto },
    },
  },
};
