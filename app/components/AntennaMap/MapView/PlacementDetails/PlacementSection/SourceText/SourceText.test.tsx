import { render, screen, userEvent } from '@/test/test-utils';

import { SourceText } from './SourceText';

const TEXT =
  'Ministry FM list https://digital.gob.es/fm/list.xlsx: site EIBAR; coord confidence: low';

/** jsdom has no layout: fake the clamped paragraph being taller than its box. */
function stubOverflow(overflows: boolean): void {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(overflows ? 60 : 30);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(30);
}

describe('SourceText', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a labelled source with its URLs as external links', () => {
    render(<SourceText text={TEXT} />);

    expect(screen.getByRole('heading', { name: 'Source' })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'https://digital.gob.es/fm/list.xlsx' });
    expect(link).toHaveAttribute('href', 'https://digital.gob.es/fm/list.xlsx');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.closest('p')).toHaveTextContent(TEXT);
  });

  it('has no toggle when the text fits in 3 lines', () => {
    stubOverflow(false);
    render(<SourceText text={TEXT} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('expands and collapses a long text', async () => {
    stubOverflow(true);
    const user = userEvent.setup();
    render(<SourceText text={TEXT} />);

    const toggle = screen.getByRole('button', { name: 'Show more' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);

    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    await user.click(screen.getByRole('button', { name: 'Show less' }));

    expect(screen.getByRole('button', { name: 'Show more' })).toBeInTheDocument();
  });
});
