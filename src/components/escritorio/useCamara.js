import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { ZONAS } from "./geometria";
import { reduceMovimiento, resorte } from "./movimiento";

// La "cámara" no existe: el cuarto es una imagen grande (el mundo) y acá se calcula cuánto
// moverla (translate) y agrandarla (scale) para encuadrar un objeto. Se usa transform porque
// lo resuelve la placa de video: cambiar left, top o width obligaría a recalcular la página
// en cada cuadro y se vería a los saltos.

const ZONA_POR_VISTA = {
  proyectos: ZONAS.monitor,
  stack: ZONAS.pc,
  sobremi: ZONAS.cuadro,
  contacto: ZONAS.microfono,
};
const DURACION = 900; // un poco más que la transición de .mundo en el CSS

export function useCamara(vista, refs) {
  const mouse = useRef({ x: 0, y: 0 });
  const viajando = useRef(false);
  const vistaActual = useRef(vista);
  const seguir = useRef(null);

  const encuadrar = useCallback(
    (sinAnimar) => {
      const { cuarto, mundo, titulo, tituloAlto, indice } = refs;
      if (!cuarto.current || !mundo.current) return;
      const v = vistaActual.current;
      const W = cuarto.current.clientWidth;
      const H = cuarto.current.clientHeight;
      const vertical = W <= H; // celular y tablet parados
      const em = parseFloat(getComputedStyle(cuarto.current).fontSize);
      const nav = 5 * em;
      const altoMuneco = ZONAS.gon[1] / 100; // lo más alto de la mesa es Gon

      // 1. tamaño de la mesa
      let w, h, piso;
      if (vertical) {
        // misma mesa que en la compu, entera a lo ancho, apoyada sobre el índice
        piso = H - indice.current.offsetHeight;
        const altoTitulo = tituloAlto.current.offsetHeight;
        w = Math.ceil(Math.min(W, (piso - nav - altoTitulo) / (1 - altoMuneco + 0.03) / 0.75));
        h = w * 0.75;
        const libre = piso - h * (1 - altoMuneco) - altoTitulo - nav;
        tituloAlto.current.style.top = `${nav + Math.max(0, libre * 0.5)}px`;
      } else {
        // en ventanas bajas la mesa se aleja y aparecen los costados del cuarto
        piso = H;
        w = Math.ceil(Math.max(Math.min(W * 1.012, (((H - nav) / 0.605) * 4) / 3), W / 1.56, (H * 4) / 3 / 2.4));
        h = w * 0.75;
      }
      const baja = vertical ? 0 : Math.max(0, Math.min(0.055 * h, nav + 6 - (altoMuneco * h - (h - H))));
      const m = mundo.current;
      m.style.width = `${w}px`;
      m.style.height = `${h}px`;
      m.classList.toggle("sin-animar", !!sinAnimar);

      // 2. posición: la mesa completa, o cerca del objeto elegido
      let x, y;
      let z = 1;
      if (v === "mesa") {
        const margen = Math.max(w - W, 0) / 2 || (w * 1.56 > W ? 8 : 0);
        x = Math.round(-(w - W) / 2 + (vertical ? 0 : mouse.current.x * Math.min(margen, 12)));
        y = piso - h + baja - (vertical ? 0 : mouse.current.y * Math.min(5, baja));
        if (!vertical) acomodarTitulo(titulo.current, w, h, nav + h - H - baja);
      } else {
        const [zx, zy, zw, zh] = ZONA_POR_VISTA[v];
        const panel = vertical ? 0 : Math.max(27 * em, Math.min(44 * em, 0.37 * W));
        const A = W - panel; // lugar que deja libre el panel
        const B = vertical ? H * 0.4 + 14 : H;
        const arriba = (vertical ? 1.2 : 4.6) * em;
        const [rx, ry, rw, rh] = [(zx / 100) * w, (zy / 100) * h, (zw / 100) * w, (zh / 100) * h];
        z = Math.min((A * (vertical ? 0.92 : 0.88)) / rw, ((B - arriba) * 0.9) / rh, v === "sobremi" ? 5 : 4);
        z = Math.max(z, A / w / 1.56, vertical ? 0 : B / h);
        x = A / 2 - (rx + rw / 2) * z;
        y = arriba + (B - arriba) / 2 - (ry + rh / 2) * z;
        // que nunca se vea el borde de la imagen
        x = Math.min(0.29 * w * z, Math.max(A - 1.29 * w * z, x));
        y = Math.max(B - h * z, y);
      }
      m.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
    },
    [refs],
  );

  // al cambiar de sección la cámara viaja; mientras tanto ignora al mouse
  useLayoutEffect(() => {
    const primera = vistaActual.current === vista;
    vistaActual.current = vista;
    if (primera) return encuadrar(true);
    viajando.current = true;
    encuadrar(false);
    const t = setTimeout(() => (viajando.current = false), DURACION);
    return () => clearTimeout(t);
  }, [vista, encuadrar]);

  useEffect(() => {
    const ro = new ResizeObserver(() => encuadrar(true));
    ro.observe(refs.cuarto.current);
    ro.observe(refs.indice.current);
    seguir.current = resorte((x, y) => {
      mouse.current = { x, y };
      if (vistaActual.current === "mesa" && !viajando.current) encuadrar(true);
    });
    return () => {
      ro.disconnect();
      seguir.current.frenar();
    };
  }, [encuadrar, refs]);

  const alMoverMouse = (e) => {
    if (e.pointerType !== "mouse" || reduceMovimiento()) return;
    seguir.current?.ir(1 - (2 * e.clientX) / window.innerWidth, (2 * e.clientY) / window.innerHeight - 1);
  };
  const alSalirMouse = () => seguir.current?.ir(0, 0);
  return { alMoverMouse, alSalirMouse };
}

// el nombre va en la pared, entre Gon y el cuadro, y se achica si la ventana es baja
function acomodarTitulo(titulo, w, h, techo) {
  const [nombre, bajada] = titulo.children;
  const texto = Math.max(14, 0.0152 * w);
  const pie = (ZONAS.monitor[1] / 100) * h - 0.017 * w;
  const renglones = texto * 26 > 0.42 * w ? 2 : 1; // en un celular acostado no entra en uno
  const alto = texto * 1.2 * renglones;
  const cuerpo = Math.min(0.0665 * w, (pie - alto - texto * 0.5 - techo) / 0.9);
  nombre.style.fontSize = `${cuerpo}px`;
  nombre.style.top = `${pie - alto - texto * 0.5 - cuerpo * 0.88}px`;
  bajada.style.fontSize = `${texto}px`;
  bajada.style.top = `${pie - alto}px`;
}
