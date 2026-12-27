// Medidas de la escena, en porcentaje de la imagen del cuarto: [izquierda, arriba, ancho, alto].
// Salen del mismo render, por eso los botones y las capturas caen justo arriba de cada objeto.
// Si se vuelve a renderizar el cuarto, hay que actualizar estos números.

// zona de cada objeto que se puede tocar
export const OBJETOS = {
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
};

// lo que la cámara encuadra en cada sección, y las dos pantallas
export const ZONAS = {
  pantalla: [31.461, 55.366, 28.079, 21.059],
  pantallaVertical: [14.606, 44.972, 14.948, 35.432],
  monitor: [30.897, 54.792, 29.216, 23.073],
  pc: [73.766, 58.106, 22.051, 29.728],
  cuadro: [84.736, 33.696, 11.063, 18.006],
  microfono: [62.15, 69.323, 7.975, 20.309],
  gon: [24.567, 34.954, 6.447, 9.782],
};
