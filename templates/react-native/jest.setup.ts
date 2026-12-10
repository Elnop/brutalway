import { jest } from '@jest/globals';
import { createInstance } from 'i18next';
import { setI18n } from 'react-i18next';
import { I18N_OPTIONS } from '@/I18nConfig.ts';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

const i18n = createInstance(I18N_OPTIONS);
void i18n.init();
setI18n(i18n);
