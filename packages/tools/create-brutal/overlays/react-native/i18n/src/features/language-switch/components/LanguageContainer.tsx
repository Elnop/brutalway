import { useTranslation } from 'react-i18next';
import { LanguageList } from '@/features/language-switch/components/LanguageList.tsx';
import type { Language } from '@/shared/features/language/LanguagesTypes.ts';

export function LanguageContainer() {
  const { i18n } = useTranslation();

  function choose(language: Language) {
    void i18n.changeLanguage(language);
  }

  return <LanguageList current={i18n.resolvedLanguage} onChoose={choose} />;
}
