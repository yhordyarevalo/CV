import { BOARD_H, BOARD_W, BpText, ZONES, ZoneDef, ZoneId } from './bp-text';

/** Todo el dibujo del plano se pinta por código en canvas: no hay imágenes salvo el retrato. */
export const COL = {
  bg: '#f3efe6',
  paper: '#efe9dc',
  grid: '#e6dfd0',
  gridMajor: '#d6ccb8',
  line: '#1b1a17',
  lineDim: '#6b655b',
  faint: '#b3a993',
  top: '#faf7f0',
  topHot: '#f6f1e6',
  amber: '#b23a1e',
  coral: '#b23a1e',
  teal: '#2f5d50',
  text: '#1b1a17',
};
/** Colores del código sobre los bloques elevados (tinta). */
const CODE = {
  bg: '#1b1a17',
  bg2: '#262420',
  text: '#f3efe6',
  tag: '#d8cfbd',
  str: '#e9a58f',
  comment: '#8a8376',
  at: '#f0b48a',
  kw: '#e8826a',
};
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const SERIF = '"Instrument Serif", Georgia, serif';

/** El retrato original es azul: se repinta en color papel para el bloque de tinta. */
let tintedPortrait: HTMLCanvasElement | null = null;
function tint(img: HTMLImageElement): HTMLCanvasElement {
  if (tintedPortrait) {
    return tintedPortrait;
  }
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext('2d');
  if (x) {
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = CODE.text;
    x.fillRect(0, 0, c.width, c.height);
  }
  tintedPortrait = c;
  return c;
}

type Ctx = CanvasRenderingContext2D;

export function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: Ctx | null } {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  return { canvas, ctx: canvas.getContext('2d') };
}

function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/* ───────────────────────────── Tablero ───────────────────────────── */

export function drawBoard(ctx: Ctx, k: number, t: BpText): void {
  const W = BOARD_W * k;
  const H = BOARD_H * k;
  ctx.fillStyle = COL.paper;
  ctx.fillRect(0, 0, W, H);

  // Cuadrícula.
  for (let x = 0; x <= BOARD_W; x += 20) {
    ctx.strokeStyle = x % 100 === 0 ? COL.gridMajor : COL.grid;
    ctx.lineWidth = (x % 100 === 0 ? 0.9 : 0.5) * k;
    line(ctx, x * k, 0, x * k, H);
  }
  for (let y = 0; y <= BOARD_H; y += 20) {
    ctx.strokeStyle = y % 100 === 0 ? COL.gridMajor : COL.grid;
    ctx.lineWidth = (y % 100 === 0 ? 0.9 : 0.5) * k;
    line(ctx, 0, y * k, W, y * k);
  }

  // Marco doble.
  ctx.strokeStyle = COL.lineDim;
  ctx.lineWidth = 1.4 * k;
  ctx.strokeRect(10 * k, 10 * k, W - 20 * k, H - 20 * k);
  ctx.lineWidth = 0.7 * k;
  ctx.strokeRect(16 * k, 16 * k, W - 32 * k, H - 32 * k);

  // Boceto de la ventana del navegador (el diseño de partida).
  ctx.strokeStyle = COL.lineDim;
  ctx.lineWidth = 1.2 * k;
  rr(ctx, 40 * k, 30 * k, 820 * k, 48 * k, 8 * k);
  ctx.stroke();
  [COL.amber, COL.lineDim, COL.faint].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc((60 + i * 16) * k, 54 * k, 4.2 * k, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = COL.faint;
  rr(ctx, 120 * k, 42 * k, 360 * k, 24 * k, 12 * k);
  ctx.stroke();
  ctx.fillStyle = COL.faint;
  ctx.font = `${10 * k}px ${MONO}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('yhordyarevalo.com', 136 * k, 55 * k);
  // Pestañas de navegación dibujadas como cajas.
  ZONES.forEach((_, i) => {
    ctx.strokeStyle = COL.faint;
    ctx.setLineDash([4 * k, 3 * k]);
    rr(ctx, (514 + i * 56) * k, 46 * k, 48 * k, 16 * k, 4 * k);
    ctx.stroke();
    ctx.setLineDash([]);
  });

  // Huellas de las zonas, con marcas en las esquinas.
  for (const z of ZONES) {
    ctx.strokeStyle = COL.faint;
    ctx.lineWidth = 1 * k;
    ctx.setLineDash([6 * k, 4 * k]);
    ctx.strokeRect((z.x - 8) * k, (z.y - 8) * k, (z.w + 16) * k, (z.h + 16) * k);
    ctx.setLineDash([]);
  }

  // Cota inferior y lateral.
  ctx.strokeStyle = COL.lineDim;
  ctx.fillStyle = COL.lineDim;
  ctx.lineWidth = 1 * k;
  line(ctx, 60 * k, 566 * k, 620 * k, 566 * k);
  line(ctx, 60 * k, 560 * k, 60 * k, 572 * k);
  line(ctx, 620 * k, 560 * k, 620 * k, 572 * k);
  ctx.font = `${10 * k}px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = COL.line;
  ctx.fillRect(310 * k, 559 * k, 60 * k, 14 * k);
  ctx.fillStyle = COL.bg;
  ctx.fillText('1440 PX', 340 * k, 566.5 * k);
  ctx.save();
  ctx.translate(28 * k, 300 * k);
  ctx.rotate(-Math.PI / 2);
  ctx.strokeStyle = COL.lineDim;
  line(ctx, -200 * k, 0, 200 * k, 0);
  line(ctx, -200 * k, -6 * k, -200 * k, 6 * k);
  line(ctx, 200 * k, -6 * k, 200 * k, 6 * k);
  ctx.fillStyle = COL.line;
  ctx.fillRect(-30 * k, -7 * k, 60 * k, 14 * k);
  ctx.fillStyle = COL.bg;
  ctx.fillText('900 PX', 0, 0.5 * k);
  ctx.restore();

  // Cajetín de título.
  ctx.strokeStyle = COL.lineDim;
  ctx.lineWidth = 1 * k;
  ctx.strokeRect(640 * k, 556 * k, 224 * k, 32 * k);
  line(ctx, 640 * k, 572 * k, 864 * k, 572 * k);
  ctx.textAlign = 'left';
  ctx.fillStyle = COL.text;
  ctx.font = `600 ${8.4 * k}px ${MONO}`;
  ctx.fillText(t.planTitle, 648 * k, 564 * k);
  ctx.fillStyle = COL.lineDim;
  ctx.font = `${8 * k}px ${MONO}`;
  ctx.fillText(t.planSub, 648 * k, 580 * k);
}

/* ───────────────────── Cara superior de cada zona ───────────────────── */

function dashed(ctx: Ctx, k: number, on: number, off: number): void {
  ctx.setLineDash([on * k, off * k]);
}

/** Estado en reposo: el boceto de diseño (wireframe). */
export function drawZoneRest(ctx: Ctx, k: number, z: ZoneDef, t: BpText): void {
  const w = z.w * k;
  const h = z.h * k;
  ctx.fillStyle = COL.top;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = COL.lineDim;
  ctx.lineWidth = 1.4 * k;
  ctx.strokeRect(1 * k, 1 * k, w - 2 * k, h - 2 * k);

  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = COL.lineDim;
  ctx.font = `600 ${11 * k}px ${MONO}`;
  ctx.fillText(t.zones[z.id].label, 12 * k, 10 * k);
  ctx.font = `${8.5 * k}px ${MONO}`;
  ctx.fillStyle = COL.faint;
  ctx.textAlign = 'right';
  ctx.fillText(t.design, w - 10 * k, 12 * k);
  ctx.textAlign = 'left';

  ctx.strokeStyle = COL.lineDim;
  ctx.lineWidth = 1.1 * k;
  const placeholder = (x: number, y: number, ww: number, hh: number): void => {
    ctx.strokeRect(x * k, y * k, ww * k, hh * k);
    line(ctx, x * k, y * k, (x + ww) * k, (y + hh) * k);
    line(ctx, (x + ww) * k, y * k, x * k, (y + hh) * k);
  };
  const lines = (x: number, y: number, ww: number, n: number, gap = 9): void => {
    dashed(ctx, k, 5, 3);
    for (let i = 0; i < n; i++) {
      const lw = i === n - 1 ? ww * 0.6 : ww;
      line(ctx, x * k, (y + i * gap) * k, (x + lw) * k, (y + i * gap) * k);
    }
    ctx.setLineDash([]);
  };

  switch (z.id) {
    case 'sobre-mi':
      placeholder(16, 34, z.w - 32, 170);
      lines(16, 224, z.w - 32, 4);
      ctx.strokeRect(16 * k, 276 * k, 70 * k, 22 * k);
      break;
    case 'experiencia':
      const n = Math.max(1, Math.floor((z.h - 46) / 52));
      for (let i = 0; i < n; i++) {
        const y = 40 + i * 52;
        ctx.beginPath();
        ctx.arc(24 * k, (y + 8) * k, 6 * k, 0, Math.PI * 2);
        ctx.stroke();
        if (i < n - 1) {
          line(ctx, 24 * k, (y + 14) * k, 24 * k, (y + 46) * k);
        }
        lines(42, y + 2, z.w - 70, 2, 12);
      }
      break;
    case 'proyectos':
      for (let r = 0; r < 3; r++) {
        placeholder(14, 36 + r * 96, z.w - 28, 62);
        lines(14, 106 + r * 96, 100, 2, 8);
      }
      break;
    case 'certificaciones': {
      // Dos títulos destacados (medalla + texto) y una fila de credenciales.
      [0, 1].forEach((i) => {
        const x = 14 + i * 240;
        rr(ctx, x * k, 34 * k, 226 * k, 38 * k, 5 * k);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc((x + 19) * k, 53 * k, 11 * k, 0, Math.PI * 2);
        ctx.stroke();
        lines(x + 38, 47, 170, 2, 10);
      });
      [0, 1, 2, 3].forEach((i) => {
        rr(ctx, (14 + i * 119) * k, 82 * k, 109 * k, 22 * k, 11 * k);
        ctx.stroke();
      });
      break;
    }
    case 'contacto':
      rr(ctx, 14 * k, 36 * k, (z.w - 28) * k, 28 * k, 5 * k);
      ctx.stroke();
      rr(ctx, 14 * k, 74 * k, 120 * k, 28 * k, 14 * k);
      ctx.stroke();
      lines(150, 82, z.w - 170, 2, 12);
      break;
  }
}

const KEYWORD = /\b(const|export|class|return|fetch|method|body|fin|new|function|map)\b/g;

function codeLine(ctx: Ctx, k: number, text: string, x: number, y: number): void {
  // Tokens muy simples: etiquetas, cadenas, comentarios, palabras clave.
  let cursor = x;
  const parts = text.split(/(<\/?[a-z][^>]*>|'[^']*'|\/\/.*$|@[A-Za-z]+)/g);
  for (const part of parts) {
    if (part === '') {
      continue;
    }
    let color = CODE.text;
    if (part.startsWith('<')) {
      color = CODE.tag;
    } else if (part.startsWith("'")) {
      color = CODE.str;
    } else if (part.startsWith('//')) {
      color = CODE.comment;
    } else if (part.startsWith('@')) {
      color = CODE.at;
    } else if (KEYWORD.test(part)) {
      color = CODE.kw;
    }
    KEYWORD.lastIndex = 0;
    ctx.fillStyle = color;
    ctx.fillText(part, cursor, y);
    cursor += ctx.measureText(part).width;
  }
}

/** Estado elevado: el diseño convertido en código (y el retrato en la zona de perfil). */
export function drawZoneRaised(
  ctx: Ctx,
  k: number,
  z: ZoneDef,
  t: BpText,
  portrait: HTMLImageElement | null,
): void {
  const w = z.w * k;
  const h = z.h * k;
  ctx.fillStyle = CODE.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = COL.amber;
  ctx.lineWidth = 2 * k;
  ctx.strokeRect(1.5 * k, 1.5 * k, w - 3 * k, h - 3 * k);

  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  if (z.id === 'sobre-mi' && portrait) {
    const scale = (w / portrait.width) * 1.45;
    const pw = portrait.width * scale;
    const ph = portrait.height * scale;
    const pic = tint(portrait);
    ctx.globalAlpha = 0.9;
    ctx.drawImage(pic, (w - pw) / 2, -ph * 0.07, pw, ph);
    ctx.globalAlpha = 1;
    const fade = ctx.createLinearGradient(0, h * 0.6, 0, h);
    fade.addColorStop(0, 'rgba(27,26,23,0)');
    fade.addColorStop(1, 'rgba(27,26,23,0.95)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, h * 0.6, w, h * 0.4);
    ctx.fillStyle = CODE.text;
    ctx.font = `${30 * k}px ${SERIF}`;
    ctx.fillText(t.name, 14 * k, h - 52 * k);
    ctx.fillStyle = CODE.kw;
    ctx.font = `${9 * k}px ${MONO}`;
    ctx.fillText(t.role, 14 * k, h - 22 * k);
  } else {
    ctx.fillStyle = CODE.text;
    ctx.font = `500 ${12 * k}px ${MONO}`;
    ctx.fillText(t.zones[z.id].label, 12 * k, 10 * k);
    ctx.textAlign = 'right';
    ctx.fillStyle = CODE.kw;
    ctx.font = `${8.5 * k}px ${MONO}`;
    ctx.fillText(t.code, w - 10 * k, 12 * k);
    ctx.textAlign = 'left';

    ctx.font = `${10.5 * k}px ${MONO}`;
    const lines = t.zones[z.id].code;
    const lh = 15.5;
    const top = 36;
    lines.forEach((l, i) => {
      ctx.fillStyle = CODE.comment;
      ctx.fillText(String(i + 1).padStart(2, '0'), 12 * k, (top + i * lh) * k);
      ctx.font = `${10.5 * k}px ${MONO}`;
      codeLine(ctx, k, l, 34 * k, (top + i * lh) * k);
    });
    // Líneas de relleno difuminadas: el resto del archivo.
    ctx.fillStyle = 'rgba(243,239,230,0.1)';
    const rows = Math.floor((z.h - top - lines.length * lh - 12) / lh);
    for (let i = 0; i < Math.max(0, rows); i++) {
      const lw = (0.3 + ((i * 37) % 55) / 100) * (z.w - 60);
      ctx.fillRect(34 * k, (top + (lines.length + i) * lh + 3) * k, lw * k, 6 * k);
    }
  }
}

/* ───────────────────────────── Holograma ───────────────────────────── */

export function drawHologram(ctx: Ctx, w: number, h: number, t: BpText, id: ZoneId): void {
  const zone = t.zones[id];
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(250,247,240,0.98)';
  ctx.beginPath();
  const c = 22;
  ctx.moveTo(c, 2);
  ctx.lineTo(w - 2, 2);
  ctx.lineTo(w - 2, h - c);
  ctx.lineTo(w - c, h - 2);
  ctx.lineTo(2, h - 2);
  ctx.lineTo(2, c);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COL.line;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = COL.amber;
  ctx.font = `500 20px ${MONO}`;
  ctx.fillText(`→ ${t.open}`, 28, 44);
  ctx.fillStyle = COL.line;
  ctx.font = `56px ${SERIF}`;
  ctx.fillText(zone.tipTitle, 26, 100);
  ctx.fillStyle = COL.lineDim;
  ctx.font = `20px ${MONO}`;
  ctx.fillText(zone.tipSub, 28, 134);
}

export function drawShadow(ctx: Ctx, w: number, h: number): void {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.18, w / 2, h / 2, Math.max(w, h) * 0.5);
  g.addColorStop(0, 'rgba(70,58,40,0.45)');
  g.addColorStop(1, 'rgba(70,58,40,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
