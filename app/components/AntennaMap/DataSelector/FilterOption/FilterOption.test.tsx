import { FilterOption } from '@/components/AntennaMap/DataSelector/FilterOption/FilterOption';
import { render, screen, userEvent } from '@/test/test-utils';

function renderOption(props: { checked?: boolean; dotColor?: string } = {}): {
  onChange: ReturnType<typeof vi.fn<(checked: boolean) => void>>;
  container: HTMLElement;
} {
  const onChange = vi.fn<(checked: boolean) => void>();
  const { container } = render(
    <FilterOption
      label="FM"
      checked={props.checked ?? false}
      onChange={onChange}
      dotColor={props.dotColor}
    />
  );
  return { onChange, container };
}

describe('FilterOption', () => {
  it('renders a labelled checkbox in the given state', () => {
    renderOption({ checked: true });

    expect(screen.getByRole('checkbox', { name: 'FM' })).toBeChecked();
  });

  it('reports the next state from the checkbox and from its label', async () => {
    const user = userEvent.setup();
    const { onChange } = renderOption();

    await user.click(screen.getByRole('checkbox', { name: 'FM' }));
    await user.click(screen.getByText('FM'));

    expect(onChange.mock.calls).toEqual([[true], [true]]);
  });

  it('shows the color dot only when given a color', () => {
    const withDot = renderOption({ dotColor: 'rgb(1, 2, 3)' });
    expect(withDot.container.querySelector('[aria-hidden]')).not.toBeNull();
  });

  it('has no dot without a color', () => {
    const { container } = renderOption();

    expect(container.querySelector('[aria-hidden]')).toBeNull();
  });
});
