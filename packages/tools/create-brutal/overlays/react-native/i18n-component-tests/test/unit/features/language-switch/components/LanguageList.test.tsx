import { describe, expect, it, jest } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { LanguageList } from '@/features/language-switch/components/LanguageList.tsx';
import type { Language } from '@/shared/features/language/LanguagesTypes.ts';

describe('LanguageList', () => {
  it('marks the current language and sends the one picked', async () => {
    const onChoose = jest.fn<(language: Language) => void>();
    await render(<LanguageList current="en" onChoose={onChoose} />);
    expect(screen.getByRole('button', { name: 'English' })).toBeSelected();
    expect(screen.getByRole('button', { name: 'Français' })).not.toBeSelected();
    await userEvent.setup().press(screen.getByRole('button', { name: 'Français' }));
    expect(onChoose).toHaveBeenCalledWith('fr');
    expect(screen.getByLabelText('Language')).toBeOnTheScreen();
  });
});
