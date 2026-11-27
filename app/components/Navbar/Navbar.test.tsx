import React from 'react';
import { useLocation } from 'react-router';

import { Navbar } from '@/components/Navbar/Navbar';
import { render, screen, userEvent, waitFor, within } from '@/test/test-utils';

function CurrentPath(): React.JSX.Element {
  return <output data-testid="path">{useLocation().pathname}</output>;
}

function renderNavbar(path = '/'): ReturnType<typeof render> {
  return render(
    <>
      <Navbar />
      <CurrentPath />
    </>,
    { initialEntries: [path] }
  );
}

// jsdom applies every @media rule regardless of viewport width, so the `md` styles win:
// the desktop region is visible and the mobile toggle is `display: none`. Hidden elements
// have an empty accessible name, so the toggle is found by its aria-label instead.
function getDesktopNav(): HTMLElement {
  return screen.getByRole('navigation');
}

function getToggle(name: 'Open menu' | 'Close menu'): HTMLElement {
  return screen.getByLabelText(name, { selector: 'button' });
}

function getOpenMenu(): HTMLElement {
  const id = getToggle('Close menu').getAttribute('aria-controls');
  const menu = id === null ? null : document.getElementById(id);
  if (menu === null) throw new Error('Mobile menu is not open');
  return menu;
}

describe('Navbar', () => {
  it('renders the brand as a link to the map page', () => {
    renderNavbar('/about');

    const brand = screen.getByRole('link', { name: 'SpainAntennas' });
    expect(brand).toHaveAttribute('href', '/');
    expect(brand).not.toHaveAttribute('aria-current');
  });

  it('renders the desktop links with their routes', () => {
    renderNavbar();

    const nav = getDesktopNav();
    expect(within(nav).getByRole('link', { name: 'Map' })).toHaveAttribute('href', '/');
    expect(within(nav).getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
  });

  it.each([
    ['/', 'Map', 'About'],
    ['/about', 'About', 'Map']
  ])('marks the current route link on %s', (path, active, inactive) => {
    renderNavbar(path);

    const nav = getDesktopNav();
    expect(within(nav).getByRole('link', { name: active })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: inactive })).not.toHaveAttribute('aria-current');
  });

  it('renders the theme switch and language selector on desktop', () => {
    renderNavbar();

    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
  });

  it('opens the mobile menu and toggles the button state', async () => {
    const user = userEvent.setup();
    renderNavbar();

    const toggle = getToggle('Open menu');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).not.toHaveAttribute('aria-controls');

    await user.click(toggle);

    expect(getToggle('Close menu')).toHaveAttribute('aria-expanded', 'true');
    const menu = getOpenMenu();
    expect(within(menu).getByRole('link', { name: 'Map' })).toHaveAttribute('aria-current', 'page');
    expect(within(menu).getByRole('link', { name: 'About' })).toBeInTheDocument();
    expect(within(menu).getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
    expect(within(menu).getByRole('group', { name: 'Language' })).toBeInTheDocument();
  });

  it('closes the mobile menu with the toggle button', async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(getToggle('Open menu'));
    const menu = getOpenMenu();
    await user.click(getToggle('Close menu'));

    expect(getToggle('Open menu')).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(menu).not.toBeInTheDocument());
  });

  it('closes the mobile menu on Escape and returns focus to the toggle', async () => {
    const user = userEvent.setup();
    renderNavbar();
    // jsdom will not focus a `display: none` element; show the toggle as on a phone.
    getToggle('Open menu').style.display = 'inline-flex';

    await user.click(getToggle('Open menu'));
    await user.keyboard('{Escape}');

    const toggle = getToggle('Open menu');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('closes the mobile menu when the backdrop is clicked', async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(getToggle('Open menu'));
    await user.click(screen.getByTestId('mobile-menu-backdrop'));

    expect(getToggle('Open menu')).toHaveAttribute('aria-expanded', 'false');
  });

  it('navigates and closes the mobile menu when a link is clicked', async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(getToggle('Open menu'));
    const menu = getOpenMenu();
    await user.click(within(menu).getByRole('link', { name: 'About' }));

    expect(screen.getByTestId('path')).toHaveTextContent('/about');
    expect(getToggle('Open menu')).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the mobile menu when the current route link is clicked', async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(getToggle('Open menu'));
    const menu = getOpenMenu();
    await user.click(within(menu).getByRole('link', { name: 'Map' }));

    expect(screen.getByTestId('path')).toHaveTextContent('/');
    expect(getToggle('Open menu')).toHaveAttribute('aria-expanded', 'false');
  });
});
