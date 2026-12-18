import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Paper, { type PaperProps } from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export function Brand({ to = '/' }: { to?: string }) {
    return <Link component={RouterLink} to={to} color="inherit" underline="none" aria-label="simpleHome"
        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, whiteSpace: 'nowrap' }}>
        <Box component="img" src="/simplehome.svg" alt="" sx={{ width: 30, height: 30 }} />
        <Typography component="span" variant="h6" sx={{ fontWeight: 300 }}>simple<Typography component="span"
            variant="inherit" color="primary" sx={{ fontWeight: 700 }}>Home</Typography></Typography>
    </Link>;
}

export function Surface({ sx, variant = 'elevation', ...props }: PaperProps) {
    return <Paper
        {...props}
        variant={variant}
        elevation={variant === 'elevation' ? 3 : 0}
        sx={[
            { px: 2, py: 1.5, minWidth: 0, borderRadius: 3, border: '1px solid', borderColor: 'divider' },
            ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ]}
    />;
}

export const visuallyHidden = {
    position: 'absolute', width: '1px', height: '1px', m: '-1px', p: 0,
    overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap',
};

export function ScreenHeading({ title }: { title: string }) {
    return <Box component="h1" id="screen-heading" sx={visuallyHidden}>{title}</Box>;
}

export function SectionHeading({ title, icon, children }: { title: string; icon?: ReactNode; children?: ReactNode }) {
    return <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}>
            {icon && <Box aria-hidden sx={{ display: 'flex', color: 'primary.main' }}>{icon}</Box>}
            <Typography component="h2" variant="subtitle1">{title}</Typography>
        </Stack>{children}
    </Stack>;
}

export function Progress({ label }: { label: string }) {
    return <Stack role="status" direction="row" sx={{ alignItems: 'center', gap: 1.25, py: 1 }}>
        <CircularProgress size={18} aria-hidden />
        <Typography color="text.secondary" variant="body2">{label}</Typography>
    </Stack>;
}

export function PageProgress({ label, fullScreen = false }: { label: string; fullScreen?: boolean }) {
    return <Box component={fullScreen ? 'main' : 'div'} sx={{ display: 'grid', placeItems: 'center', minHeight: fullScreen ? '100dvh' : '60dvh' }}>
        <Box role="status">
            <CircularProgress aria-hidden />
            <Box component="span" sx={visuallyHidden}>{label}</Box>
        </Box>
    </Box>;
}

export function SelectField({ children, ...props }: TextFieldProps) {
    return <TextField {...props} select slotProps={{ inputLabel: { shrink: true }, select: { native: true } }}>{children}</TextField>;
}

export const fieldColumns = {
    display: 'grid',
    gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
    gap: 1.5,
};

export const dialogRows = {
    display: 'grid', gap: 1, alignItems: 'center',
    gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr) auto',
};
