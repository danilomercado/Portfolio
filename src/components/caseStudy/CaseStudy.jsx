import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";

// Ventana con el caso completo de un proyecto. Usa <dialog>: el navegador ya resuelve
// Escape, el foco y el bloqueo de lo de atrás. Los textos salen de proyects.json → <key>.case
const CaseStudy = ({ project, onClose }) => {
  const { t } = useTranslation("proyects");
  const dialog = useRef(null);
  const c = t(`${project.key}.case`, { returnObjects: true });

  useEffect(() => {
    const el = dialog.current;
    const html = document.documentElement;
    const prev = { overflow: html.style.overflow, padding: html.style.paddingRight };
    const scrollbar = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`;
    el.showModal();
    return () => {
      el.close();
      html.style.overflow = prev.overflow;
      html.style.paddingRight = prev.padding;
    };
  }, []);

  // Primero se cierra el <dialog> (así el foco vuelve al botón que lo abrió) y después se desmonta
  const close = () => {
    dialog.current.close();
    onClose();
  };

  return createPortal(
    <dialog
      ref={dialog}
      className="modal case"
      aria-labelledby="case-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="modal-panel">
        <div className="modal-bar">
          <div>
            <h2 id="case-title" className="display">{project.title}</h2>
            <p>{c.meta}</p>
          </div>
          <button type="button" className="modal-close" onClick={close}>
            {t("close")}
          </button>
        </div>

        <div className="case-body" tabIndex={0} role="region" aria-labelledby="case-title">
          <p className="lead">{c.intro}</p>
          {c.sections.map((s) => (
            <section key={s.title}>
              <h3 className="display">{s.title}</h3>
              {s.text && <p>{s.text}</p>}
              {s.items && (
                <ul>
                  {s.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <div className="case-shots">
            {project.shots.map((src, i) => (
              <figure key={src}>
                <img src={src} alt={c.shots[i]} loading="lazy" width="1400" height="788" />
                <figcaption>{c.shots[i]}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </dialog>,
    document.body,
  );
};

export default CaseStudy;
