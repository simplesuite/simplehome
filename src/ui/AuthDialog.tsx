import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import { ScreenHeading } from './components';

export function AuthDialog({ title, children }: { title: string; children: ReactNode }) {
    return <>
        <Box aria-hidden sx={{ minHeight: '100dvh', bgcolor: { xs: 'background.default', md: 'primary.light' } }} />
        <Dialog open aria-labelledby="screen-heading" slotProps={{ paper: {
            sx: {
                m: { xs: 1.5, sm: 4 }, maxWidth: { xs: 'calc(100% - 24px)', sm: 'calc(100% - 64px)' },
                maxHeight: { xs: 'calc(100% - 24px)', sm: 'calc(100% - 64px)' },
                borderRadius: '16px', borderStyle: 'solid', borderWidth: '1.4px 5px', borderColor: 'divider',
            },
        } }}>
            <ScreenHeading title={title} />
            {children}
        </Dialog>
    </>;
}
