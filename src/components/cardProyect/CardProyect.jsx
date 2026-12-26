import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IconArrowLeft, IconArrowRight, IconBrandGithub } from "@tabler/icons-react";
import { spring, stepSpring } from "../../lib/spring";
import CaseStudy from "../caseStudy/CaseStudy";

// site = web de un cliente en producción (repo privado) · demo = proyecto propio para probar · github = repo público.
// shots = capturas del caso completo (botón "Ver caso").
// group = en qué grupo del índice aparece (los nombres están en proyects.json → groups).
// Cada botón aparece solo si el proyecto tiene ese dato. El orden de la lista es el orden del mazo.
const DATA = [
  { key: "Jornada", group: "final", title: "Jornada", demo: "https://plataforma-autogestion-web.vercel.app/login", image: "/img/jornada.webp", shots: ["/img/jornada-liquidacion.webp", "/img/jornada-oscuro.webp", "/img/jornada-qr.webp"], tags: [".NET 10", "React", "PostgreSQL", "EF Core", "Docker"] },
  { key: "Distincion", group: "clients", title: "Distinción Hogar", site: "https://distincionhogar.alasknet.com/", image: "/img/distincion.webp", tags: ["React", "Three.js", "API REST"] },
  { key: "MrMundo3D", group: "clients", title: "MrMundo3D", site: "https://mrmundo3d.com/", image: "/img/mrmundo3d.webp", tags: ["JavaScript", "API REST"] },
  { key: "Tecnica2066", group: "clients", title: "Técnica 2066", site: "https://colegiotecnica2066.alasknet.com/", image: "/img/tecnica2066.webp", tags: ["React"] },
  { key: "TicketDesk", group: "own", title: "TicketDesk", github: "https://github.com/danilomercado/ticketdesk", image: "/img/ticketdesk.webp", shots: ["/img/ticketdesk-bandeja.webp", "/img/ticketdesk-detalle.webp", "/img/ticketdesk-tablero.webp"], tags: ["Angular", ".NET 10", "SQL Server", "EF Core", "JWT"] },
  { key: "YumeTrack", group: "own", title: "YumeTrack", github: "https://github.com/danilomercado/YumeTrack", demo: "https://yume-track.vercel.app", image: "/img/yumetrack.webp", tags: ["React", "Tailwind CSS", ".NET", "PostgreSQL", "Entity Framework", "JWT"] },
  { key: "OdooAgent", group: "own", title: "Odoo AI Agent", github: "https://github.com/danilomercado/Odoo-AI-Agent", image: "/img/odoo.webp", tags: ["Python", "LangChain", "XML-RPC", "PostgreSQL"] },
  { key: "ArmaF5", group: "own", title: "ArmaF5", github: "https://github.com/danilomercado/FUTBOL5", image: "/img/f5Port.webp", tags: ["React", "Tailwind CSS", "Node.js", "Express", "PostgreSQL", "Prisma", "JWT"] },
  { key: "CanchaYa", group: "own", title: "CanchaYa", github: "https://github.com/danilomercado/CanchaYa.git", image: "/img/canchaya.webp", tags: ["React", "Tailwind CSS", "Node.js"] },
].map((p, id) => ({ ...p, id }));
const GROUPS = [...new Set(DATA.map((p) => p.group))];

// Proyectos como mazo de cartas: se agarra la de arriba y se tira hacia un costado (con inercia);
// si el tiro es flojo vuelve con resorte; si es fuerte vuela y se va al fondo del mazo.
const CardProyects = () => {
  const { t } = useTranslation("proyects");
  const { t: tHome } = useTranslation("inicio");
  const [order, setOrder] = useState(DATA.map((d) => d.id));
  const [entering, setEntering] = useState(null);
  const [openCase, setOpenCase] = useState(null);
  const group = DATA[order[0]].group;
  const orderRef = useRef(order);
  orderRef.current = order;
  const els = useRef({});
  const st = useRef({});

  const state = (id) => (st.current[id] ||= { x: spring(), y: spring(), raf: 0, drag: null, hist: [], busy: false });

  const apply = (id) => {
    const s = state(id);
    const el = els.current[id];
    if (!el) return;
    el.style.setProperty("--x", `${s.x.x.toFixed(1)}px`);
    el.style.setProperty("--y", `${s.y.x.toFixed(1)}px`);
    el.style.setProperty("--dr", `${(s.x.x * 0.045).toFixed(2)}deg`);
  };

  const finishThrow = (id) => {
    const s = state(id);
    const el = els.current[id];
    s.busy = false;
    el.classList.add("snap");
    s.x.x = s.y.x = s.x.v = s.y.v = 0;
    apply(id);
    setOrder((o) => [...o.filter((x) => x !== id), id]);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("snap", "moving")));
  };

  const run = (id, targetX, throwing) => {
    const s = state(id);
    const el = els.current[id];
    cancelAnimationFrame(s.raf);
    el.classList.add("moving");
    s.busy = true;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      stepSpring(s.x, targetX, dt, throwing ? 0.55 : 0.45, throwing ? 1 : 0.6);
      stepSpring(s.y, throwing ? s.y.x + s.y.v * 0.05 : 0, dt, 0.5, 1);
      apply(id);
      if (throwing && Math.abs(s.x.x) > window.innerWidth * 0.62) return finishThrow(id);
      if (!throwing && Math.abs(s.x.x) < 0.3 && Math.abs(s.x.v) < 0.5 && Math.abs(s.y.x) < 0.3) {
        s.x.x = s.y.x = s.x.v = s.y.v = 0;
        apply(id);
        s.busy = false;
        el.classList.remove("moving");
        return;
      }
      s.raf = requestAnimationFrame(loop);
    };
    s.raf = requestAnimationFrame(loop);
  };

  const down = (e, id) => {
    if (id !== orderRef.current[0] || e.button || e.target.closest("a,button")) return;
    const s = state(id);
    if (s.busy) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.drag = { px: e.clientX, py: e.clientY, bx: s.x.x, by: s.y.x };
    s.hist = [{ t: performance.now(), x: e.clientX }];
    els.current[id].classList.add("moving", "grabbed");
  };
  const move = (e, id) => {
    const s = state(id);
    if (!s.drag) return;
    s.x.x = s.drag.bx + e.clientX - s.drag.px;
    s.y.x = s.drag.by + (e.clientY - s.drag.py) * 0.6;
    const now = performance.now();
    s.hist.push({ t: now, x: e.clientX });
    s.hist = s.hist.filter((h) => now - h.t < 100);
    apply(id);
  };
  const up = (id) => {
    const s = state(id);
    if (!s.drag) return;
    const a = s.hist[0], b = s.hist[s.hist.length - 1];
    const vx = ((b.x - a.x) / Math.max(0.016, (b.t - a.t) / 1000)) * 0.9;
    s.drag = null;
    els.current[id].classList.remove("grabbed");
    s.x.v = vx;
    s.y.v = 0;
    const projected = s.x.x + vx * 0.22;
    if (Math.abs(projected) > 140) run(id, Math.sign(projected) * (window.innerWidth + 400), true);
    else run(id, 0, false);
  };

  const next = () => {
    const id = orderRef.current[0];
    const s = state(id);
    if (s.busy) return;
    s.x.v = -1500;
    run(id, -(window.innerWidth + 400), true);
  };
  const prev = () => {
    const o = orderRef.current;
    const id = o[o.length - 1];
    setEntering(id);
    setOrder([id, ...o.slice(0, -1)]);
    setTimeout(() => setEntering(null), 600);
  };
  const bring = (id) => {
    const o = orderRef.current;
    const i = o.indexOf(id);
    setOrder([...o.slice(i), ...o.slice(0, i)]);
  };

  useEffect(() => () => Object.values(st.current).forEach((s) => cancelAnimationFrame(s.raf)), []);

  return (
    <section id="proyectos" className="sheet sheet-violet">
      <div className="wrap section deck-grid">
        <div className="deck-intro">
          <h2 className="display h-lg" data-reveal>
            {t("title")}
          </h2>
          <p className="lead" data-reveal style={{ "--d": 1 }}>
            {t("subtitle")}
          </p>

          <div className="deck-tabs">
            {GROUPS.map((g) => {
              const items = DATA.filter((p) => p.group === g);
              return (
                <button key={g} type="button" aria-pressed={g === group} onClick={() => g !== group && bring(items[0].id)}>
                  {t(`groups.${g}`)} <span>{items.length}</span>
                </button>
              );
            })}
          </div>

          {/* Todos los grupos ocupan la misma celda y solo se ve el activo: el alto es el del grupo más largo y nada salta */}
          <div className="deck-names">
            {GROUPS.map((g) => (
              <ul key={g} className={g === group ? "is-open" : ""} aria-label={t(`groups.${g}`)}>
                {DATA.filter((p) => p.group === g).map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className={order[0] === p.id ? "is-on" : ""}
                      aria-current={order[0] === p.id ? "true" : undefined}
                      onClick={() => bring(p.id)}
                    >
                      {p.title}
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          </div>

          <div className="deck-controls">
            <button type="button" className="deck-arrow" onClick={prev} aria-label={t("prev")}>
              <IconArrowLeft aria-hidden="true" />
            </button>
            <button type="button" className="deck-arrow" onClick={next} aria-label={t("next")}>
              <IconArrowRight aria-hidden="true" />
            </button>
            <span className="deck-count" aria-live="polite">
              {order[0] + 1} / {DATA.length}
            </span>
            <p className="hint">{t("deckHint")}</p>
          </div>
        </div>

        <div className="deck">
          {DATA.map((p) => {
            const k = order.indexOf(p.id);
            return (
              <article
                key={p.id}
                ref={(n) => (els.current[p.id] = n)}
                className={`deck-card ${p.id % 2 ? "deck-ink" : "deck-paper"} ${entering === p.id ? "entering" : ""}`}
                style={{ "--k": k, "--kc": Math.min(k, 2), "--ks": Math.min(k, 3), "--sg": k % 2 ? 1 : -1, zIndex: DATA.length - k, pointerEvents: k === 0 ? "auto" : "none" }}
                data-cursor={k === 0 ? tHome("drag") : undefined}
                onPointerDown={(e) => down(e, p.id)}
                onPointerMove={(e) => move(e, p.id)}
                onPointerUp={() => up(p.id)}
                onPointerCancel={() => up(p.id)}
                aria-hidden={k !== 0}
              >
                <div className="deck-frame">
                  <img alt={p.title} loading="lazy" decoding="async" width="920" height="518" src={p.image} draggable="false" />
                </div>
                <div className="deck-body">
                  <h3 className="display">{p.title}</h3>
                  <p className="tags">{p.tags.join(" · ")}</p>
                  <p className="desc">{t(`${p.key}.text-proyect`)}</p>
                  <div className="deck-links">
                    {p.shots && (
                      <button type="button" className="btn" tabIndex={k === 0 ? 0 : -1} onClick={() => setOpenCase(p)}>
                        {t("case")}
                      </button>
                    )}
                    {(p.site || p.demo) && (
                      <a href={p.site || p.demo} target="_blank" rel="noopener noreferrer" className="btn" tabIndex={k === 0 ? 0 : -1}>
                        {t(p.site ? "site" : "preview")} ↗
                      </a>
                    )}
                    {p.github && (
                      <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn" tabIndex={k === 0 ? 0 : -1}>
                        <IconBrandGithub className="size-5" />
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      {openCase && <CaseStudy project={openCase} onClose={() => setOpenCase(null)} />}
    </section>
  );
};

export default CardProyects;
