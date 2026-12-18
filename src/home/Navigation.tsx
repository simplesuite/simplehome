import { useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ButtonBase from '@mui/material/ButtonBase';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import HomeIcon from '@mui/icons-material/Home';
import HistoryIcon from '@mui/icons-material/History';
import EventRepeatIcon from '@mui/icons-material/EventRepeat';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import SettingsIcon from '@mui/icons-material/Settings';
import AddIcon from '@mui/icons-material/Add';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import NotificationAddOutlined from '@mui/icons-material/NotificationAddOutlined';
import type { EditorState } from './Editors';

const navigation = [
    { path: '/overview', label: 'Home', Icon: HomeIcon },
    { path: '/history', label: 'History', desktopOnly: true, Icon: HistoryIcon },
    { path: '/maintenance', label: 'Maintenance', mobileLabel: 'Upkeep', Icon: EventRepeatIcon },
    { path: '/assets', label: 'Assets', Icon: Inventory2Outlined },
    { path: '/projects', label: 'Projects', Icon: FolderOutlined },
    { path: '/settings', label: 'Settings', desktopOnly: true, Icon: SettingsIcon },
];

const mobileNavigation = navigation.filter(tab => !tab.desktopOnly);
const quickAdd: { label: string; Icon: typeof AddIcon; state: EditorState }[] = [
    { label: 'Log work', Icon: BuildOutlined, state: { kind: 'log' } },
    { label: 'Add reminder', Icon: NotificationAddOutlined, state: { kind: 'reminder' } },
    { label: 'Add asset', Icon: Inventory2Outlined, state: { kind: 'asset' } },
    { label: 'Add project', Icon: FolderOutlined, state: { kind: 'project' } },
];
const settingsPath = (pathname: string) => pathname === '/reports' ? '/settings' : pathname;

export function DesktopNavigation({ household, userId, fullName }: { household: string; userId: string; fullName: string }) {
    const { pathname } = useLocation();
    const names = fullName.trim().split(/\s+/);
    const initials = [names[0]?.[0], names.length > 1 ? names.at(-1)?.[0] : ''].join('').toUpperCase();
    return <Box component="aside" sx={{
        display: { xs: 'none', md: 'block' }, borderRight: '1px solid', borderColor: 'divider', bgcolor: 'background.paper',
    }}>
        <Box sx={{
            position: 'sticky', top: 'var(--workspace-top-offset)',
            height: 'calc(100dvh - var(--workspace-top-offset))', overflowY: 'auto', px: 1.25, py: 2,
            display: 'flex', flexDirection: 'column',
        }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ px: 1.5, pb: 1.5, overflowWrap: 'anywhere' }}>
                {household}
            </Typography>
            <Box component="nav" aria-label="Desktop navigation">
                <List disablePadding>
                    {navigation.map(({ path, label, Icon }) => {
                        const active = settingsPath(pathname) === path;
                        return <ListItem disablePadding key={path} sx={{ mb: 0.5 }}>
                            <ListItemButton component={RouterLink} to={path} selected={active}
                                aria-current={active ? 'page' : undefined}
                                sx={{
                                    minHeight: 46, borderRadius: 2.5, px: 1.5,
                                    color: active ? 'primary.main' : 'text.primary',
                                    '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
                                }}>
                                <ListItemIcon sx={{ minWidth: 34, color: 'inherit' }}><Icon fontSize="small" /></ListItemIcon>
                                <Typography variant="body2" sx={{ fontWeight: active ? 700 : 500 }}>{label}</Typography>
                            </ListItemButton>
                        </ListItem>;
                    })}
                </List>
            </Box>
            <Box sx={{
                mt: 'auto', px: 1.5, pt: 1.5, borderTop: 1, borderColor: 'divider',
                display: 'flex', alignItems: 'center', gap: 1.25,
            }}>
                <Avatar alt=""
                    src={userId ? 'https://api.dicebear.com/9.x/shapes/svg?seed=' + encodeURIComponent(userId) : undefined}
                    slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                    sx={{ width: 32, height: 32, fontSize: 12, flexShrink: 0,
                        bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700 }}>
                    {initials || '?'}
                </Avatar>
                <Typography noWrap variant="body2" title={fullName || 'User'} sx={{ fontWeight: 600 }}>{fullName || 'User'}</Typography>
            </Box>
        </Box>
    </Box>;
}

export function FloatingTabBar({ add, disabled }: { add: (state: EditorState) => void; disabled: boolean }) {
    const { pathname } = useLocation();
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const activeIndex = mobileNavigation.findIndex(tab => pathname === tab.path);
    return <>
        <Fab color="primary" size="medium" aria-label="Add" aria-haspopup="menu" aria-expanded={anchor ? true : undefined}
            disabled={disabled} onClick={event => setAnchor(event.currentTarget)}
            sx={theme => ({
                display: { xs: 'inline-flex', md: 'none' }, position: 'fixed', left: '50%', transform: 'translateX(-50%)',
                bottom: 'calc(48px + env(safe-area-inset-bottom, 0px))', zIndex: theme.zIndex.appBar + 1, boxShadow: 6,
            })}><AddIcon /></Fab>
        <Menu open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }} transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            slotProps={{ paper: { sx: { borderRadius: 4, mt: -1, minWidth: 200 } } }}>
            {quickAdd.map(({ label, Icon, state }) => <MenuItem key={label} sx={{ gap: 1.5, minHeight: 48 }}
                onClick={() => { setAnchor(null); add(state); }}>
                <Icon fontSize="small" color="primary" />{label}
            </MenuItem>)}
        </Menu>
        <Paper component="nav" aria-label="Main navigation" variant="outlined" elevation={0}
        sx={theme => ({
            position: 'fixed', left: 'calc(12px + env(safe-area-inset-left, 0px))', right: 'calc(12px + env(safe-area-inset-right, 0px))',
            bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
            mx: 'auto', zIndex: theme.zIndex.appBar, maxWidth: 600, borderRadius: '30px',
            p: 0.5, display: { xs: 'grid', md: 'none' }, gridTemplateColumns: `repeat(${mobileNavigation.length}, minmax(0, 1fr))`,
            gap: 0.5, backdropFilter: 'blur(12px)',
            bgcolor: `rgb(${theme.vars!.palette.background.paperChannel} / 0.90)`,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            ...theme.applyStyles('dark', {
                bgcolor: `rgb(${theme.vars!.palette.background.paperChannel} / 0.82)`,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.24)',
            }),
        })}>
        <Box aria-hidden sx={{
            pointerEvents: 'none', position: 'absolute', inset: '4px auto 4px 4px',
            width: `calc((100% - ${(mobileNavigation.length + 1) * 4}px) / ${mobileNavigation.length})`,
            borderRadius: '30px', bgcolor: 'primary.main', opacity: activeIndex < 0 ? 0 : 1,
            transform: `translateX(calc(${Math.max(0, activeIndex)} * (100% + 4px)))`,
            transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        }} />
        {mobileNavigation.map(({ path, label, mobileLabel, Icon }, index) => {
            const title = mobileLabel ?? label;
            const selected = index === activeIndex;
            return <ButtonBase key={path} component={RouterLink} to={path} aria-label={title}
                aria-current={selected ? 'page' : undefined}
                sx={{
                    minHeight: 50, minWidth: 0, borderRadius: '30px', gap: selected ? 0.5 : 0,
                    color: selected ? 'primary.contrastText' : 'text.secondary',
                    transition: 'color 280ms ease',
                    '&:hover, &.Mui-focusVisible': { bgcolor: selected ? 'transparent' : 'action.hover' },
                    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                }}>
                <Icon sx={{ fontSize: 22, flexShrink: 0 }} />
                <Typography component="span" variant="caption" sx={{
                    fontSize: 11, lineHeight: 1, fontWeight: 600, overflow: 'hidden', whiteSpace: 'nowrap',
                    maxWidth: selected ? 90 : 0, opacity: selected ? 1 : 0,
                    transition: 'max-width 280ms ease, opacity 180ms ease',
                    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                }}>{title}</Typography>
            </ButtonBase>;
        })}
    </Paper>
    </>;
}
