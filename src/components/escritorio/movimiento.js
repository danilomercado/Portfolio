export const reduceMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Resorte: el valor persigue al destino con masa y freno, como un objeto real.
// Si el destino cambia en el camino, sigue desde donde está y con la velocidad que traía.
// Cuando llega se apaga solo, así no gasta batería.
export function resorte(pintar, fuerza = 60, freno = 13) {
  let x = 0, y = 0, vx = 0, vy = 0, dx = 0, dy = 0;
  let id = 0;
  let antes = 0;
  const paso = (ahora) => {
    const dt = Math.min((ahora - antes) / 1000, 0.032);
    antes = ahora;
    vx += ((dx - x) * fuerza - vx * freno) * dt;
    vy += ((dy - y) * fuerza - vy * freno) * dt;
    x += vx * dt;
    y += vy * dt;
    pintar(x, y);
    const sigue = Math.abs(dx - x) + Math.abs(dy - y) + Math.abs(vx) + Math.abs(vy) > 0.01;
    id = sigue ? requestAnimationFrame(paso) : 0;
  };
  return {
    ir(a, b) {
      dx = a;
      dy = b;
      if (id) return;
      antes = performance.now();
      id = requestAnimationFrame(paso);
    },
    frenar() {
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}
