import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import { ScreenHeading } from './components';

export function AuthDialog({ title, children }: { title: string; children: ReactNode }) {
    return <>
        <Box aria-hidden sx={{ minHeight: '100dvh', bgcolor: 'primary.light' }} />
        <Dialog open disableEscapeKeyDown aria-labelledby="screen-heading" slotProps={{ paper: {
            sx: { borderRadius: '16px', borderStyle: 'solid', borderWidth: '1.4px 5px', borderColor: '#334155' },
        } }}>
            <ScreenHeading title={title} />
            {children}
        </Dialog>
    </>;
}
