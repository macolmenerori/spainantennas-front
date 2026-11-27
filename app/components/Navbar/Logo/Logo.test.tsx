import { Logo } from '@/components/Navbar/Logo/Logo';
import { render } from '@/test/test-utils';

describe('Logo', () => {
  it('renders a decorative svg filled with currentColor', () => {
    const { container } = render(<Logo size={40} />);

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('fill', 'currentColor');
    expect(svg).toHaveAttribute('width', '40');
    expect(svg).toHaveAttribute('height', '40');
  });
});
