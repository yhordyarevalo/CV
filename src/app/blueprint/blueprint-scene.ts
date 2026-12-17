import * as THREE from 'three';
import { BOARD_H, BOARD_W, BP_TEXT, BpText, SLAB, ZONES, ZoneDef, ZoneId } from './bp-text';
import { PHOTO_URL } from '../data/content';
import { COL, drawBoard, drawHologram, drawShadow, drawZoneRaised, drawZoneRest, makeCanvas } from './textures';

export interface BpCallbacks {
  /** El ratón (o el teclado) está sobre una zona, o null al salir. */
  onHover: (id: ZoneId | null) => void;
  /** El visitante abre una zona. */
  onOpen: (id: ZoneId) => void;
  /** El plano ya está dibujado y se puede mostrar. */
  onReady: () => void;
}

interface ZoneRig {
  def: ZoneDef;
  mesh: THREE.Mesh;
  edges: THREE.LineSegments;
  sideMat: THREE.ShaderMaterial;
  edgeMat: THREE.LineBasicMaterial;
  restPlane: THREE.Mesh;
  raisedPlane: THREE.Mesh;
  restMat: THREE.MeshBasicMaterial;
  raisedMat: THREE.MeshBasicMaterial;
  restTex: THREE.CanvasTexture;
  raisedTex: THREE.CanvasTexture;
  shadow: THREE.Mesh;
  shadowMat: THREE.MeshBasicMaterial;
  holo: THREE.Sprite;
  holoMat: THREE.SpriteMaterial;
  holoTex: THREE.CanvasTexture;
  beam: THREE.Line;
  beamMat: THREE.LineBasicMaterial;
  cx: number;
  cz: number;
  /** Cuánto ha subido (0 = losa, 1 = altura completa). */
  t: number;
  v: number;
  holoT: number;
}

const DEG = Math.PI / 180;
const BOARD_K = 2;
const ZONE_K = 3;
const INTRO = 1.8;
const WAVE = 1.4;
const FOV = 30;

const SIDE_VERT = `
  varying vec3 vW;
  varying float vY;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vY = position.y;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const SIDE_FRAG = `
  uniform float uRaise;
  uniform vec3 uColor;
  uniform vec3 uHot;
  varying vec3 vW;
  varying float vY;
  void main() {
    float d = vW.x + vW.y + vW.z;
    float hatch = step(0.8, fract(d * 0.2));
    vec3 c = uColor * (0.7 + 0.6 * vY);
    c = mix(c, c * 0.8, hatch * 0.5);
    c = mix(c, uHot, uRaise * 0.08);
    gl_FragColor = vec4(c, 1.0);
  }`;

const smooth = (a: number, b: number, x: number): number => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/**
 * El CV dibujado como un plano técnico: un boceto de página web sobre una mesa,
 * dividido en zonas que suben como bloques al pasar el ratón.
 */
export class BlueprintScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 10, 6000);
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly resizeObserver: ResizeObserver;
  private readonly rigs: ZoneRig[] = [];
  private readonly boardTex: THREE.CanvasTexture;
  private readonly boardCanvas: HTMLCanvasElement;
  private readonly lookAt = new THREE.Vector3();
  private readonly hotColor = new THREE.Color(COL.amber);

  private text: BpText = BP_TEXT.es;
  private portrait: HTMLImageElement | null = null;
  private ready = false;
  private disposed = false;
  private raf = 0;
  private last = 0;
  private time = 0;

  private hovered: ZoneId | null = null;
  private pointerHover: ZoneId | null = null;
  private externalHover: ZoneId | null = null;
  private focused: ZoneId | null = null;
  private focusU = 0;
  private portraitU = 0;
  private focusCx = 0;
  private focusCz = 0;
  private focusH = 0;
  private downX = 0;
  private downY = 0;
  private pointerInside = false;

  constructor(
    private readonly host: HTMLElement,
    private readonly cb: BpCallbacks,
    private readonly reduced: boolean,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.touchAction = 'manipulation';
    host.appendChild(this.renderer.domElement);

    const { canvas } = makeCanvas(BOARD_W * BOARD_K, BOARD_H * BOARD_K);
    this.boardCanvas = canvas;
    this.boardTex = new THREE.CanvasTexture(canvas);
    this.boardTex.colorSpace = THREE.SRGBColorSpace;
    this.boardTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();

    this.buildStatic();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    this.resize();

    const el = this.renderer.domElement;
    el.addEventListener('pointermove', this.onMove);
    el.addEventListener('pointerleave', this.onLeave);
    el.addEventListener('pointerdown', this.onDown);
    el.addEventListener('pointerup', this.onUp);

    void this.init();
  }

  /* ───────────────────────── API pública ───────────────────────── */

  setText(text: BpText): void {
    this.text = text;
    if (this.ready) {
      this.paint();
    }
  }

  /** Resalta una zona desde fuera (foco de teclado, menú móvil). */
  setExternalHover(id: ZoneId | null): void {
    this.externalHover = id;
  }

  /** Acerca la cámara a una zona (la hoja con el contenido la abre Angular). */
  focus(id: ZoneId): void {
    const rig = this.rigs.find((r) => r.def.id === id);
    if (!rig) {
      return;
    }
    this.focused = id;
    this.focusCx = rig.cx;
    this.focusCz = rig.cz;
    this.focusH = rig.def.rise;
  }

  blur(): void {
    this.focused = null;
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointermove', this.onMove);
    el.removeEventListener('pointerleave', this.onLeave);
    el.removeEventListener('pointerdown', this.onDown);
    el.removeEventListener('pointerup', this.onUp);
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const m = mesh.material;
      if (Array.isArray(m)) {
        m.forEach((x) => x.dispose());
      } else if (m) {
        m.dispose();
      }
    });
    this.boardTex.dispose();
    for (const r of this.rigs) {
      r.restTex.dispose();
      r.raisedTex.dispose();
      r.holoTex.dispose();
    }
    this.renderer.dispose();
    el.remove();
  }

  /* ───────────────────────── Construcción ───────────────────────── */

  private async init(): Promise<void> {
    this.portrait = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = (): void => resolve(img);
      img.onerror = (): void => resolve(null);
      img.src = PHOTO_URL;
    });
    // Las texturas usan las tipografías de la web: esperar a que estén cargadas.
    await Promise.all([
      document.fonts.load('30px "Instrument Serif"'),
      document.fonts.load('500 12px "IBM Plex Mono"'),
      document.fonts.load('12px "IBM Plex Mono"'),
    ]).catch(() => undefined);
    if (this.disposed) {
      return;
    }
    this.paint();
    this.ready = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
    this.cb.onReady();
  }

  private buildStatic(): void {
    const aniso = this.renderer.capabilities.getMaxAnisotropy();

    // Tablero y canto.
    const boardGeo = new THREE.PlaneGeometry(BOARD_W, BOARD_H);
    boardGeo.rotateX(-Math.PI / 2);
    const board = new THREE.Mesh(boardGeo, new THREE.MeshBasicMaterial({ map: this.boardTex }));
    this.scene.add(board);
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_W, 9, BOARD_H),
      new THREE.MeshBasicMaterial({ color: 0xd6ccb8 }),
    );
    slab.position.y = -4.6;
    this.scene.add(slab);

    // Sombra de mesa bajo el tablero.
    const { canvas: sc, ctx: sctx } = makeCanvas(256, 256);
    if (sctx) {
      drawShadow(sctx, 256, 256);
    }
    const tableShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(BOARD_W * 1.5, BOARD_H * 1.7).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, opacity: 0.8 }),
    );
    tableShadow.position.y = -9.5;
    this.scene.add(tableShadow);

    const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const edgeGeo = new THREE.EdgesGeometry(unit);

    for (const def of ZONES) {
      const cx = def.x + def.w / 2 - BOARD_W / 2;
      const cz = def.y + def.h / 2 - BOARD_H / 2;

      const sideMat = new THREE.ShaderMaterial({
        uniforms: {
          uRaise: { value: 0 },
          uColor: { value: new THREE.Color(0xe9e2d3) },
          uHot: { value: new THREE.Color(COL.amber) },
        },
        vertexShader: SIDE_VERT,
        fragmentShader: SIDE_FRAG,
      });
      const mesh = new THREE.Mesh(unit, sideMat);
      mesh.userData['zone'] = def.id;
      const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(COL.line) });
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);

      const mk = (): { canvas: HTMLCanvasElement; tex: THREE.CanvasTexture } => {
        const { canvas } = makeCanvas(def.w * ZONE_K, def.h * ZONE_K);
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = aniso;
        return { canvas, tex };
      };
      const rest = mk();
      const raised = mk();
      const planeGeo = new THREE.PlaneGeometry(def.w, def.h).rotateX(-Math.PI / 2);
      const restMat = new THREE.MeshBasicMaterial({ map: rest.tex, polygonOffset: true, polygonOffsetFactor: -1 });
      const raisedMat = new THREE.MeshBasicMaterial({
        map: raised.tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      const restPlane = new THREE.Mesh(planeGeo, restMat);
      const raisedPlane = new THREE.Mesh(planeGeo.clone(), raisedMat);

      // Sombra proyectada que se extiende al subir.
      const shadowMat = new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(sc),
        transparent: true,
        depthWrite: false,
        opacity: 0.35,
      });
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(def.w + 70, def.h + 70).rotateX(-Math.PI / 2), shadowMat);
      shadow.position.set(cx + 8, 0.25, cz + 10);

      // Holograma (siempre mira a la cámara) y haz proyector.
      const { canvas: hc } = makeCanvas(520, 176);
      const holoTex = new THREE.CanvasTexture(hc);
      holoTex.colorSpace = THREE.SRGBColorSpace;
      const holoMat = new THREE.SpriteMaterial({ map: holoTex, transparent: true, depthTest: false, opacity: 0 });
      const holo = new THREE.Sprite(holoMat);
      holo.renderOrder = 20;
      holo.visible = false;
      const beamMat = new THREE.LineBasicMaterial({ color: new THREE.Color(COL.amber), transparent: true, opacity: 0, depthTest: false });
      const beam = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)]),
        beamMat,
      );
      beam.renderOrder = 19;
      beam.visible = false;

      mesh.position.set(cx, 0, cz);
      edges.position.set(cx, 0, cz);
      restPlane.position.x = raisedPlane.position.x = cx;
      restPlane.position.z = raisedPlane.position.z = cz;
      this.scene.add(shadow, mesh, edges, restPlane, raisedPlane, holo, beam);

      this.rigs.push({
        def,
        mesh,
        edges,
        sideMat,
        edgeMat,
        restPlane,
        raisedPlane,
        restMat,
        raisedMat,
        restTex: rest.tex,
        raisedTex: raised.tex,
        shadow,
        shadowMat,
        holo,
        holoMat,
        holoTex,
        beam,
        beamMat,
        cx,
        cz,
        t: 0,
        v: 0,
        holoT: 0,
      });
    }
  }

  /** (Re)pinta todas las texturas con el idioma actual. */
  private paint(): void {
    const bctx = this.boardCanvas.getContext('2d');
    if (bctx) {
      drawBoard(bctx, BOARD_K, this.text);
      this.boardTex.needsUpdate = true;
    }
    for (const r of this.rigs) {
      const rc = r.restTex.image as HTMLCanvasElement;
      const rctx = rc.getContext('2d');
      if (rctx) {
        drawZoneRest(rctx, ZONE_K, r.def, this.text);
        r.restTex.needsUpdate = true;
      }
      const xc = r.raisedTex.image as HTMLCanvasElement;
      const xctx = xc.getContext('2d');
      if (xctx) {
        drawZoneRaised(xctx, ZONE_K, r.def, this.text, this.portrait);
        r.raisedTex.needsUpdate = true;
      }
      const hc = r.holoTex.image as HTMLCanvasElement;
      const hctx = hc.getContext('2d');
      if (hctx) {
        drawHologram(hctx, hc.width, hc.height, this.text, r.def.id);
        r.holoTex.needsUpdate = true;
      }
    }
  }

  /* ───────────────────────── Entrada del usuario ───────────────────────── */

  private pick(clientX: number, clientY: number): ZoneId | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(
      this.rigs.map((r) => r.mesh),
      false,
    );
    const id = hits.length > 0 ? (hits[0].object.userData['zone'] as ZoneId | undefined) : undefined;
    return id ?? null;
  }

  private readonly onMove = (e: PointerEvent): void => {
    this.pointerInside = true;
    this.pointerHover = this.focused ? null : this.pick(e.clientX, e.clientY);
  };

  private readonly onLeave = (): void => {
    this.pointerInside = false;
    this.pointerHover = null;
  };

  private readonly onDown = (e: PointerEvent): void => {
    this.downX = e.clientX;
    this.downY = e.clientY;
    if (e.pointerType !== 'mouse') {
      this.pointerHover = this.pick(e.clientX, e.clientY);
    }
  };

  private readonly onUp = (e: PointerEvent): void => {
    if (this.focused || Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > 8) {
      return;
    }
    const id = this.pick(e.clientX, e.clientY);
    if (id) {
      this.focus(id);
      this.cb.onOpen(id);
    }
    if (e.pointerType !== 'mouse') {
      this.pointerHover = null;
    }
  };

  /* ───────────────────────── Bucle ───────────────────────── */

  private resize(): void {
    const w = Math.max(1, this.host.clientWidth);
    const h = Math.max(1, this.host.clientHeight);
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = `${w}px`;
    this.renderer.domElement.style.height = `${h}px`;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    // Cambiar el tamaño borra el canvas: se vuelve a pintar ya para que no destelle
    // (en móvil pasa cada vez que la barra del navegador aparece o se oculta).
    if (this.ready) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  /** Distancia de cámara para que quepa el plano; en pantallas verticales se gira 90° y se aprovecha el alto. */
  private fitRadius(portrait: number): number {
    const tan = Math.tan((FOV * DEG) / 2);
    const wide = Math.max(330 / tan, 540 / (tan * this.camera.aspect)) * 1.16;
    const tall = Math.max(350 / (tan * this.camera.aspect), (540 / tan) * 0.8) * 1.12;
    return wide + (tall - wide) * portrait;
  }

  private readonly frame = (now: number): void => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;
    this.update(dt);
    this.renderer.render(this.scene, this.camera);
  };

  private update(dt: number): void {
    const time = this.time;

    // Zona resaltada: el ratón manda sobre el teclado.
    const hover = this.focused ? null : (this.pointerInside ? this.pointerHover : null) ?? this.externalHover;
    if (hover !== this.hovered) {
      this.hovered = hover;
      this.cb.onHover(hover);
    }
    this.renderer.domElement.style.cursor = hover ? 'pointer' : 'default';

    for (const r of this.rigs) {
      const active = hover === r.def.id || this.focused === r.def.id;
      const u = (time - INTRO - r.def.delay) / WAVE;
      const wave = !this.reduced && u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
      const target = Math.max(active ? 1 : 0, wave);

      // Muelle: sube con un pequeño rebote y baja sin rebotar.
      const k = 150;
      const c = target > r.t ? 13 : 24;
      r.v += ((target - r.t) * k - r.v * c) * dt;
      r.t += r.v * dt;
      r.t = Math.min(1.2, Math.max(-0.02, r.t));

      const rise = r.def.rise;
      const hgt = Math.max(SLAB * 0.9, SLAB + (rise - SLAB) * r.t);
      const tt = Math.min(1, Math.max(0, r.t));
      r.mesh.scale.set(r.def.w, hgt, r.def.h);
      r.edges.scale.copy(r.mesh.scale);
      r.restPlane.position.y = hgt + 0.3;
      r.raisedPlane.position.y = hgt + 0.6;
      r.raisedMat.opacity = smooth(0.12, 0.8, tt);
      r.sideMat.uniforms['uRaise'].value = tt;
      r.edgeMat.color.set(COL.line).lerp(this.hotColor, smooth(0.1, 0.7, tt));
      r.shadow.position.set(r.cx + 8 + tt * 26, 0.25, r.cz + 10 + tt * 26);
      r.shadowMat.opacity = 0.3 + tt * 0.45;

      // Holograma: crece a lo ancho al aparecer y se pliega al irse.
      const showHolo = hover === r.def.id && !this.focused;
      r.holoT = showHolo ? Math.min(1, r.holoT + dt / 0.38) : Math.max(0, r.holoT - dt / 0.2);
      const h = r.holoT;
      r.holo.visible = h > 0.001;
      r.beam.visible = h > 0.001;
      if (h > 0.001) {
        const grow = smooth(0, 1, h);
        const stutter = h < 1 ? 1 + Math.sin(time * 70) * 0.05 : 1;
        r.holo.scale.set(230 * grow * stutter, 78 * (0.25 + 0.75 * smooth(0, 0.6, h)), 1);
        r.holo.position.set(r.cx, hgt + 118, r.cz);
        r.holoMat.opacity = grow * (0.94 + Math.sin(time * 3.4) * 0.04);
        r.beamMat.opacity = h * (0.45 + Math.sin(time * 4) * 0.25);
        const pos = r.beam.geometry.getAttribute('position') as THREE.BufferAttribute;
        pos.setXYZ(0, r.cx, hgt, r.cz);
        pos.setXYZ(1, r.cx, hgt + 118 - 38 * grow, r.cz);
        pos.needsUpdate = true;
      }
    }

    this.updateCamera(dt);
  }

  private updateCamera(dt: number): void {
    const time = this.time;
    const introU = this.reduced ? 1 : smooth(0, 1, time / INTRO);
    this.portraitU += ((this.camera.aspect < 0.85 ? 1 : 0) - this.portraitU) * (1 - Math.exp(-dt * 6));
    const fit = this.fitRadius(this.portraitU);

    this.focusU += ((this.focused ? 1 : 0) - this.focusU) * (1 - Math.exp(-dt * 3.2));
    const f = smooth(0, 1, this.focusU);

    let elev = (88 + (50 - 88) * introU) * DEG;
    let az = (-28 * introU + 118 * this.portraitU) * DEG;
    let radius = fit * (1.6 - 0.6 * introU);
    if (!this.reduced) {
      const phase = (time / 14) * Math.PI * 2;
      az += Math.sin(phase) * 0.07 * introU;
      elev += Math.sin(phase + 1.3) * 0.035 * introU;
    }
    elev += (66 * DEG - elev) * f;
    az += (-6 * DEG - az) * f;
    radius += (fit * 0.46 - radius) * f;

    this.lookAt.set(this.focusCx * f, this.focusH * 0.4 * f, this.focusCz * f);
    this.camera.position.set(
      this.lookAt.x + Math.sin(az) * Math.cos(elev) * radius,
      this.lookAt.y + Math.sin(elev) * radius,
      this.lookAt.z + Math.cos(az) * Math.cos(elev) * radius,
    );
    this.camera.lookAt(this.lookAt);

    // Planos de recorte ajustados a la distancia: con el "near" fijo en 10, en móvil
    // (cámara más lejos) faltaba precisión de profundidad y las texturas parpadeaban.
    const near = Math.max(10, radius * 0.25);
    const far = radius * 2 + 2000;
    if (Math.abs(near - this.camera.near) > 1 || Math.abs(far - this.camera.far) > 1) {
      this.camera.near = near;
      this.camera.far = far;
      this.camera.updateProjectionMatrix();
    }
  }
}
