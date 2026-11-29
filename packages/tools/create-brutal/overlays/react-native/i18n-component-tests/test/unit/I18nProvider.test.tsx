import { describe, expect, it, jest } from '@jest/globals';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { I18nProvider } from '@/I18nProvider.tsx';

jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'fr' }] }));

function Title() {
  const { t } = useTranslation('app');
  return <Text>{t('language')}</Text>;
}

describe('I18nProvider', () => {
  it('starts in the language of the device when none is saved', async () => {
    await render(
      <I18nProvider>
        <Title />
      </I18nProvider>,
    );
    expect(await screen.findByText('Langue')).toBeOnTheScreen();
  });
});
