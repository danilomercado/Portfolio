import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { CV_PDF, MAIL } from "./contacto";

// El CV siempre está en la página, invisible, para poder animar también la salida.
export default function CvModal({ abierto, cerrar }) {
  const { t } = useTranslation("escritorio");
  const panel = useRef(null);
  const botonCerrar = useRef(null);
  const arrastre = useRef(null);
  const cv = t("cv", { returnObjects: true });

  // al abrir, el foco entra al modal; al cerrar, vuelve al botón que lo abrió
  useEffect(() => {
    if (!abierto) return;
    const antes = document.activeElement;
    const id = setTimeout(() => botonCerrar.current?.focus({ preventScroll: true }), 40);
    return () => {
      clearTimeout(id);
      setTimeout(() => antes?.focus({ preventScroll: true }), 0);
    };
  }, [abierto]);

  const alTocarTecla = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      cerrar();
    }
    if (e.key !== "Tab") return;
    // el Tab da vueltas adentro del modal
    const lista = [...panel.current.querySelectorAll('a, button, [tabindex="0"]')];
    const punta = e.shiftKey ? lista[0] : lista.at(-1);
    if (document.activeElement !== punta) return;
    e.preventDefault();
    (e.shiftKey ? lista.at(-1) : lista[0]).focus();
  };

  // en el celular se cierra arrastrando la cabecera: alcanza con un envión corto
  const agarrar = (e) => {
    if (arrastre.current || window.innerWidth > 640 || e.target.closest("a, button")) return;
    arrastre.current = { y: e.clientY, t: performance.now() };
    e.currentTarget.setPointerCapture(e.pointerId);
    panel.current.classList.add("arrastrando");
  };
  const arrastrar = (e) => {
    if (!arrastre.current) return;
    const d = e.clientY - arrastre.current.y;
    panel.current.style.setProperty("--y", `${d > 0 ? d : -Math.sqrt(-d) * 1.5}px`);
  };
  const soltar = (e) => {
    if (!arrastre.current) return;
    const d = e.clientY - arrastre.current.y;
    const velocidad = d / (performance.now() - arrastre.current.t);
    arrastre.current = null;
    panel.current.classList.remove("arrastrando");
    panel.current.style.removeProperty("--y");
    if (d > 140 || (d > 12 && velocidad > 0.11)) cerrar();
  };

  return (
    <div className="cv" data-on={abierto} role="dialog" aria-modal="true" aria-label={cv.titulo} onKeyDown={alTocarTecla}>
      <button className="cv-fondo" type="button" tabIndex={-1} aria-label={t("cerrar")} onClick={cerrar} />
      <div className="cv-panel" ref={panel}>
        <div
          className="cv-cabecera"
          onPointerDown={agarrar}
          onPointerMove={arrastrar}
          onPointerUp={soltar}
          onPointerCancel={soltar}
        >
          <span className="cv-manija" aria-hidden="true" />
          <h2>{cv.titulo}</h2>
          <a className="boton" href={CV_PDF} download>
            {cv.bajar}
          </a>
          <button className="boton" type="button" ref={botonCerrar} onClick={cerrar}>
            {t("cerrar")}
          </button>
        </div>
        <div className="cv-hoja" tabIndex={0} role="region" aria-label={cv.titulo}>
          <header>
            <p className="cv-nombre">Danilo Mercado</p>
            <p className="cv-puesto">{cv.puesto}</p>
            <p>
              Rosario. <a href={`mailto:${MAIL}`}>{MAIL}</a>
            </p>
          </header>
          <section>
            <h3>{cv.perfilTitulo}</h3>
            <p>{cv.perfil}</p>
          </section>
          <section className="cv-experiencia">
            <h3>{cv.experienciaTitulo}</h3>
            {cv.experiencia.map((e) => (
              <div key={e.puesto}>
                <h4>{e.puesto}</h4>
                <p>{e.fecha}</p>
                <ul>
                  {e.puntos.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
          <div className="cv-columnas">
            <section>
              <h3>{cv.habilidadesTitulo}</h3>
              <ul>
                {cv.habilidades.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3>{cv.educacionTitulo}</h3>
              <h4>{cv.titulacion}</h4>
              <p>{cv.universidad}</p>
              <p className="cv-idiomas">{cv.idiomas}</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
