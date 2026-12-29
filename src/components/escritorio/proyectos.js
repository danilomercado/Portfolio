// Los textos están en public/locales/<idioma>/escritorio.json, en "proyectos".
// Para sumar uno: agregalo acá, poné la captura en public/escritorio y sus textos en los dos idiomas.
export const PROYECTOS = [
  {
    id: "jornada",
    nombre: "Jornada",
    imagen: "/escritorio/proyecto-jornada.webp",
    links: [{ texto: "demo", url: "https://plataforma-autogestion-web.vercel.app/login" }],
  },
  {
    id: "ticketdesk",
    nombre: "TicketDesk",
    imagen: "/escritorio/proyecto-ticketdesk.webp",
    links: [{ texto: "codigo", url: "https://github.com/danilomercado/ticketdesk" }],
  },
  {
    id: "orquesta",
    nombre: "Orquesta",
    imagen: "/escritorio/proyecto-orquesta.webp",
    links: [{ texto: "desarrollo", url: "https://github.com/danilomercado/orquesta" }],
  },
  {
    id: "yumetrack",
    nombre: "YumeTrack",
    imagen: "/escritorio/proyecto-yumetrack.webp",
    links: [
      { texto: "demo", url: "https://yume-track.vercel.app" },
      { texto: "codigo", url: "https://github.com/danilomercado/YumeTrack" },
    ],
  },
];

export const OTROS_PROYECTOS = [
  { id: "odoo", nombre: "Odoo AI Agent", url: "https://github.com/danilomercado/Odoo-AI-Agent" },
  { id: "armaf5", nombre: "ArmaF5", url: "https://github.com/danilomercado/FUTBOL5" },
  { id: "canchaya", nombre: "CanchaYa", url: "https://github.com/danilomercado/CanchaYa" },
];

export const siguienteProyecto = (id, paso = 1) => {
  const i = PROYECTOS.findIndex((p) => p.id === id);
  return PROYECTOS[(i + paso + PROYECTOS.length) % PROYECTOS.length].id;
};
