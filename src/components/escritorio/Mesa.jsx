import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Entrada from "./Entrada";
import { ESCENAS, caja } from "./geometria";
import { PROYECTOS } from "./proyectos";
import { TECNOLOGIAS } from "./tecnologias";

const img = (nombre) => `/escritorio/${nombre}.webp`;
// objeto que se marca al pasar por cada sección del menú
const OBJETO_DE = { proyectos: "monitor", stack: "pc", sobremi: "cuadro", contacto: "microfono" };

// La imagen del cuarto y, encima, lo que se toca. Hay una imagen de día y otra de noche:
// la de noche está siempre arriba y al prender el velador solo cambia su opacidad.
export default function Mesa({
  escena,
  refs,
  noche,
  proyecto,
  tecnologia,
  resaltado,
  entrada,
  alCambiarEntrada,
  alTocar,
}) {
  const { t } = useTranslation("escritorio");
  const alta = escena === "alta";
  const { objetos: lugar, zonas, puntos } = ESCENAS[escena];
  const calidad = useImagenGrande(!alta) ? "-4k" : "";

  // la luz que no se está viendo baja al final
  const prioridad = (luz, normal = "auto") => ((luz === "noche") === noche ? normal : "low");

  const objetos = [
    { id: "cuadro", rotulo: t("secciones.sobremi"), tocar: () => alTocar.seccion("sobremi") },
    { id: "lampara", rotulo: t(noche ? "apagarVelador" : "prenderVelador"), tocar: alTocar.luz },
    { id: "vertical", rotulo: t("verCv"), tocar: alTocar.cv, rotuloAbajo: true },
    {
      id: "monitor",
      rotulo: t("secciones.proyectos"),
      tocar: () => alTocar.seccion("proyectos"),
      rotuloAbajo: true,
    },
    { id: "pc", rotulo: t("secciones.stack"), tocar: () => alTocar.seccion("stack") },
    { id: "microfono", rotulo: t("secciones.contacto"), tocar: () => alTocar.seccion("contacto") },
    { id: "mate", rotulo: t("secciones.sobremi"), tocar: () => alTocar.seccion("sobremi") },
    { id: "teclado", rotulo: t("escribime"), tocar: () => alTocar.seccion("contacto") },
    { id: "mouse", rotulo: t("otroProyecto"), tocar: alTocar.otroProyecto },
    { id: "gon", rotulo: t("munecos"), tocar: () => alTocar.proyecto("yumetrack") },
    { id: "killua", rotulo: t("munecos"), tocar: () => alTocar.proyecto("yumetrack") },
  ];

  return (
    <div className="mundo sin-animar" ref={refs.mundo}>
      {["dia", "noche"].map((luz) => (
        <div key={luz} className={`de-${luz}`}>
          {!alta && (
            <>
              <img
                className="arriba"
                src={img(`arriba-${luz}`)}
                alt=""
                fetchPriority={prioridad(luz)}
                draggable="false"
              />
              <img
                className="costado"
                src={img(`costado-izq-${luz}`)}
                alt=""
                fetchPriority={prioridad(luz)}
                draggable="false"
              />
              <img
                className="costado derecho"
                src={img(`costado-der-${luz}`)}
                alt=""
                fetchPriority={prioridad(luz)}
                draggable="false"
              />
            </>
          )}
          <img
            className="render"
            src={img(alta ? `alto-${luz}` : `cuarto-${luz}${calidad}`)}
            alt={luz === "dia" ? t("altMesa") : ""}
            fetchPriority={prioridad(luz, "high")}
            draggable="false"
          />
          <img
            style={caja(lugar.cuadroDeCerca)}
            src={img(alta ? `alto-cuadro-${luz}` : `cuadro-${luz}`)}
            alt=""
            fetchPriority={prioridad(luz)}
            draggable="false"
          />
          {alta && (
            <img
              style={caja(lugar.pcDeCerca)}
              src={img(`alto-pc-${luz}`)}
              alt=""
              fetchPriority={prioridad(luz)}
              draggable="false"
            />
          )}
          {alta && (
            <img
              style={caja(lugar.cvDeCerca)}
              src={img(`alto-${t("imagenCv")}-${luz}`)}
              alt=""
              fetchPriority={prioridad(luz)}
              draggable="false"
            />
          )}
        </div>
      ))}

      {!alta && (
        <>
          <div className="titulo" ref={refs.titulo}>
            <h1>Danilo Mercado</h1>
            <p>{t("bajada")}</p>
          </div>
          <div className="pantalla" style={caja(zonas.pantallaVertical)}>
            <img src={img(t("imagenCv"))} alt="" data-on="true" draggable="false" />
          </div>
        </>
      )}
      <div className="pantalla" style={caja(zonas.pantalla)}>
        {PROYECTOS.map((p) => (
          <img key={p.id} src={p.imagen} alt="" data-on={p.id === proyecto} draggable="false" />
        ))}
      </div>

      {/* recortes de los muñequitos, para que queden delante del nombre y de la pantalla */}
      {!alta &&
        ["dia", "noche"].map((luz) => (
          <div key={luz} className={`figuras de-${luz}`}>
            <img style={caja(lugar.gon)} src={img(`gon-${luz}`)} alt="" draggable="false" />
            <img style={caja(lugar.killua)} src={img(`killua-${luz}`)} alt="" draggable="false" />
          </div>
        ))}

      {objetos.map(({ id, rotulo, tocar, rotuloAbajo }) => (
        <button
          key={id}
          type="button"
          className={`objeto ${rotuloAbajo && !alta ? "rotulo-abajo" : ""}`}
          style={{ ...caja(lugar[id]), "--py": `${puntos[id]?.[1]}%`, zIndex: puntos[id] ? 1 : 3 }}
          data-h={OBJETO_DE[resaltado] === id}
          aria-label={rotulo}
          onClick={tocar}
        >
          {!alta && <img src={img(`borde-${id}`)} alt="" fetchPriority="low" draggable="false" />}
          {puntos[id] && <i style={{ left: `${puntos[id][0]}%`, top: `${puntos[id][1]}%` }} />}
          <span aria-hidden="true">{rotulo}</span>
        </button>
      ))}

      <div className="calcos" style={caja(zonas.calcos)}>
        {Object.entries(TECNOLOGIAS).map(([id, { nombre, x, y, ancho }]) => (
          <button
            key={id}
            type="button"
            className="sticker"
            style={{ left: `${x}%`, top: `${y}%`, width: `${ancho}%` }}
            title={nombre}
            aria-label={nombre}
            aria-pressed={id === tecnologia}
            onClick={() => alTocar.tecnologia(id)}
          />
        ))}
      </div>

      {entrada && (
        <Entrada
          escena={escena}
          noche={entrada === "apagando" ? !noche : noche}
          esCambio={entrada === "apagando"}
          mundo={refs.mundo}
          alApagar={alTocar.apagado}
          alMostrarMenu={() => alCambiarEntrada("menu")}
          alTerminar={() => alCambiarEntrada(null)}
        />
      )}
    </div>
  );
}

// Primero se muestra la imagen liviana. La de 4K se baja después y recién se usa cuando ya
// está lista, para que los acercamientos se vean nítidos sin demorar la entrada.
function useImagenGrande(hacerlo) {
  const [lista, setLista] = useState(false);
  useEffect(() => {
    if (!hacerlo) return;
    const id = setTimeout(() => {
      const bajar = (nombre) => {
        const i = new Image();
        i.fetchPriority = "low";
        i.src = img(nombre);
        return i.decode();
      };
      Promise.all([bajar("cuarto-dia-4k"), bajar("cuarto-noche-4k")]).then(
        () => setLista(true),
        () => {}, // si falla, queda la liviana
      );
    }, 1600);
    return () => clearTimeout(id);
  }, [hacerlo]);
  return lista;
}
