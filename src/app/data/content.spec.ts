import { CONTENT, Lang, ProjectType } from './content';
import { ZONES } from '../blueprint/bp-text';

const LANGS: Lang[] = ['es', 'en'];

describe('Contenido del CV', () => {
  it('tiene las mismas secciones, en el mismo orden, en español e inglés', () => {
    const ids = (lang: Lang) => CONTENT[lang].rooms.map((r) => r.id);
    expect(ids('en')).toEqual(ids('es'));
  });

  it('cada zona del plano 3D tiene su sección de contenido', () => {
    for (const lang of LANGS) {
      const ids = CONTENT[lang].rooms.map((r) => r.id);
      for (const zone of ZONES) {
        expect(ids, `${lang}: falta la sección "${zone.id}"`).toContain(zone.id);
      }
    }
  });

  it('ninguna sección tiene título o navegación vacíos', () => {
    for (const lang of LANGS) {
      for (const room of CONTENT[lang].rooms) {
        expect(room.title.trim(), `${lang}/${room.id}`).not.toBe('');
        expect(room.nav.trim(), `${lang}/${room.id}`).not.toBe('');
      }
    }
  });

  it('cada proyecto pertenece a un tipo declarado y tiene tecnologías y enlaces', () => {
    for (const lang of LANGS) {
      const room = CONTENT[lang].rooms.find((r) => r.id === 'proyectos');
      expect(room).toBeDefined();
      const types = new Set<ProjectType>((room!.projectTypes ?? []).map((t) => t.id));
      for (const p of room!.projects ?? []) {
        expect(types.has(p.type), `${lang}: tipo "${p.type}" de "${p.title}"`).toBe(true);
        expect(p.highlights.length).toBeGreaterThan(0);
        expect(p.stack.length).toBeGreaterThan(0);
        for (const link of p.links) {
          expect(link.href).toMatch(/^https:\/\//);
        }
      }
    }
  });

  it('los certificados enlazan a un PDF dentro de /certificados/', () => {
    for (const lang of LANGS) {
      const room = CONTENT[lang].rooms.find((r) => r.id === 'certificaciones');
      const certs = (room?.groups ?? []).flatMap((g) => g.certs);
      expect(certs.length).toBeGreaterThan(0);
      for (const cert of certs.filter((c) => c.href)) {
        expect(cert.href).toMatch(/^\/certificados\/[a-z0-9-]+\.pdf$/);
      }
    }
  });

  it('los datos de contacto usan enlaces válidos', () => {
    for (const lang of LANGS) {
      const room = CONTENT[lang].rooms.find((r) => r.id === 'contacto');
      for (const item of room?.items ?? []) {
        expect(item.href).toMatch(/^(mailto:|tel:\+|https:\/\/)/);
      }
    }
  });
});
