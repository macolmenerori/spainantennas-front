import i18n from '@/i18n';
import { act, render, screen } from '@/test/test-utils';

import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it.each([
    ['active', 'Active'],
    ['inactive', 'Inactive'],
    ['unknown', 'Unknown']
  ] as const)('labels the %s status', (status, label) => {
    render(<StatusBadge status={status} />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('translates the label', async () => {
    render(<StatusBadge status="active" />);

    await act(async () => {
      await i18n.changeLanguage('es');
    });

    expect(screen.getByText('Activo')).toBeInTheDocument();
  });

  it('uses a different color per status', () => {
    render(
      <>
        <StatusBadge status="active" />
        <StatusBadge status="inactive" />
        <StatusBadge status="unknown" />
      </>
    );

    const colors = ['Active', 'Inactive', 'Unknown'].map(
      (label) => getComputedStyle(screen.getByText(label)).color
    );
    expect(new Set(colors).size).toBe(3);
  });
});
