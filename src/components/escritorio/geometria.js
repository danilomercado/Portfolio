// Medidas de la escena, en porcentaje de su imagen: [izquierda, arriba, ancho, alto].
// Salen del mismo render, por eso los botones y las capturas caen justo arriba de cada objeto.
// Si se vuelve a renderizar, hay que actualizar estos números.
//
// Hay dos renders del mismo cuarto. En pantallas anchas los objetos van uno al lado del otro.
// En las altas (celular y tablet parados) están acomodados en profundidad, para que se vean grandes.

export const ESCENAS = {
  ancha: {
    proporcion: 0.75, // alto dividido ancho de la imagen
    // zona de cada objeto que se puede tocar
    objetos: {
    mate: [24.792, 73.681, 10.312, 20.764],
    monitor: [28.906, 52.778, 33.229, 40.069],
    vertical: [10.99, 41.667, 22.24, 47.986],
    lampara: [0.0, 47.5, 14.635, 41.667],
    cuadro: [82.76, 31.667, 15.052, 22.014],
    teclado: [34.583, 84.514, 20.417, 10.486],
    mouse: [55.312, 84.583, 7.917, 10.486],
    microfono: [60.938, 68.819, 10.573, 23.333],
    pc: [70.781, 55.139, 27.031, 35.694],
    gon: [22.578, 29.965, 10.443, 22.778],
    killua: [74.245, 42.708, 9.766, 23.264],
    cuadroDeCerca: [84.2, 33.0, 12.1, 19.3],
    },
    // lo que la cámara encuadra en cada sección, y las dos pantallas
    zonas: {
    pantalla: [31.461, 55.366, 28.079, 21.059],
    pantallaVertical: [14.606, 44.972, 14.948, 35.432],
    monitor: [30.897, 54.792, 29.216, 23.073],
    pc: [73.766, 58.106, 22.051, 29.728],
    cuadro: [84.736, 33.696, 11.063, 18.006],
    microfono: [62.15, 69.323, 7.975, 20.309],
    gon: [24.567, 34.954, 6.447, 9.782],
      calcos: [74.57, 59.172, 20.653, 27.725],
    },
    // dónde va el circulito rojo, en porcentaje de cada objeto
    puntos: {
      cuadro: [50, 88],
      lampara: [66, 22],
      vertical: [50, 83],
      monitor: [50, 64.5],
      pc: [53, 8.5],
      microfono: [50, 27],
      mate: [50, 62],
      teclado: [50, 58],
      mouse: [50, 72],
    },
  },
  alta: {
    proporcion: 1.5,
    objetos: {
      mate: [13.706, 77.835, 9.923, 11.905],
      monitor: [17.076, 62.606, 37.877, 14.956],
      vertical: [20.67, 48.682, 19.809, 21.961],
      lampara: [43.107, 51.703, 13.786, 5.515],
      cuadro: [62.466, 41.549, 14.187, 11.545],
      teclado: [25.491, 84.873, 21.94, 4.166],
      mouse: [49.753, 84.641, 9.61, 5.641],
      microfono: [70.576, 78.808, 9.991, 16.251],
      pc: [56.371, 63.741, 27.305, 18.405],
      gon: [31.81, 42.884, 8.145, 7.602],
      killua: [59.246, 57.109, 8.351, 7.954],
      // recortes con más resolución, para los acercamientos
      cuadroDeCerca: [60, 39.5, 19, 16],
      pcDeCerca: [54.5, 56.5, 31, 28.5],
      cvEnIngles: [19, 42, 23, 22],
    },
    zonas: {
      pantalla: [17.797, 62.992, 36.403, 13.651],
      monitor: [17.076, 62.606, 37.877, 14.956],
      pc: [56.371, 63.741, 27.305, 18.405],
      cuadro: [62.466, 41.549, 14.187, 11.545],
      microfono: [71.176, 79.808, 8.791, 13.851],
      gon: [31.81, 42.884, 8.145, 7.602],
      calcos: [57.296, 64.435, 25.571, 17.163],
      mesa: [14, 41.5, 71, 58.5], // lo que siempre tiene que entrar en la pantalla
    },
    puntos: {
      cuadro: [50, 97],
      lampara: [48, 22],
      vertical: [30, 30],
      monitor: [50, 97],
      pc: [90, 3],
      microfono: [50, 27],
      mate: [50, 62],
      teclado: [50, 58],
      mouse: [50, 60],
    },
  },
};

export const caja = ([left, top, width, height]) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
});
