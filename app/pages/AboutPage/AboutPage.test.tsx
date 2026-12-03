import AboutPage from '@/pages/AboutPage/AboutPage';
import { render, screen } from '@/test/test-utils';

describe('AboutPage', () => {
  it('renders the visible title as the only h1, with the eyebrow above it', () => {
    render(<AboutPage />);

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('About');
    expect(screen.getByText('SpainAntennas')).toBeInTheDocument();
  });

  it('renders the project section', () => {
    render(<AboutPage />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'About this project' })
    ).toBeInTheDocument();
    expect(screen.getByText(/As a radio enthusiast/)).toBeInTheDocument();
  });

  it.each([
    ['GitHub issue', 'https://github.com/macolmenerori/spainantennas-back/issues'],
    ['Miguel Colmenero', 'https://miguelcolmenero.net'],
    ['Source code', 'https://github.com/macolmenerori/spainantennas-front']
  ])('links "%s" to %s in a new tab', (name, href) => {
    render(<AboutPage />);

    const link = screen.getByRole('link', { name });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders the credits line', () => {
    render(<AboutPage />);

    expect(screen.getByText(/Made by/)).toHaveTextContent('Made by Miguel Colmenero · Source code');
  });
});
