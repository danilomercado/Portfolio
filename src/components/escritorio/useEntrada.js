import { useEffect } from "react";
import { ESCENAS } from "./geometria";
import { reduceMovimiento } from "./movimiento";

const MINIMO = 900; // si todo estaba en caché, igual se alcanza a ver el logo
const PACIENCIA = 9000; // con mala conexión, desde acá alcanza con que esté el cuarto
const MAXIMO = 25000; // y nunca se espera más que esto
const PRENDER = 260; // el velador del logo se prende y recién después se abre la luz
const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

// Entrada: el cuarto está a oscuras (#entrada, en index.html) hasta que bajaron las imágenes que
// se van a ver. Ahí la luz se abre desde el velador si es de noche, o desde la ventana si es de día.
export function useEntrada(mundo, escena, noche) {
  useEffect(() => {
    const entrada = document.getElementById("entrada");
    if (!entrada || entrada.dataset.usada) return;
    entrada.dataset.usada = "si"; // corre una sola vez, aunque después cambien la luz o la pantalla

    const otraLuz = noche ? ".de-dia" : ".de-noche";
    const imagenes = [...mundo.current.querySelectorAll("img")].filter(
      (i) => !i.closest(otraLuz) && !i.closest(".objeto"),
    );
    let listas = 0;
    const bajadas = imagenes.map((i) =>
      i
        .decode()
        .catch(() => {}) // si una falla, no traba a las demás
        .then(() => entrada.style.setProperty("--carga", ++listas / imagenes.length)),
    );

    const cuartoListo = bajadas[imagenes.findIndex((i) => i.classList.contains("render"))];

    const abrir = async () => {
      await Promise.race([
        Promise.all([...bajadas, document.fonts.ready, esperar(MINIMO)]),
        Promise.all([cuartoListo, esperar(PACIENCIA)]),
        esperar(MAXIMO),
      ]);
      const cuarto = mundo.current?.getBoundingClientRect();
      if (!cuarto) return entrada.remove();
      const [izq, arriba, ancho, alto] = ESCENAS[escena].objetos[noche ? "lampara" : "cuadro"];
      const x = cuarto.left + ((izq + ancho / 2) / 100) * cuarto.width;
      const y = cuarto.top + ((arriba + alto / 2) / 100) * cuarto.height;
      // hasta la esquina más lejana, contando el borde difuminado
      const lejos = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      entrada.style.setProperty("--x", `${x}px`);
      entrada.style.setProperty("--y", `${y}px`);
      entrada.style.setProperty("--hasta", `${lejos / 0.62}px`);
      entrada.classList.add("lista");
      await esperar(PRENDER);
      entrada.classList.add("abierta");
      if (!reduceMovimiento())
        mundo.current?.parentElement.animate([{ transform: "scale(1.06)" }, { transform: "none" }], {
          duration: 1500,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
        });
      await esperar(1300);
      entrada.remove();
    };
    abrir();
    // solo al montar: escena y luz son las del momento en que se abrió la página
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
