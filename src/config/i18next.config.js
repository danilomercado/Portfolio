import i18n from "i18next";
import Backend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

// primero lo que la persona eligió; si nunca eligió, el idioma del navegador
const guardado = localStorage.getItem("idioma");
const inicial = guardado || (navigator.language.startsWith("es") ? "es" : "en");

i18n
  .use(Backend)
  .use(initReactI18next)
  .init({
    lng: inicial,
    fallbackLng: "en",
    ns: ["escritorio"],
    defaultNS: "escritorio",
    interpolation: {
      escapeValue: false,
    },
  });

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = (lng || "en").slice(0, 2);
});

export default i18n;
