import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
const esDeNoche = () => {
  const hora = new Date().getHours();
  return hora >= 20 || hora < 7;
};

// Todo el portfolio es una sola pantalla. "vista" dice qué se está mirando:
// "mesa" es el escritorio completo y las demás abren su panel.
export default function Escritorio() {
  const { t, i18n } = useTranslation("escritorio");
  const [vista, setVista] = useState("mesa");
  const [noche, setNoche] = useState(esDeNoche);
  const [proyecto, setProyecto] = useState(PROYECTOS[0].id);
  const [tecnologia, setTecnologia] = useState("react");
  const [resaltado, setResaltado] = useState("");
  const [cvAbierto, setCvAbierto] = useState(false);

  const cuarto = useRef(null);
  const mundo = useRef(null);
  const titulo = useRef(null);
  const tituloAlto = useRef(null);
  const indice = useRef(null);
  const cuerpoPanel = useRef(null);
  const volverA = useRef(null); // botón que abrió la sección, para devolverle el foco
  const refs = useMemo(() => ({ cuarto, mundo, titulo, tituloAlto, indice }), []);
  const { alMoverMouse, alSalirMouse } = useCamara(vista, refs);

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
  const otroIdioma = i18n.language.startsWith("en") ? "es" : "en";
  const cambiarIdioma = () => {
    localStorage.setItem("idioma", otroIdioma);
    i18n.changeLanguage(otroIdioma);
  };

  const clases = ["pagina", noche && "noche", vista !== "mesa" && "cerca"].filter(Boolean).join(" ");
  return (
    <div className={clases} data-v={vista} onKeyDown={alTocarTecla}>
      <main inert={cvAbierto}>
        <div className="cuarto" ref={cuarto} onPointerMove={alMoverMouse} onPointerLeave={alSalirMouse}>
          <Mesa
            refs={refs}
            noche={noche}
            proyecto={proyecto}
            tecnologia={tecnologia}
            resaltado={resaltado}
            alTocar={{
              seccion: irA,
              proyecto: verProyecto,
              otroProyecto: () => setProyecto((p) => siguienteProyecto(p)),
              tecnologia: setTecnologia,
              luz: () => setNoche((n) => !n),
              cv: () => setCvAbierto(true),
            }}
          />
        </div>

        <div className="titulo-alto" ref={tituloAlto}>
          <div className="nombre" role="heading" aria-level="1">
            Danilo Mercado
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
          <button className="nav-boton" type="button" onClick={() => setNoche((n) => !n)}>
            {t(noche ? "verDeDia" : "verDeNoche")}
          </button>
          <button className="nav-boton" type="button" aria-label={t("cambiarIdioma")} onClick={cambiarIdioma}>
            {otroIdioma.toUpperCase()}
          </button>
          <button className="boton" type="button" onClick={() => setCvAbierto(true)}>
            {t("verCv")}
          </button>
        </nav>

        <div className="indice" ref={indice}>
          {SECCIONES.map((s) => (
            <button key={s} type="button" onClick={() => irA(s)}>
              <b>{t(`secciones.${s}`)}</b>
              <span>{t(`indice.${s}`)}</span>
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
