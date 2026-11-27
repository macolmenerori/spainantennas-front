import React from 'react';
import { Outlet } from 'react-router';

import Box from '@mui/material/Box';

import { Navbar } from '@/components/Navbar/Navbar';

/** App shell: fixed-height navbar over a main area that fills the rest of the viewport. */
export default function Layout(): React.JSX.Element {
  return (
    <Box sx={{ height: '100dvh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Navbar />
      {/* minHeight 0 lets main shrink inside the flex column; pages that scroll (About) scroll here. */}
      <Box component="main" sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
