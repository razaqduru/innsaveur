import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import english from "./en/common.json";
import swahili from "./sw/common.json";

const resources = {
  en: {
    translation: english,
  },
  sw: {
    translation: swahili,
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  supportedLngs: ["en", "sw"],
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
