import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GITHUB, LINKEDIN, MAIL } from "./contacto";
import { OTROS_PROYECTOS, PROYECTOS, siguienteProyecto } from "./proyectos";
import { GRUPOS, TECNOLOGIAS } from "./tecnologias";

const afuera = { target: "_blank", rel: "noopener noreferrer" };

export default function Panel({ ref, vista, secciones, irA, ...resto }) {
  const { t } = useTranslation("escritorio");
  return (
    <section className="panel" aria-label={vista === "mesa" ? undefined : t(`secciones.${vista}`)}>
      <div className="panel-cabecera">
        {secciones.map((s) => (
          <button key={s} className="nav-boton" type="button" aria-pressed={vista === s} onClick={() => irA(s)}>
            {t(`secciones.${s}`)}
          </button>
        ))}
        <button className="cerrar" type="button" aria-label={t("volver")} onClick={() => irA("mesa")}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="panel-cuerpo" ref={ref} tabIndex={-1}>
        {vista === "proyectos" && <Proyectos {...resto} />}
        {vista === "stack" && <Stack {...resto} />}
        {vista === "sobremi" && <SobreMi {...resto} />}
        {vista === "contacto" && <Contacto {...resto} />}
      </div>
    </section>
  );
}

const Lista = ({ puntos }) => (
  <ul className="lista">
    {puntos.map((p) => (
      <li key={p}>{p}</li>
    ))}
  </ul>
);

// Un proyecto puede tener "puntos" sueltos o, si hace muchas cosas, "secciones" con sus puntos.
function Proyectos({ proyecto, elegirProyecto }) {
  const { t } = useTranslation("escritorio");
  const { id, nombre, links } = PROYECTOS.find((p) => p.id === proyecto);
  const texto = t(`proyectos.${id}`, { returnObjects: true });
  return (
    <>
      <div className="opciones">
        {PROYECTOS.map((p) => (
          <button
            key={p.id}
            className="opcion"
            type="button"
            aria-pressed={p.id === id}
            onClick={() => elegirProyecto(p.id)}
          >
            {p.nombre}
          </button>
        ))}
      </div>
      {/* con key, React vuelve a crear el bloque y la animación de entrada corre en cada cambio */}
      <article className="entra" key={id}>
        <h2>{nombre}</h2>
        <p className="destacado">{texto.resumen}</p>
        {texto.nota && <p className="calificacion">{texto.nota}</p>}
        <p>{texto.detalle}</p>
        {texto.puntos && <Lista puntos={texto.puntos} />}
        {texto.secciones?.map((s) => (
          <div className="grupo" key={s.titulo}>
            <h3>{s.titulo}</h3>
            <Lista puntos={s.puntos} />
          </div>
        ))}
        <p>
          <b>{texto.stack}.</b>
          <br />
          {texto.contexto}.
        </p>
        <div className="fila">
          {links.map((l) => (
            <a key={l.url} className="boton" href={l.url} {...afuera}>
              {t(`links.${l.texto}`)}
            </a>
          ))}
          <button className="boton boton-suave" type="button" onClick={() => elegirProyecto(siguienteProyecto(id))}>
            {t("siguiente")}
          </button>
        </div>
      </article>
      <div className="bloque">
        <h3>{t("tambienHice")}</h3>
        {OTROS_PROYECTOS.map((p) => (
          <p key={p.id}>
            <a href={p.url} {...afuera}>
              <b>{p.nombre}</b>
            </a>
            : {t(`otros.${p.id}`)}
          </p>
        ))}
      </div>
    </>
  );
}

function Stack({ tecnologia, elegirTecnologia, verProyecto }) {
  const { t } = useTranslation("escritorio");
  const elegida = TECNOLOGIAS[tecnologia];
  return (
    <>
      <h2>{t("stackTitulo")}</h2>
      <p>{t("stackAyuda")}</p>
      <div className="uso" aria-live="polite">
        <div className="entra" key={tecnologia}>
          <h3>{elegida.nombre}</h3>
          <p>{t(`tecnologias.${tecnologia}`)}</p>
          <div className="opciones">
            {elegida.proyectos.map((id) => (
              <button key={id} className="opcion" type="button" onClick={() => verProyecto(id)}>
                {PROYECTOS.find((p) => p.id === id).nombre}
              </button>
            ))}
          </div>
        </div>
      </div>
      {GRUPOS.map((g) => (
        <div className="grupo" key={g.id}>
          <h3>{t(`grupos.${g.id}.titulo`)}</h3>
          <div className="opciones">
            {g.tecnologias.map((id) => (
              <button
                key={id}
                className="opcion opcion-icono"
                type="button"
                aria-pressed={id === tecnologia}
                onClick={() => elegirTecnologia(id)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={TECNOLOGIAS[id].icono} />
                </svg>
                {TECNOLOGIAS[id].nombre}
              </button>
            ))}
          </div>
          <p className="nota">{t(`grupos.${g.id}.nota`)}</p>
        </div>
      ))}
    </>
  );
}

function SobreMi({ abrirCv }) {
  const { t } = useTranslation("escritorio");
  return (
    <>
      <div className="entra">
        <h2>{t("sobremi.titulo")}</h2>
        <p>{t("sobremi.texto")}</p>
        <button className="boton" type="button" onClick={abrirCv}>
          {t("verCv")}
        </button>
      </div>
      {t("sobremi.experiencia", { returnObjects: true }).map((e) => (
        <div className="bloque" key={e.lugar}>
          <h3>{e.lugar}</h3>
          <p>
            <b>{e.puesto}</b> {e.texto}
          </p>
        </div>
      ))}
    </>
  );
}

function Contacto({ abrirCv }) {
  const { t } = useTranslation("escritorio");
  const [aviso, setAviso] = useState("copiar");
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(MAIL);
      setAviso("copiado");
    } catch {
      setAviso("copiarAMano"); // el navegador puede negar el permiso del portapapeles
    }
  };
  return (
    <>
      <div className="entra">
        <img className="foto" src="/escritorio/foto.webp" alt="Danilo Mercado" />
        <h2>{t("contacto.titulo")}</h2>
        <p>{t("contacto.texto")}</p>
        <a className="mail" href={`mailto:${MAIL}`}>
          {MAIL}
        </a>
        <div className="fila">
          <button className="boton" type="button" onClick={copiar}>
            <span aria-live="polite">{t(`contacto.${aviso}`)}</span>
          </button>
          <button className="boton boton-suave" type="button" onClick={abrirCv}>
            {t("verCv")}
          </button>
          <a className="boton boton-suave" href={LINKEDIN} {...afuera}>
            LinkedIn
          </a>
          <a className="boton boton-suave" href={GITHUB} {...afuera}>
            GitHub
          </a>
        </div>
      </div>
      <div className="bloque">
        <p>{t("contacto.disponibilidad")}</p>
      </div>
    </>
  );
}
