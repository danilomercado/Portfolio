import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { OBJETOS, ZONAS } from "./geometria";
import { PROYECTOS } from "./proyectos";
import { TECNOLOGIAS } from "./tecnologias";

const img = (nombre) => `/escritorio/${nombre}.webp`;
const caja = ([left, top, width, height]) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
});
// objeto que se marca al pasar por cada sección del menú
const OBJETO_DE = { proyectos: "monitor", stack: "pc", sobremi: "cuadro", contacto: "microfono" };

// La imagen del cuarto y, encima, lo que se toca. Hay una imagen de día y otra de noche:
// la de noche está siempre arriba y al prender el velador solo cambia su opacidad.
export default function Mesa({ refs, noche, proyecto, tecnologia, resaltado, alTocar }) {
  const { t } = useTranslation("escritorio");
  const calidad = useImagenGrande() ? "-4k" : "";

  // punto: dónde va el circulito rojo, en porcentaje del objeto
  const objetos = [
    { id: "cuadro", rotulo: t("secciones.sobremi"), tocar: () => alTocar.seccion("sobremi"), punto: [50, 88] },
    { id: "lampara", rotulo: t(noche ? "apagarVelador" : "prenderVelador"), tocar: alTocar.luz, punto: [66, 22] },
    { id: "vertical", rotulo: t("verCv"), tocar: alTocar.cv, punto: [50, 83], rotuloAbajo: true },
    {
      id: "monitor",
      rotulo: t("secciones.proyectos"),
      tocar: () => alTocar.seccion("proyectos"),
      punto: [50, 64.5],
      rotuloAbajo: true,
    },
    { id: "pc", rotulo: t("secciones.stack"), tocar: () => alTocar.seccion("stack"), punto: [53, 8.5] },
    { id: "microfono", rotulo: t("secciones.contacto"), tocar: () => alTocar.seccion("contacto"), punto: [50, 27] },
    { id: "mate", rotulo: t("secciones.sobremi"), tocar: () => alTocar.seccion("sobremi"), punto: [50, 62] },
    { id: "teclado", rotulo: t("escribime"), tocar: () => alTocar.seccion("contacto"), punto: [50, 58] },
    { id: "mouse", rotulo: t("otroProyecto"), tocar: alTocar.otroProyecto, punto: [50, 72] },
    { id: "gon", rotulo: t("munecos"), tocar: () => alTocar.proyecto("yumetrack") },
    { id: "killua", rotulo: t("munecos"), tocar: () => alTocar.proyecto("yumetrack") },
  ];

  return (
    <div className="mundo sin-animar" ref={refs.mundo}>
      {["dia", "noche"].map((luz) => (
        <div key={luz} className={`de-${luz}`}>
          <img className="arriba" src={img(`arriba-${luz}`)} alt="" draggable="false" />
          <img className="costado" src={img(`costado-izq-${luz}`)} alt="" draggable="false" />
          <img className="costado derecho" src={img(`costado-der-${luz}`)} alt="" draggable="false" />
          <img
            className="render"
            src={img(`cuarto-${luz}${calidad}`)}
            alt={luz === "dia" ? t("altMesa") : ""}
            draggable="false"
          />
          <img style={caja(OBJETOS.cuadroDeCerca)} src={img(`cuadro-${luz}`)} alt="" draggable="false" />
        </div>
      ))}

      <div className="titulo" ref={refs.titulo}>
        <h1>Danilo Mercado</h1>
        <p>{t("bajada")}</p>
      </div>

      <div className="pantalla" style={caja(ZONAS.pantallaVertical)}>
        <img src={img(t("imagenCv"))} alt="" data-on="true" draggable="false" />
      </div>
      <div className="pantalla" style={caja(ZONAS.pantalla)}>
        {PROYECTOS.map((p) => (
          <img key={p.id} src={p.imagen} alt="" data-on={p.id === proyecto} draggable="false" />
        ))}
      </div>

      {/* recortes de los muñequitos, para que queden delante del nombre y de la pantalla */}
      {["dia", "noche"].map((luz) => (
        <div key={luz} className={`figuras de-${luz}`}>
          <img style={caja(OBJETOS.gon)} src={img(`gon-${luz}`)} alt="" draggable="false" />
          <img style={caja(OBJETOS.killua)} src={img(`killua-${luz}`)} alt="" draggable="false" />
        </div>
      ))}

      {objetos.map(({ id, rotulo, tocar, punto, rotuloAbajo }) => (
        <button
          key={id}
          type="button"
          className={`objeto ${rotuloAbajo ? "rotulo-abajo" : ""}`}
          style={{ ...caja(OBJETOS[id]), "--py": `${punto?.[1]}%`, zIndex: punto ? 1 : 3 }}
          data-h={OBJETO_DE[resaltado] === id}
          aria-label={rotulo}
          onClick={tocar}
        >
          <img src={img(`borde-${id}`)} alt="" draggable="false" />
          {punto && <i style={{ left: `${punto[0]}%`, top: `${punto[1]}%` }} />}
          <span aria-hidden="true">{rotulo}</span>
        </button>
      ))}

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
  );
}

// Primero se muestra la imagen liviana. La de 4K se baja después y recién se usa cuando ya
// está lista, para que los acercamientos se vean nítidos sin demorar la entrada.
function useImagenGrande() {
  const [lista, setLista] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => {
      const bajar = (nombre) => {
        const i = new Image();
        i.src = img(nombre);
        return i.decode();
      };
      Promise.all([bajar("cuarto-dia-4k"), bajar("cuarto-noche-4k")]).then(
        () => setLista(true),
        () => {}, // si falla, queda la liviana
      );
    }, 1600);
    return () => clearTimeout(id);
  }, []);
  return lista;
}
