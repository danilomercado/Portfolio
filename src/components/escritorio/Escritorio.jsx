import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import "@fontsource-variable/gabarito";
import "@fontsource-variable/albert-sans";
import "./escritorio.css";
import Mesa from "./Mesa";
import Panel from "./Panel";
import CvModal from "./CvModal";
import Logo from "./Logo";
import { reduceMovimiento } from "./movimiento";
import { PROYECTOS, siguienteProyecto } from "./proyectos";
import { useCamara } from "./useCamara";

const SECCIONES = ["proyectos", "stack", "sobremi", "contacto"];
// celular y tablet parados usan otra composición de la misma mesa
const pantallaAlta = window.matchMedia("(max-aspect-ratio: 4/5)");
const alCambiarPantalla = (avisar) => {
  pantallaAlta.addEventListener("change", avisar);
  return () => pantallaAlta.removeEventListener("change", avisar);
};
const useEscena = () => (useSyncExternalStore(alCambiarPantalla, () => pantallaAlta.matches) ? "alta" : "ancha");

const esDeNoche = () => {
  const hora = new Date().getHours();
  return hora >= 20 || hora < 7;
};

// Todo el portfolio es una sola pantalla. "vista" dice qué se está mirando:
// "mesa" es el escritorio completo y las demás abren su panel.
export default function Escritorio() {
  const { t, i18n } = useTranslation("escritorio");
  const escena = useEscena();
  const [vista, setVista] = useState("mesa");
  const [noche, setNoche] = useState(esDeNoche);
  const [proyecto, setProyecto] = useState(PROYECTOS[0].id);
  const [tecnologia, setTecnologia] = useState("react");
  const [resaltado, setResaltado] = useState("");
  const [cvAbierto, setCvAbierto] = useState(false);
  const [entrada, setEntrada] = useState("a oscuras"); // después "menu" y, al final, null. "apagando": cambia la luz

  const cuarto = useRef(null);
  const mundo = useRef(null);
  const titulo = useRef(null);
  const tituloAlto = useRef(null);
  const barra = useRef(null);
  const cuerpoPanel = useRef(null);
  const volverA = useRef(null); // botón que abrió la sección, para devolverle el foco
  const refs = useMemo(() => ({ cuarto, mundo, titulo, tituloAlto, barra }), []);
  const { alMoverMouse, alSalirMouse } = useCamara(vista, escena, refs);

  const irA = useCallback(
    (nueva) => {
      if (vista === "mesa" && nueva !== "mesa") volverA.current = document.activeElement;
      setResaltado("");
      setVista(nueva);
    },
    [vista],
  );
  const verProyecto = (id) => {
    setProyecto(id);
    irA("proyectos");
  };

  // el foco acompaña: entra al panel al abrir y vuelve al botón al cerrar
  useEffect(() => {
    if (vista === "mesa") volverA.current?.focus({ preventScroll: true });
    else {
      cuerpoPanel.current.scrollTop = 0;
      cuerpoPanel.current.focus({ preventScroll: true });
    }
  }, [vista]);

  // sobre la mesa, las capturas del monitor van pasando solas
  useEffect(() => {
    if (vista !== "mesa" || reduceMovimiento()) return;
    const id = setInterval(() => !document.hidden && setProyecto((p) => siguienteProyecto(p)), 4200);
    return () => clearInterval(id);
  }, [vista]);

  const alTocarTecla = (e) => {
    if (cvAbierto) return;
    if (e.key === "Escape") irA("mesa");
    if (vista === "proyectos" && e.key === "ArrowRight") setProyecto((p) => siguienteProyecto(p));
    if (vista === "proyectos" && e.key === "ArrowLeft") setProyecto((p) => siguienteProyecto(p, -1));
  };
  // sobre la mesa se apaga todo y se prende la otra luz; si no se la ve, cambia de una
  const cambiarLuz = () => {
    if (entrada) return;
    if (vista !== "mesa" || reduceMovimiento()) setNoche((n) => !n);
    else setEntrada("apagando");
  };
  const apagado = () => {
    setNoche((n) => !n);
    setEntrada("a oscuras");
  };
  const otroIdioma = i18n.language.startsWith("en") ? "es" : "en";
  const cambiarIdioma = () => {
    localStorage.setItem("idioma", otroIdioma);
    i18n.changeLanguage(otroIdioma);
  };

  const clases = [
    "pagina",
    escena === "alta" && "alta",
    noche && "noche",
    (entrada === "a oscuras" || entrada === "apagando") && "a-oscuras",
    vista !== "mesa" && "cerca",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={clases} data-v={vista} onKeyDown={alTocarTecla}>
      <main inert={cvAbierto}>
        <div className="cuarto" ref={cuarto} onPointerMove={alMoverMouse} onPointerLeave={alSalirMouse}>
          <Mesa
            escena={escena}
            refs={refs}
            noche={noche}
            proyecto={proyecto}
            tecnologia={tecnologia}
            resaltado={resaltado}
            entrada={entrada}
            alCambiarEntrada={setEntrada}
            alTocar={{
              seccion: irA,
              proyecto: verProyecto,
              otroProyecto: () => setProyecto((p) => siguienteProyecto(p)),
              tecnologia: setTecnologia,
              luz: cambiarLuz,
              apagado,
              cv: () => setCvAbierto(true),
            }}
          />
        </div>

        <div className="titulo-alto" ref={tituloAlto}>
          <div className="nombre" role="heading" aria-level="1">
            <span>Danilo</span> <span>Mercado</span>
          </div>
          <p>{t("bajada")}</p>
        </div>

        <nav className="nav" aria-label={t("principal")}>
          <button className="nav-boton logo" type="button" aria-label={t("volver")} onClick={() => irA("mesa")}>
            <Logo />
          </button>
          {SECCIONES.map((s) => (
            <button
              key={s}
              className="nav-boton solo-ancho"
              type="button"
              onClick={() => irA(s)}
              onMouseEnter={() => setResaltado(s)}
              onMouseLeave={() => setResaltado("")}
            >
              {t(`secciones.${s}`)}
            </button>
          ))}
          <button className="nav-boton" type="button" onClick={cambiarLuz}>
            {t(noche ? "verDeDia" : "verDeNoche")}
          </button>
          <button className="nav-boton" type="button" aria-label={t("cambiarIdioma")} onClick={cambiarIdioma}>
            {otroIdioma.toUpperCase()}
          </button>
          <button className="boton" type="button" onClick={() => setCvAbierto(true)}>
            {t("verCv")}
          </button>
        </nav>

        <div className="barra" ref={barra}>
          {SECCIONES.map((s) => (
            <button key={s} type="button" onClick={() => irA(s)}>
              {t(`secciones.${s}`)}
            </button>
          ))}
        </div>

        <Panel
          ref={cuerpoPanel}
          vista={vista}
          secciones={SECCIONES}
          proyecto={proyecto}
          tecnologia={tecnologia}
          irA={irA}
          elegirProyecto={setProyecto}
          verProyecto={verProyecto}
          elegirTecnologia={setTecnologia}
          abrirCv={() => setCvAbierto(true)}
        />
      </main>
      <CvModal abierto={cvAbierto} cerrar={() => setCvAbierto(false)} />
    </div>
  );
}
