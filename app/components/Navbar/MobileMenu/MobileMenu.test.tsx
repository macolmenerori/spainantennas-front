import { MobileMenu } from '@/components/Navbar/MobileMenu/MobileMenu';
import { render, screen, userEvent } from '@/test/test-utils';

describe('MobileMenu', () => {
  it('renders nothing interactive while closed', () => {
    render(<MobileMenu id="menu" open={false} onClose={() => {}} navbarHeight="64px" />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(document.getElementById('menu')).toBeNull();
  });

  it('renders links, then the theme switch and language selector without labels, when open', () => {
    render(<MobileMenu id="menu" open onClose={() => {}} navbarHeight="64px" />);

    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['Map', 'About']);
    expect(screen.queryByText('Dark mode')).not.toBeInTheDocument();
    expect(screen.queryByText('Language')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
  });

  it('calls onClose when a link or the backdrop is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<MobileMenu id="menu" open onClose={onClose} navbarHeight="64px" />);

    await user.click(screen.getByRole('link', { name: 'About' }));
    await user.click(screen.getByTestId('mobile-menu-backdrop'));

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('stays open when a language is picked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<MobileMenu id="menu" open onClose={onClose} navbarHeight="64px" />);

    await user.click(screen.getByRole('button', { name: 'es' }));

    expect(await screen.findByRole('group', { name: 'Idioma' })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
