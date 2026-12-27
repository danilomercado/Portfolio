# Portfolio

Mi portfolio es mi escritorio. Es un render hecho en Blender, y cada objeto abre una sección.

React 19, Vite e i18next. En español e inglés.

```bash
npm install
npm run dev
npm run build
```

## Dónde está cada cosa

Todo vive en `src/components/escritorio`.

| Archivo | Qué hace |
| --- | --- |
| `Escritorio.jsx` | El estado: qué sección se mira, si es de día o de noche, qué proyecto está elegido |
| `Mesa.jsx` | La imagen del cuarto y los objetos que se tocan |
| `useCamara.js` | Calcula cuánto mover y agrandar la imagen para acercarse a un objeto |
| `Panel.jsx` y `CvModal.jsx` | Las secciones y el CV |
| `proyectos.js` y `tecnologias.js` | Los datos |
| `geometria.js` | Dónde cae cada objeto en la imagen, en porcentajes |

Los textos están en `public/locales/es/escritorio.json` y `public/locales/en/escritorio.json`. Las imágenes, en `public/escritorio`.

## Sumar un proyecto

1. Guardar la captura en `public/escritorio`.
2. Agregarlo a `PROYECTOS` en `proyectos.js`.
3. Escribir sus textos en los dos idiomas, con el mismo `id`.

## Compu y celular

Hay dos renders del mismo cuarto. En pantallas anchas los objetos van uno al lado del otro. En celular y tablet parados están acomodados en profundidad, para que se vean grandes. `ESCENAS`, en `geometria.js`, tiene las medidas de las dos.

## Si cambia el render

Los porcentajes de `geometria.js` salen de la imagen. Si un objeto se mueve de lugar, hay que actualizarlos.
