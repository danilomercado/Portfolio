import { useEffect, useRef, useState } from "react";
import { ESCENAS } from "./geometria";
import { reduceMovimiento } from "./movimiento";

// La entrada son renders del mismo cuarto con distintas luces apagadas, apilados sobre la página.
// El de arriba es el cuarto a oscuras. Cada uno se va y deja ver el siguiente, que tiene una luz más,
// hasta que queda la página. Como la luz ya viene calculada en cada imagen, se ve real.
// La misma secuencia sirve para pasar de día a noche: primero se apaga todo (alApagar cambia la página
// detrás de lo oscuro) y después se prende la otra luz.
const PASOS = {
  // [imagen, cuándo empieza a irse, cuánto tarda, cómo se va]
  noche: [
    // el velador titila antes de quedar prendido
    ["oscuro", 0, 640, [1, 0.35, 0.92, 0.88, 0.2, 0.5, 0.12, 0], "linear"],
    ["velador", 1000, 650, [1, 0], "cubic-bezier(0.23, 1, 0.32, 1)"],
    ["pc", 1650, 600, [1, 0], "cubic-bezier(0.23, 1, 0.32, 1)"],
  ],
  dia: [
    ["oscuro", 0, 1100, [1, 0], "cubic-bezier(0.45, 0, 0.4, 1)"],
    ["sol", 750, 1150, [1, 0], "cubic-bezier(0.45, 0, 0.4, 1)"],
    ["manana", 1750, 600, [1, 0], "cubic-bezier(0.23, 1, 0.32, 1)"],
  ],
};
const MENU = 1850; // cuando se prenden los monitores aparecen el menú y el nombre
const APAGAR = 380;
const RITMO_CAMBIO = 1.35; // al cambiar la luz va más rápido que al entrar
const A_OSCURAS = 950; // lo mínimo que se ve el cuarto apagado
const PACIENCIA = 9000; // con mala conexión, desde acá alcanza con que esté el cuarto
const MAXIMO = 25000; // y nunca se espera más que esto
const ruta = (escena, nombre) => `/escritorio/entrada-${escena}-${nombre}.webp`;
const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));
// decode() avisa cuando la imagen está lista para dibujarse. Si una falla, no traba a las demás.
const lista = (img) => img.decode().catch(() => {});

export default function Entrada({ escena, noche: luzPedida, esCambio, mundo, alApagar, alMostrarMenu, alTerminar }) {
  const capas = useRef(null);
  const animaciones = useRef([]);
  const [noche] = useState(luzPedida);
  const [cambio] = useState(esCambio);
  const pasos = PASOS[noche ? "noche" : "dia"];
  const [izq, arriba, ancho, alto] = ESCENAS[escena].zonas.monitor;

  useEffect(() => {
    let sigue = true;
    const cuarto = mundo.current.parentElement;
    const imagenes = [...capas.current.querySelectorAll("img")].reverse(); // la de arriba primero
    const quieto = reduceMovimiento();
    if (!quieto && !cambio) cuarto.style.transform = "scale(1.1)";

    const correr = async () => {
      await Promise.race([
        cambio ? Promise.all(imagenes.map(lista)) : lista(imagenes[0]),
        esperar(cambio ? 2500 : PACIENCIA),
      ]);
      if (!sigue) return;
      const telon = document.getElementById("telon");
      if (telon) telon.style.opacity = 0;
      if (cambio) {
        await capas.current.animate({ opacity: [0, 1] }, { duration: APAGAR, easing: "ease-out", fill: "both" })
          .finished;
        if (!sigue) return;
        alApagar();
      }

      const otraLuz = noche ? ".de-dia" : ".de-noche";
      const pagina = [...mundo.current.querySelectorAll("img")].filter(
        (i) => !i.closest(otraLuz) && !i.closest(".objeto"),
      );
      const elCuarto = lista(pagina.find((i) => i.classList.contains("render")));
      await Promise.race([
        Promise.all([...pagina.map(lista), document.fonts.ready, esperar(cambio ? 200 : A_OSCURAS)]),
        Promise.all([elCuarto, esperar(PACIENCIA)]),
        esperar(MAXIMO),
      ]);
      if (!sigue) return;
      telon?.remove();

      const animar = (nodo, cuadros, opciones) => {
        const a = nodo.animate(cuadros, { fill: "both", ...opciones });
        if (cambio) a.updatePlaybackRate(RITMO_CAMBIO);
        animaciones.current.push(a);
        return a.finished.catch(() => {});
      };
      if (quieto) {
        alMostrarMenu();
        await animar(capas.current, { opacity: [1, 0] }, { duration: 500, easing: "ease" });
      } else {
        capas.current.classList.add("prendiendo");
        if (!cambio) {
          cuarto.style.transform = "";
          cuarto.animate(
            { transform: ["scale(1.1)", "none"] },
            { duration: 3000, easing: "cubic-bezier(0.3, 0, 0.1, 1)" },
          );
        }
        animar(capas.current, {}, { duration: MENU }).then(() => sigue && alMostrarMenu());
        await Promise.all(
          pasos.map(([, delay, duration, opacity, easing], i) =>
            animar(imagenes[i], { opacity }, { delay, duration, easing }),
          ),
        );
      }
      if (!sigue) return;
      alTerminar();
      // deja listas las de la otra luz, por si después la cambian
      for (const [nombre] of PASOS[noche ? "dia" : "noche"]) new Image().src = ruta(escena, nombre);
    };
    correr();
    return () => {
      sigue = false;
      cuarto.style.transform = "";
    };
    // corre una sola vez, con la luz y la pantalla que había al abrir la página
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // si alguien está apurado, un toque la acelera
  const apurar = () => animaciones.current.forEach((a) => a.updatePlaybackRate(4));

  return (
    <div
      className="entrada"
      ref={capas}
      style={cambio ? { opacity: 0 } : undefined}
      onPointerDown={apurar}
      aria-hidden="true"
    >
      {[...pasos].reverse().map(([nombre]) => (
        <img key={nombre} src={ruta(escena, nombre)} alt="" draggable="false" />
      ))}
      <i style={{ left: `${izq + ancho * (escena === "alta" ? 1 : 0.946)}%`, top: `${arriba + alto * 0.982}%` }} />
    </div>
  );
}
