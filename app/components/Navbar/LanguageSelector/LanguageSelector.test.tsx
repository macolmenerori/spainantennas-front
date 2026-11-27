import { LanguageSelector } from '@/components/Navbar/LanguageSelector/LanguageSelector';
import i18n from '@/i18n';
import { render, screen, userEvent, waitFor } from '@/test/test-utils';

const STORAGE_KEY = 'spainantennas:lang';

describe('LanguageSelector', () => {
  it('renders ES then EN, with the current language pressed', () => {
    render(<LanguageSelector />);

    const group = screen.getByRole('group', { name: 'Language' });
    const buttons = screen.getAllByRole('button');
    expect(group).toBeInTheDocument();
    expect(buttons.map((button) => button.textContent)).toEqual(['es', 'en']);
    expect(screen.getByRole('button', { name: 'en' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'es' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches and persists the language when the other segment is clicked', async () => {
    const user = userEvent.setup();
    render(<LanguageSelector />);

    await user.click(screen.getByRole('button', { name: 'es' }));

    await waitFor(() => expect(i18n.resolvedLanguage).toBe('es'));
    expect(localStorage.getItem(STORAGE_KEY)).toBe('es');
    expect(screen.getByRole('group', { name: 'Idioma' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'es' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the language when the active segment is clicked', async () => {
    const user = userEvent.setup();
    render(<LanguageSelector />);

    await user.click(screen.getByRole('button', { name: 'en' }));

    expect(i18n.resolvedLanguage).toBe('en');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.getByRole('button', { name: 'en' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('is named by an external label when labelledBy is given', () => {
    render(
      <>
        <span id="lang-label">Pick one</span>
        <LanguageSelector labelledBy="lang-label" />
      </>
    );

    const group = screen.getByRole('group', { name: 'Pick one' });
    expect(group).not.toHaveAttribute('aria-label');
  });
});
