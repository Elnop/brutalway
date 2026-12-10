import type { InitOptions } from 'i18next';
import app from '@/app/locales/en/app.json';

export const I18N_OPTIONS: InitOptions = {
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'app',
  resources: {
    en: { app },
  },
  interpolation: { escapeValue: false },
  initAsync: false,
};
