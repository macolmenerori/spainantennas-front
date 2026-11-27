import { ThemeToggle } from '@/components/Navbar/ThemeToggle/ThemeToggle';
import { render, screen, userEvent } from '@/test/test-utils';

const THEME_KEY = 'spainantennas:theme';

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts in dark mode', () => {
    render(<ThemeToggle />);

    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
  });

  it('switches to light mode on click and persists it', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(screen.getByRole('button', { name: 'Switch to light mode' }));

    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
  });

  it('toggles with Enter and Space', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    screen.getByRole('button', { name: 'Switch to light mode' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toHaveFocus();

    await user.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toHaveFocus();
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
  });

  it('shows the stored mode on mount', async () => {
    localStorage.setItem(THEME_KEY, 'light');
    render(<ThemeToggle />);

    expect(await screen.findByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
  });
});
