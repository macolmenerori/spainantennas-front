import { Route, Routes } from 'react-router';

import Layout from '@/components/Layout/Layout';
import { render, screen } from '@/test/test-utils';

describe('Layout', () => {
  it('renders the navbar and the route content inside main', () => {
    render(
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<p>Page content</p>} />
        </Route>
      </Routes>
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toContainElement(screen.getByText('Page content'));
  });
});
