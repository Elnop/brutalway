import { createInstance } from 'i18next';
import type { i18n } from 'i18next';
import { I18N_OPTIONS } from '@/app/I18nConfig.ts';

export function createI18n(language = 'en'): i18n {
  const instance = createInstance({ ...I18N_OPTIONS, lng: language });
  void instance.init();
  return instance;
}
