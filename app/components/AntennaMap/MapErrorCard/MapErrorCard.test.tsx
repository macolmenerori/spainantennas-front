import { render, screen, userEvent } from '@/test/test-utils';

import { MapErrorCard } from './MapErrorCard';

describe('MapErrorCard', () => {
  it('shows the given message as an alert', () => {
    render(<MapErrorCard message="Something failed." onRetry={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Something failed.');
  });

  it('calls onRetry when Retry is clicked', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<MapErrorCard message="Something failed." onRetry={onRetry} />);

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
