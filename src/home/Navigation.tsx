import { Link as RouterLink, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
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

const navigation = [
    { path: '/overview', label: 'Home', Icon: HomeIcon },
    { path: '/history', label: 'History', Icon: HistoryIcon },
    { path: '/maintenance', label: 'Maintenance', mobileLabel: 'Upkeep', Icon: EventRepeatIcon },
    { path: '/assets', label: 'Assets', desktopOnly: true, Icon: Inventory2Outlined },
    { path: '/projects', label: 'Projects', desktopOnly: true, Icon: FolderOutlined },
    { path: '/settings', label: 'Settings', Icon: SettingsIcon },
];

const mobileNavigation = navigation.filter(tab => !tab.desktopOnly);

export function DesktopNavigation({ household }: { household: string }) {
    const { pathname } = useLocation();
    return <Box component="nav" aria-label="Desktop navigation" sx={{
        display: { xs: 'none', md: 'block' }, borderRight: '1px solid', borderColor: 'divider', bgcolor: 'background.paper',
    }}>
        <Box sx={{
            position: 'sticky', top: 'calc(49px + env(safe-area-inset-top, 0px))',
            maxHeight: 'calc(100dvh - 49px - env(safe-area-inset-top, 0px))', overflowY: 'auto', px: 1.25, py: 2,
        }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ px: 1.5, pb: 1.5, overflowWrap: 'anywhere' }}>
                {household}
            </Typography>
            <List disablePadding>
                {navigation.map(({ path, label, Icon }) => {
                    const active = pathname === path;
                    return <ListItem disablePadding key={path} sx={{ mb: 0.5 }}>
                        <ListItemButton component={RouterLink} to={path} selected={active}
                            aria-current={active ? 'page' : undefined}
                            sx={{
                                minHeight: 46, borderRadius: 2.5, px: 1.5,
                                color: active ? 'primary.main' : 'text.primary',
                                '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
                            }}>
                            <ListItemIcon sx={{ minWidth: 34, color: 'inherit' }}><Icon fontSize="small" /></ListItemIcon>
                            <Typography variant="body2" fontWeight={active ? 700 : 500}>{label}</Typography>
                        </ListItemButton>
                    </ListItem>;
                })}
            </List>
        </Box>
    </Box>;
}

export function FloatingTabBar() {
    const { pathname } = useLocation();
    const activePath = pathname === '/assets' || pathname === '/projects' ? '/overview' : pathname;
    const activeIndex = mobileNavigation.findIndex(tab => activePath === tab.path);
    return <Paper component="nav" aria-label="Main navigation" variant="outlined" elevation={0}
        sx={theme => ({
            position: 'fixed', left: 12, right: 12, bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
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
                aria-current={selected ? (pathname === path ? 'page' : 'location') : undefined}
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
    </Paper>;
}
