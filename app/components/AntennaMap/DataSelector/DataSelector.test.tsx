import { DataSelector } from '@/components/AntennaMap/DataSelector/DataSelector';
import type { Technology } from '@/lib/technologies';
import { render, screen, userEvent, within } from '@/test/test-utils';

function renderSelector(value: Technology[] = ['tv', 'dab', 'am-mw', 'fm']): {
  onChange: ReturnType<typeof vi.fn<(next: Technology[]) => void>>;
} {
  const onChange = vi.fn<(next: Technology[]) => void>();
  render(
    <>
      <DataSelector value={value} onChange={onChange} />
      <button type="button">outside</button>
    </>
  );
  return { onChange };
}

// jsdom applies every @media rule regardless of viewport width, so the `md` styles win:
// the card is visible and the mobile toggle is `display: none`. Hidden elements have an
// empty accessible name, so the toggle is found by its aria-label instead.
function getToggle(name: 'Show filters' | 'Hide filters'): HTMLElement {
  return screen.getByLabelText(name, { selector: 'button' });
}

function getCard(): HTMLElement {
  return screen.getByRole('group', { name: 'Antennas' });
}

describe('DataSelector', () => {
  it('renders one checkbox per technology, in order', () => {
    renderSelector();

    const names = within(getCard())
      .getAllByRole('checkbox')
      .map((checkbox) => checkbox.closest('label')?.textContent);
    expect(names).toEqual(['TV', 'DAB+', 'AM-MW', 'FM']);
  });

  it('checks the boxes of the selected technologies', () => {
    renderSelector(['tv', 'fm']);

    expect(screen.getByRole('checkbox', { name: 'TV' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'DAB+' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'AM-MW' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'FM' })).toBeChecked();
  });

  it('adds a technology in display order when it is checked', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSelector(['fm']);

    await user.click(screen.getByRole('checkbox', { name: 'TV' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith(['tv', 'fm']);
  });

  it('removes a technology when it is unchecked, down to none', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSelector(['fm']);

    await user.click(screen.getByRole('checkbox', { name: 'FM' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith([]);
  });

  it('toggles the card from the mobile button', async () => {
    const user = userEvent.setup();
    renderSelector();

    const toggle = getToggle('Show filters');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', getCard().id);

    await user.click(toggle);
    expect(getToggle('Hide filters')).toHaveAttribute('aria-expanded', 'true');

    await user.click(getToggle('Hide filters'));
    expect(getToggle('Show filters')).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on Escape and returns focus to the toggle', async () => {
    const user = userEvent.setup();
    renderSelector();
    // jsdom will not focus a `display: none` element; show the toggle as on a phone.
    getToggle('Show filters').style.display = 'flex';

    await user.click(getToggle('Show filters'));
    await user.keyboard('{Escape}');

    const toggle = getToggle('Show filters');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('closes on a click outside', async () => {
    const user = userEvent.setup();
    renderSelector();

    await user.click(getToggle('Show filters'));
    await user.click(screen.getByRole('button', { name: 'outside' }));

    expect(getToggle('Show filters')).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays open while checkboxes are toggled', async () => {
    const user = userEvent.setup();
    renderSelector();

    await user.click(getToggle('Show filters'));
    await user.click(screen.getByRole('checkbox', { name: 'TV' }));
    await user.click(screen.getByText('DAB+'));

    expect(getToggle('Hide filters')).toHaveAttribute('aria-expanded', 'true');
  });
});
