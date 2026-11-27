import { MobileMenu } from '@/components/Navbar/MobileMenu/MobileMenu';
import { render, screen, userEvent } from '@/test/test-utils';

describe('MobileMenu', () => {
  it('renders nothing interactive while closed', () => {
    render(<MobileMenu id="menu" open={false} onClose={() => {}} navbarHeight="64px" />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(document.getElementById('menu')).toBeNull();
  });

  it('renders links, then the theme and language placeholders, when open', () => {
    render(<MobileMenu id="menu" open onClose={() => {}} navbarHeight="64px" />);

    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['Map', 'About']);
    expect(screen.getByText('Dark mode')).toBeInTheDocument();
    expect(screen.getByText('Language')).toBeInTheDocument();
  });

  it('calls onClose when a link or the backdrop is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<MobileMenu id="menu" open onClose={onClose} navbarHeight="64px" />);

    await user.click(screen.getByRole('link', { name: 'About' }));
    await user.click(screen.getByTestId('mobile-menu-backdrop'));

    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
