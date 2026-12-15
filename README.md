# CV interactivo 3D

[![CI](https://github.com/yhordyarevalo/CV/actions/workflows/ci.yml/badge.svg)](https://github.com/yhordyarevalo/CV/actions/workflows/ci.yml)
![Angular](https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.186-000000?logo=threedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-green)](LICENSE)

Mi currículum como aplicación web: un **plano 3D en WebGL** cuyas zonas se levantan como bloques de una maqueta y, al lado, un **CV editorial** clásico, imprimible y bilingüe.

**🔗 En vivo: [yhordyarevalo.com](https://yhordyarevalo.com)**

![Plano 3D](docs/plano-3d.png)

<details>
<summary>Ver el CV editorial</summary>

![CV editorial](docs/cv-editorial.png)

</details>

## Tecnologías

| Capa | Herramientas |
| --- | --- |
| Front-end | Angular 22 (componentes standalone, signals, control flow `@if`/`@for`, rutas lazy, `OnPush`), TypeScript 6, CSS |
| Gráficos 3D | Three.js, WebGL, shader GLSL propio, texturas dibujadas con Canvas 2D |
| Build | Angular CLI con Vite/esbuild, fuentes autoalojadas con Fontsource |
| Calidad | Vitest + jsdom, GitHub Actions (tests y build en cada push) |
| Despliegue | Hosting estático en Hostinger con fallback SPA (`.htaccess`) |

## Qué hace

- **Plano 3D**: un tablero de arquitecto con cinco zonas (Sobre mí, Experiencia, Estudios, Proyectos, Contacto). Al pasar el ratón cada bloque se eleva; al hacer clic se abre su ficha.
- **CV editorial** en `/cv`: el mismo contenido en formato de lectura, con secciones numeradas, certificados en acordeón y el portfolio agrupado por tipo (full stack, front-end, back-end…).
- **Español / inglés** con un servicio de i18n basado en signals; el idioma se recuerda en `localStorage`.
- **Descargar PDF**: el botón abre todos los acordeones y lanza la impresión con estilos de impresión propios.
- **Certificados verificables**: cada certificación enlaza a su PDF.

## Arquitectura

```
src/app/
├── data/content.ts         # Todo el contenido del CV (es / en), tipado
├── i18n/i18n.service.ts    # Idioma activo con signals
├── blueprint/              # Vista 3D
│   ├── blueprint-scene.ts  #   escena Three.js: tablero, bloques, cámara, animaciones
│   ├── textures.ts         #   texturas pintadas con Canvas 2D
│   └── bp-text.ts          #   geometría de las zonas y textos del plano
└── classic/                # Vista CV editorial (/cv)
```

El contenido vive en un único archivo tipado (`content.ts`): las dos vistas leen de él, así que cambiar un dato lo actualiza en el 3D, en el CV y en el PDF a la vez.

## Ejecutar en local

Requiere Node.js 24.

```bash
npm ci
npm start              # http://localhost:4200
npm test               # tests con Vitest
npm run build          # build de producción en dist/
```

## Tests

Los tests (`*.spec.ts`) comprueban:

- que el contenido en español e inglés tiene las mismas secciones y que cada zona del plano 3D tiene la suya;
- que proyectos, certificados y contactos tienen enlaces válidos;
- el cambio de idioma (textos, `<html lang>` y `localStorage`);
- el renderizado del CV editorial y la agrupación del portfolio por tipo.

GitHub Actions los ejecuta en cada push y pull request, junto con el build de producción.

## Autor

**Yhordy Alejandro Arevalo** · Desarrollador Full Stack · DevOps en Azure
[yhordyarevalo.com](https://yhordyarevalo.com) · [LinkedIn](https://www.linkedin.com/in/yhordy-arevalo)

## Licencia

[MIT](LICENSE)
