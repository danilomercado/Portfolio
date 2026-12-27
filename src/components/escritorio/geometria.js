// Medidas de la escena, en porcentaje de su imagen: [izquierda, arriba, ancho, alto].
// Salen del mismo render, por eso los botones y las capturas caen justo arriba de cada objeto.
// Si se vuelve a renderizar, hay que actualizar estos números.
//
// Hay dos renders del mismo cuarto. En pantallas anchas los objetos van uno al lado del otro.
// En las altas (celular y tablet parados) la mesa es más angosta y honda, y todo entra más grande.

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
    proporcion: 1.75,
    objetos: {
      mate: [16.719, 76.364, 9.72, 10.473],
      monitor: [30.735, 64.494, 29.98, 10.189],
      vertical: [13.213, 60.303, 16.899, 16.104],
      lampara: [51.357, 57.821, 9.046, 4.308],
      cuadro: [65.284, 48.256, 14.234, 9.92],
      teclado: [33.001, 83.798, 21.232, 3.455],
      mouse: [56.997, 83.417, 9.69, 4.874],
      microfono: [78.579, 78.468, 9.537, 13.46],
      pc: [66.997, 67.349, 22.012, 12.738],
      gon: [22.151, 55.529, 7.736, 6.188],
      killua: [69.44, 62.095, 7.667, 6.258],
      // recortes con más resolución, para los acercamientos
      cuadroDeCerca: [62.5, 46.5, 20, 13.5],
      pcDeCerca: [64, 61, 26, 20.5],
      cvEnIngles: [12.5, 54, 18.5, 20.5],
    },
    zonas: {
      pantalla: [31.313, 64.753, 28.813, 9.261],
      monitor: [30.735, 64.494, 29.98, 10.189],
      pc: [66.997, 67.349, 22.012, 12.738],
      cuadro: [65.284, 48.256, 14.234, 9.92],
      microfono: [79.179, 79.068, 8.337, 11.26],
      gon: [22.151, 55.529, 7.736, 6.188],
      calcos: [67.811, 67.862, 20.551, 11.835],
      mesa: [11.6, 48, 78.8, 46], // lo que siempre tiene que entrar en la pantalla
    },
    puntos: {
      cuadro: [50, 97],
      lampara: [48, 22],
      vertical: [50, 82],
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
