import { render, screen, userEvent } from '@/test/test-utils';

import { MapErrorCard } from './MapErrorCard';

describe('MapErrorCard', () => {
  it('shows the error message as an alert', () => {
    render(<MapErrorCard onRetry={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('The map could not be loaded.');
  });

  it('calls onRetry when Retry is clicked', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<MapErrorCard onRetry={onRetry} />);

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
