import AboutPage from '@/pages/AboutPage/AboutPage';
import { render, screen } from '@/test/test-utils';

describe('AboutPage', () => {
  it('renders the page heading', () => {
    render(<AboutPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'About SpainAntennas' })
    ).toBeInTheDocument();
  });
});
