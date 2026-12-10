import { createInstance } from 'i18next';
import { setI18n } from 'react-i18next';
import { I18N_OPTIONS } from '@/app/I18nConfig.ts';

const i18n = createInstance(I18N_OPTIONS);
void i18n.init();
setI18n(i18n);
