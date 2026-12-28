import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { ESCENAS } from "./geometria";
import { reduceMovimiento, resorte } from "./movimiento";

// La "cámara" no existe: el cuarto es una imagen grande (el mundo) y acá se calcula cuánto
// moverla (translate) y agrandarla (scale) para encuadrar un objeto. Se usa transform porque
// lo resuelve la placa de video: cambiar left, top o width obligaría a recalcular la página
// en cada cuadro y se vería a los saltos.

const ZONA_POR_VISTA = { proyectos: "monitor", stack: "pc", sobremi: "cuadro", contacto: "microfono" };
const DURACION = 900; // un poco más que la transición de .mundo en el CSS
const entre = (minimo, valor, maximo) => Math.max(minimo, Math.min(maximo, valor));

export function useCamara(vista, escena, refs) {
  const mouse = useRef({ x: 0, y: 0 });
  const viajando = useRef(false);
  const vistaActual = useRef(vista);
  const seguir = useRef(null);

  const encuadrar = useCallback(
    (sinAnimar) => {
      const m = refs.mundo.current;
      if (!m) return;
      const v = vistaActual.current;
      const W = refs.cuarto.current.clientWidth;
      const H = refs.cuarto.current.clientHeight;
      const em = parseFloat(getComputedStyle(refs.cuarto.current).fontSize);
      const zona = ESCENAS[escena].zonas[ZONA_POR_VISTA[v]];
      const { w, h, x, y } =
        escena === "alta" ? mesaAlta(W, H, em, refs) : mesaAncha(W, H, em, refs, v === "mesa" ? mouse.current : null);
      m.style.width = `${w}px`;
      m.style.height = `${h}px`;
      m.classList.toggle("sin-animar", !!sinAnimar);
      const t = zona ? acercar(zona, { W, H, w, h, em, escena, v }) : { x, y, z: 1 };
      m.style.transform = `translate(${t.x}px, ${t.y}px) scale(${t.z})`;
    },
    [escena, refs],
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
    ro.observe(refs.barra.current);
    document.fonts.ready.then(() => encuadrar(true)); // el nombre se mide con su letra definitiva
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
    if (escena === "alta" || e.pointerType !== "mouse" || reduceMovimiento()) return;
    seguir.current?.ir(1 - (2 * e.clientX) / window.innerWidth, (2 * e.clientY) / window.innerHeight - 1);
  };
  const alSalirMouse = () => seguir.current?.ir(0, 0);
  return { alMoverMouse, alSalirMouse };
}

// Celular y tablet: los objetos ocupan todo el ancho, apoyados sobre la barra de abajo,
// y el nombre llena la pared que queda libre.
function mesaAlta(W, H, em, { barra, tituloAlto }) {
  const { proporcion, zonas } = ESCENAS.alta;
  const [izq, arriba, ancho, alto] = zonas.mesa.map((n) => n / 100);
  const gon = zonas.gon[1] / 100;
  const nav = 4.6 * em;
  const piso = H - barra.current.offsetHeight;
  const lugarMinimo = Math.max(9.5 * em, 0.28 * W); // para el nombre y la bajada, arriba de Gon
  const w = Math.ceil(
    Math.max(
      W,
      piso / proporcion,
      Math.min(
        W / ancho,
        (piso - nav) / (alto * proporcion),
        (piso - nav - lugarMinimo) / ((arriba + alto - gon) * proporcion),
      ),
    ),
  );
  const h = w * proporcion;
  const x = Math.round(entre(W - w, W / 2 - (izq + ancho / 2) * w, 0));
  const recorte = Math.min((1 - arriba - alto) * h, h - piso); // madera que se puede tapar con la barra

  const caja = tituloAlto.current;
  const [nombre, bajada] = caja.children;
  const aire = 0.8 * em;
  // el nombre va arriba del cuadro; "Mercado" solo, en su renglón, entra casi al doble que el nombre entero
  const sobreElCuadro = piso - h + recorte + arriba * h - nav - aire;
  caja.style.right = "";
  const enDos = Math.min(0.235 * W, (sobreElCuadro - bajada.offsetHeight) / 1.76);
  const enUno = Math.min(0.134 * W, (sobreElCuadro - bajada.offsetHeight) / 0.92);
  // en pantallas cortas ahí no entra grande: pasa a la izquierda del cuadro, arriba de Gon
  const margen = 1.1 * em;
  const derecha = W - (x + (zonas.cuadro[0] / 100) * w - margen);
  caja.style.right = `${derecha}px`;
  const sobreGon = piso - h + recorte + gon * h - nav - aire;
  const alLado = Math.min((W - derecha - margen) / 3.75, (sobreGon - bajada.offsetHeight) / 1.76);

  const cuerpo = Math.max(enDos, enUno, alLado);
  const corrido = cuerpo === alLado;
  if (!corrido) caja.style.right = "";
  caja.classList.toggle("en-dos", corrido || cuerpo === enDos);
  nombre.style.fontSize = `${cuerpo}px`;
  const libre = corrido ? sobreGon : sobreElCuadro;
  const sobra = Math.max(0, libre - caja.offsetHeight);
  // si sobra pared, se muestra más mesa; lo que quede se reparte arriba y abajo del nombre
  const y = piso - h + recorte - Math.min(recorte, sobra * 0.6);
  caja.style.top = `${nav + (sobra - (piso - h + recorte - y)) / 2}px`;
  return { w, h, x, y };
}

// Compu: la mesa completa. En ventanas bajas se aleja y aparecen los costados del cuarto.
function mesaAncha(W, H, em, { titulo }, mouse) {
  const { gon, monitor } = ESCENAS.ancha.zonas;
  const nav = 5 * em;
  const w = Math.ceil(Math.max(Math.min(W * 1.012, (((H - nav) / 0.605) * 4) / 3), W / 1.56, (H * 4) / 3 / 2.4));
  const h = w * ESCENAS.ancha.proporcion;
  const baja = entre(0, nav + 6 - ((gon[1] / 100) * h - (h - H)), 0.055 * h);
  const margen = Math.max(w - W, 0) / 2 || (w * 1.56 > W ? 8 : 0);
  const { x: mx, y: my } = mouse || { x: 0, y: 0 };

  // el nombre va en la pared, entre Gon y el cuadro, y se achica si la ventana es baja
  const [nombre, bajada] = titulo.current.children;
  const texto = Math.max(14, 0.0152 * w);
  const pie = (monitor[1] / 100) * h - 0.017 * w;
  const renglones = texto * 26 > 0.42 * w ? 2 : 1; // en un celular acostado no entra en uno
  const alto = texto * 1.2 * renglones;
  const cuerpo = Math.min(0.0665 * w, (pie - alto - texto * 0.5 - (nav + h - H - baja)) / 0.9);
  nombre.style.fontSize = `${cuerpo}px`;
  nombre.style.top = `${pie - alto - texto * 0.5 - cuerpo * 0.88}px`;
  bajada.style.fontSize = `${texto}px`;
  bajada.style.top = `${pie - alto}px`;
  return { w, h, x: Math.round(-(w - W) / 2 + mx * Math.min(margen, 12)), y: H - h + baja - my * Math.min(5, baja) };
}

// Encuadra una zona en el lugar que deja libre el panel: a la izquierda en la compu, arriba en el celular.
function acercar(zona, { W, H, w, h, em, escena, v }) {
  const alta = escena === "alta";
  const costado = alta ? 0 : 0.29 * w; // pared de más a cada lado de la imagen
  const A = W - (alta ? 0 : entre(27 * em, 0.37 * W, 44 * em));
  const B = alta ? H * 0.4 + 14 : H;
  const arriba = (alta ? 1.2 : 4.6) * em;
  const [rx, ry, rw, rh] = [(zona[0] / 100) * w, (zona[1] / 100) * h, (zona[2] / 100) * w, (zona[3] / 100) * h];
  let z = Math.min((A * (alta ? 0.92 : 0.88)) / rw, ((B - arriba) * 0.9) / rh, v === "sobremi" ? 5 : 4);
  z = Math.max(z, A / (w + 2 * costado), alta ? 0 : B / h);
  const x = A / 2 - (rx + rw / 2) * z;
  const y = arriba + (B - arriba) / 2 - (ry + rh / 2) * z;
  // que nunca se vea el borde de la imagen
  return { z, x: entre(A - (w + costado) * z, x, costado * z), y: Math.max(B - h * z, y) };
}
