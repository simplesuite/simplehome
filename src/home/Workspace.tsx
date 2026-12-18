import { useEffect, useState, type ReactNode } from 'react';
import { Link as RouterLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useColorScheme, type Theme } from '@mui/material/styles';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import Add from '@mui/icons-material/Add';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import CheckCircle from '@mui/icons-material/CheckCircle';
import RadioButtonUnchecked from '@mui/icons-material/RadioButtonUnchecked';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import SettingsBrightness from '@mui/icons-material/SettingsBrightness';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import PaletteOutlined from '@mui/icons-material/PaletteOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import PersonAddAltOutlined from '@mui/icons-material/PersonAddAltOutlined';
import LightbulbOutlined from '@mui/icons-material/LightbulbOutlined';
import StorageOutlined from '@mui/icons-material/StorageOutlined';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import YardOutlined from '@mui/icons-material/YardOutlined';
import KitchenOutlined from '@mui/icons-material/KitchenOutlined';
import BathtubOutlined from '@mui/icons-material/BathtubOutlined';
import GarageOutlined from '@mui/icons-material/GarageOutlined';
import ThermostatOutlined from '@mui/icons-material/ThermostatOutlined';
import WaterDropOutlined from '@mui/icons-material/WaterDropOutlined';
import RoofingOutlined from '@mui/icons-material/RoofingOutlined';
import ElectricalServicesOutlined from '@mui/icons-material/ElectricalServicesOutlined';
import BedOutlined from '@mui/icons-material/BedOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import ChevronRight from '@mui/icons-material/ChevronRight';
import HistoryIcon from '@mui/icons-material/History';
import MoreVert from '@mui/icons-material/MoreVert';
import Check from '@mui/icons-material/Check';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import AccessTime from '@mui/icons-material/AccessTime';
import Close from '@mui/icons-material/Close';
import WarningAmber from '@mui/icons-material/WarningAmber';
import EventRepeat from '@mui/icons-material/EventRepeat';
import AddCircleOutlined from '@mui/icons-material/AddCircleOutlined';
import LinearProgress from '@mui/material/LinearProgress';
import IconButton from '@mui/material/IconButton';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';
import OpenInNew from '@mui/icons-material/OpenInNew';
import { Brand, PageProgress, ScreenHeading, SectionHeading, SelectField, Surface, visuallyHidden } from '../ui/components';
import { additionalPropertyMessage, type HomeSubscription } from '../lib/plan';
import { DesktopNavigation, FloatingTabBar } from './Navigation';
import { downloadHistoryCsv, downloadHouseholdJson } from './exports';
import { Editor, Dialog, field, requiredText, type EditorState } from './Editors';
import { PropertyReport } from './PropertyReport';
import { SubscriptionSettings } from './SubscriptionSettings';
import { InviteMemberDialog } from './Invitations';
import {
    byDue, createInvite, dateLabel, daysAfter, effectiveDue, errorMessage, money, readHome, readMembers, readOutgoingInvites,
    removeMember, today, type Household, type HomeData, type InviteCandidate, type Member, type Project, type Reminder, type WorkLog,
} from './data';

type OpenEditor = (state: EditorState) => void;
type PageProps = { data: HomeData; edit: OpenEditor };

const grid = {
    display: 'grid', gap: 2, alignItems: 'start',
    gridTemplateColumns: {
        xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))',
    },
};
const splitColumns = {
    display: 'grid', gap: 2, alignItems: 'start',
    gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 3fr) minmax(0, 2fr)' },
};

const row = {
    gap: 1.25, alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap',
    py: 1.5, overflowWrap: 'anywhere',
    '& + .MuiListItem-root': { borderTop: '1px solid', borderColor: 'divider' },
};
const noteStyle = { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' };
const actionStyles = { flexWrap: 'wrap', alignItems: 'center', gap: 0.5 } as const;

function Empty({ children }: { children: string }) {
    return <Typography color="text.secondary" variant="body2" sx={{ py: 1.5 }}>{children}</Typography>;
}

const areaIcons: [RegExp, typeof BuildOutlined][] = [
    [/kitchen|appliance/i, KitchenOutlined], [/bath|shower|toilet/i, BathtubOutlined],
    [/garage|shop/i, GarageOutlined], [/yard|lawn|garden|deck|patio|outdoor/i, YardOutlined],
    [/hvac|furnace|heat|cool|air|thermostat|filter/i, ThermostatOutlined], [/plumb|water|pipe|sump|hose/i, WaterDropOutlined],
    [/roof|gutter|exterior|siding|window/i, RoofingOutlined], [/electric|light|outlet|panel/i, ElectricalServicesOutlined],
    [/bed|living|bedroom|basement|attic/i, BedOutlined],
];
function AreaIcon({ area, title, fallback: Fallback = BuildOutlined, ...props }: {
    area?: string; title?: string; fallback?: typeof BuildOutlined; fontSize?: 'small' | 'medium';
}) {
    const text = `${area ?? ''} ${title ?? ''}`;
    const Icon = areaIcons.find(([pattern]) => pattern.test(text))?.[1] ?? Fallback;
    return <Icon {...props} />;
}

function IconBadge({ children, color = 'primary' }: { children: ReactNode; color?: 'primary' | 'error' | 'warning' | 'inherit' }) {
    return <Box aria-hidden sx={theme => ({
        display: 'grid', placeItems: 'center', width: 38, height: 38, flexShrink: 0, borderRadius: '12px',
        color: color === 'inherit' ? 'text.secondary' : `${color}.main`,
        bgcolor: color === 'inherit' ? 'action.hover' : `rgb(${theme.vars!.palette[color].mainChannel} / 0.12)`,
    })}>{children}</Box>;
}

function PageActions({ children }: { children: ReactNode }) {
    return <Stack direction="row" sx={{ ...actionStyles, justifyContent: 'flex-end' }}>{children}</Stack>;
}

function EntryButton({ children, onClick }: { children: string; onClick: () => void }) {
    return <ButtonBase onClick={onClick} sx={{
        borderRadius: 1, fontWeight: 700, textAlign: 'left', lineHeight: 1.4,
        '&:hover, &.Mui-focusVisible': { color: 'primary.main', textDecoration: 'underline' },
    }}>{children}</ButtonBase>;
}

function LogDetails({ log }: { log: WorkLog }) {
    return <>
        {log.notes && <Typography variant="body2" sx={noteStyle}>{log.notes}</Typography>}
        {log.cost_items.length > 0 && <Stack component="ul" sx={{
            listStyle: 'none', borderLeft: '2px solid', borderColor: 'divider', m: 0, pl: 1.25,
        }}>
            {log.cost_items.map((item, index) => <Typography component="li" variant="caption"
                color="text.secondary" key={index}>{item.label} · {money(item.cents)}</Typography>)}
        </Stack>}
    </>;
}

function LogRows({ logs, data, edit }: PageProps & { logs: WorkLog[] }) {
    return <List disablePadding>
        {logs.map(log => {
            const asset = data.assets.find(item => item.id === log.asset_id);
            const project = data.projects.find(item => item.id === log.project_id);
            const names = [log.area, asset?.name, project?.name].filter(Boolean);
            return <ListItem disableGutters key={log.id} sx={{ ...row, flexWrap: 'nowrap' }}>
                <IconBadge><AreaIcon area={log.area} title={log.title} fontSize="small" /></IconBadge>
                <Stack spacing={0.5} sx={{ alignItems: 'flex-start', flex: '1 1 0', minWidth: 0 }}>
                    <EntryButton onClick={() => edit({ kind: 'log', log })}>{log.title}</EntryButton>
                    <Typography variant="body2" color="text.secondary">{[dateLabel(log.worked_on), ...names].join(' · ')}</Typography>
                    <LogDetails log={log} />
                </Stack>
                {log.cost_cents !== null && <Chip size="small" variant="outlined" color="primary" label={money(log.cost_cents)} />}
            </ListItem>;
        })}
    </List>;
}

function ReminderActions({ reminder, edit }: { reminder: Reminder; edit: OpenEditor }) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const choose = (state: EditorState) => { setAnchor(null); edit(state); };
    return <Stack direction="row" sx={actionStyles}>
        <Button size="small" variant="outlined" aria-label={`Complete ${reminder.title}`}
            startIcon={<Check sx={{ mr: { xs: -1.25, sm: 0 } }} />}
            onClick={() => edit({ kind: 'log', reminder })}><Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Complete</Box></Button>
        <IconButton size="small" aria-label={`More actions for ${reminder.title}`} aria-haspopup="menu"
            onClick={event => setAnchor(event.currentTarget)}><MoreVert fontSize="small" /></IconButton>
        <Menu open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}>
            <MenuItem onClick={() => choose({ kind: 'delay', reminder })} sx={{ gap: 1.5 }}><AccessTime fontSize="small" />Delay</MenuItem>
            <MenuItem onClick={() => choose({ kind: 'dismiss', reminder })} sx={{ gap: 1.5 }}><Close fontSize="small" />Dismiss</MenuItem>
        </Menu>
    </Stack>;
}

type Urgency = 'overdue' | 'soon' | 'later' | 'closed';
const urgencyColor = { overdue: 'error', soon: 'warning', later: 'primary', closed: 'inherit' } as const;

function daysUntil(due: string) {
    return Math.round((new Date(due + 'T12:00:00').getTime() - new Date(today() + 'T12:00:00').getTime()) / 86400000);
}

function urgencyOf(reminder: Reminder): Urgency {
    if (reminder.closed) return 'closed';
    const days = daysUntil(effectiveDue(reminder));
    return days < 0 ? 'overdue' : days <= 7 ? 'soon' : 'later';
}

function dueText(reminder: Reminder) {
    const days = daysUntil(effectiveDue(reminder));
    const when = days < 0 ? `Overdue ${-days}d` : days === 0 ? 'Due today' : days === 1 ? 'Due tomorrow'
        : days <= 7 ? `Due in ${days}d` : 'Due ' + dateLabel(effectiveDue(reminder));
    return reminder.snoozed_until ? 'Delayed · ' + when : when;
}

function ReminderRows({ reminders, data, edit }: PageProps & { reminders: Reminder[] }) {
    return <List disablePadding>
        {reminders.map(reminder => {
            const asset = data.assets.find(item => item.id === reminder.asset_id);
            const previous = data.logs.find(log => log.reminder_id === reminder.id);
            const urgency = urgencyOf(reminder);
            const color = urgencyColor[urgency];
            return <ListItem disableGutters key={reminder.id} sx={{ ...row, flexWrap: 'nowrap', alignItems: 'center' }}>
                <IconBadge color={color}>{reminder.closed ? <Check fontSize="small" /> : urgency === 'overdue' ? <WarningAmber fontSize="small" />
                    : <AreaIcon area={reminder.area || asset?.area} title={reminder.title} fallback={EventRepeat} fontSize="small" />}</IconBadge>
                <Stack spacing={0.25} sx={{ alignItems: 'flex-start', flex: '1 1 0', minWidth: 0 }}>
                    <EntryButton onClick={() => edit({ kind: 'reminder', reminder })}>{reminder.title}</EntryButton>
                    <Typography variant="body2" color="text.secondary">
                        {reminder.closed ? 'Closed' : <Box component="span" sx={{
                            color: color === 'inherit' ? 'inherit' : `${color}.main`, fontWeight: urgency === 'later' ? 400 : 700,
                        }}>{dueText(reminder)}</Box>}
                        {[reminder.area, asset?.name].filter(Boolean).map((part, index) => <span key={index}> · {part}</span>)}
                    </Typography>
                    {previous && <Typography variant="caption" color="text.secondary" sx={noteStyle}>
                        Last logged {dateLabel(previous.worked_on)}{previous.cost_cents !== null && ' · ' + money(previous.cost_cents)}
                        {previous.notes && ' · ' + previous.notes}
                    </Typography>}
                </Stack>
                {!reminder.closed && <ReminderActions reminder={reminder} edit={edit} />}
            </ListItem>;
        })}
    </List>;
}

function projectSpending(project: Project, logs: WorkLog[]) {
    const amounts = logs.filter(log => log.project_id === project.id && log.cost_cents !== null);
    if (!amounts.length) return null;
    return amounts.reduce((sum, log) => sum + (log.cost_cents ?? 0), 0);
}

function SummaryTile({ to, value, label, tone }: { to: string; value: string; label: string; tone?: 'error' | 'warning' }) {
    return <ButtonBase component={RouterLink} to={to} aria-label={`${label}: ${value}`} sx={theme => ({
        flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', px: 1.5, py: 1.25, borderRadius: 3,
        border: '1px solid', borderColor: tone ? `${tone}.main` : 'divider', bgcolor: 'background.paper',
        color: tone ? `${tone}.main` : 'text.primary', minWidth: 0,
        ...(tone && { bgcolor: `rgb(${theme.vars!.palette[tone].mainChannel} / 0.1)` }),
    })}>
        <Typography component="span" variant="h6" sx={{ lineHeight: 1.15 }}>{value}</Typography>
        <Typography component="span" variant="caption" sx={{ color: tone ? 'inherit' : 'text.secondary' }}>{label}</Typography>
    </ButtonBase>;
}

function ProjectCard({ project, data }: { project: Project; data: HomeData }) {
    const spent = projectSpending(project, data.logs);
    const done = project.checklist.filter(step => step.done).length;
    const total = project.checklist.length;
    return <ButtonBase component={RouterLink} to={`/projects#${project.id}`} sx={{
        flex: '0 0 auto', width: { xs: 168, md: 'auto' }, display: 'block', textAlign: 'left',
        p: 1.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper',
    }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
            <FolderOutlined fontSize="small" color="primary" />
            <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>{project.name}</Typography>
        </Stack>
        <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.75 }}>
            {[total ? `${done} of ${total} steps` : project.status === 'planned' ? 'Planned' : 'In progress',
                spent !== null && money(spent)].filter(Boolean).join(' · ')}
        </Typography>
        {total > 0 && <LinearProgress variant="determinate" value={(done / total) * 100}
            aria-label={`${done} of ${total} steps complete`} sx={{ height: 6, borderRadius: 3 }} />}
    </ButtonBase>;
}

function Overview({ data, edit, household }: PageProps & { household: Household }) {
    const now = today();
    const open = data.reminders.filter(item => !item.closed);
    const upcoming = [...open].sort(byDue).slice(0, 4);
    const overdue = open.filter(item => effectiveDue(item) < now).length;
    const week = open.filter(item => effectiveDue(item) >= now && effectiveDue(item) <= daysAfter(now, 7)).length;
    const spent = data.logs.filter(log => log.worked_on.startsWith(now.slice(0, 4)))
        .reduce((sum, log) => sum + (log.cost_cents ?? 0), 0);
    const activeProjects = data.projects.filter(item => item.status !== 'complete').slice(0, 4);
    return <Stack spacing={2} useFlexGap>
        <Stack direction="row" sx={{ display: { md: 'none' }, alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Typography variant="subtitle1" noWrap sx={{ minWidth: 0 }}>{household.name}</Typography>
            <IconButton component={RouterLink} to="/settings" aria-label="Settings"><SettingsOutlined /></IconButton>
        </Stack>
        <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            <SummaryTile to="/maintenance" value={String(overdue)} label="Overdue" tone={overdue ? 'error' : undefined} />
            <SummaryTile to="/maintenance" value={String(week)} label="Due this week" tone={week ? 'warning' : undefined} />
            <SummaryTile to="/history" value={money(spent)} label={`Spent ${now.slice(0, 4)}`} />
        </Box>
        <Box sx={{
            ...splitColumns,
            gridTemplateAreas: { xs: '"upcoming" "projects" "history"', md: '"upcoming history" "projects projects"', lg: '"upcoming history" "projects history"' },
            gridTemplateColumns: { ...splitColumns.gridTemplateColumns, md: 'repeat(2, minmax(0, 1fr))' },
            gridTemplateRows: { lg: 'min-content 1fr' },
        }}>
            <Surface component="section" sx={{ gridArea: 'upcoming' }}>
                <SectionHeading title="Upcoming maintenance" icon={<EventRepeat fontSize="small" />}>
                    <Button size="small" component={RouterLink} to="/maintenance" endIcon={<ChevronRight />}>All upkeep</Button>
                </SectionHeading>
                {upcoming.length ? <ReminderRows reminders={upcoming} data={data} edit={edit} />
                    : <Empty>No upcoming reminders. Add one when there’s something you want to remember.</Empty>}
            </Surface>
            <Box component="section" sx={{ gridArea: 'projects', minWidth: 0 }}>
                <SectionHeading title="Active projects" icon={<FolderOutlined fontSize="small" />}>
                    <Button size="small" component={RouterLink} to="/projects" endIcon={<ChevronRight />}>Projects</Button>
                </SectionHeading>
                {activeProjects.length ? <Stack direction="row" sx={{ gap: 1, mt: 1, overflowX: 'auto', pb: 0.5 }}>
                    {activeProjects.map(project => <ProjectCard key={project.id} project={project} data={data} />)}
                </Stack> : <Surface sx={{ mt: 1 }}><Empty>Add a project to track work that takes several steps.</Empty></Surface>}
            </Box>
            <Surface component="section" sx={{ gridArea: 'history' }}>
                <SectionHeading title="Recent work" icon={<BuildOutlined fontSize="small" />}>
                    <Button size="small" component={RouterLink} to="/history" startIcon={<HistoryIcon />}>History</Button>
                </SectionHeading>
                {data.logs.length ? <LogRows logs={data.logs.slice(0, 5)} data={data} edit={edit} />
                    : <Empty>Work you log will show up here.</Empty>}
            </Surface>
        </Box>
    </Stack>;
}

function HistoryTable({ logs, data, edit }: PageProps & { logs: WorkLog[] }) {
    return <Table aria-label="Work history" sx={{
        tableLayout: 'fixed',
        '& .MuiTableCell-root': { px: 1.25, verticalAlign: 'top', overflowWrap: 'anywhere', borderColor: 'divider' },
        '& .MuiTableCell-head': { bgcolor: 'action.hover', fontWeight: 700 },
    }}>
        <TableHead>
            <TableRow>
                <TableCell scope="col" sx={{ width: '14%' }}>Date</TableCell>
                <TableCell scope="col" sx={{ width: '42%' }}>Work</TableCell>
                <TableCell scope="col" sx={{ width: '14%' }}>Area</TableCell>
                <TableCell scope="col" sx={{ width: '18%' }}>Asset or project</TableCell>
                <TableCell scope="col" sx={{ width: '12%' }} align="right">Cost (USD)</TableCell>
            </TableRow>
        </TableHead>
        <TableBody>
            {logs.map(log => {
                const asset = data.assets.find(item => item.id === log.asset_id);
                const project = data.projects.find(item => item.id === log.project_id);
                return <TableRow hover key={log.id} onClick={event => {
                    if (event.detail > 0 && window.getSelection()?.isCollapsed === false) return;
                    edit({ kind: 'log', log });
                }} sx={{
                    cursor: 'pointer',
                    '&:focus-within': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
                }}>
                    <TableCell><time dateTime={log.worked_on}>{dateLabel(log.worked_on)}</time></TableCell>
                    <TableCell component="th" scope="row">
                        <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>{log.title}</Typography>
                            <Box component="button" type="button" aria-label={`Edit work entry: ${log.title}`} sx={visuallyHidden} />
                            <LogDetails log={log} />
                        </Stack>
                    </TableCell>
                    <TableCell>{log.area || '—'}</TableCell>
                    <TableCell>
                        {asset && <Typography variant="body2">{asset.name}</Typography>}
                        {project && <Typography variant="body2">{project.name}</Typography>}
                        {!asset && !project && '—'}
                    </TableCell>
                    <TableCell align="right" aria-label={log.cost_cents === null ? 'Cost not recorded' : undefined}
                        sx={{ fontVariantNumeric: 'tabular-nums' }}>
                        {log.cost_cents === null ? '—' : money(log.cost_cents)}
                    </TableCell>
                </TableRow>;
            })}
        </TableBody>
    </Table>;
}

function History({ household, data, edit }: PageProps & { household: Household }) {
    const showTable = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
    const [search, setSearch] = useState('');
    const [area, setArea] = useState('');
    const [asset, setAsset] = useState('');
    const [project, setProject] = useState('');
    const areas = [...new Set(data.logs.map(log => log.area).filter(Boolean))].sort();
    const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const logs = data.logs.filter(log => {
        if ((area && log.area !== area) || (asset && log.asset_id !== asset) || (project && log.project_id !== project)) return false;
        const text = [
            log.title, log.notes, log.area, ...log.cost_items.map(item => item.label),
            data.assets.find(item => item.id === log.asset_id)?.name, data.projects.find(item => item.id === log.project_id)?.name,
        ].join(' ').toLowerCase();
        return terms.every(term => text.includes(term));
    });
    return <>
        <Surface component="section">
            <Box sx={{ display: 'grid', gap: 1.25, mb: 1, gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))', sm: 'minmax(12rem, 1.65fr) repeat(3, minmax(0, 1fr))',
            } }}>
                <TextField label="Search" type="search" value={search} onChange={event => setSearch(event.target.value)}
                    placeholder="Work, materials, or notes" sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }} />
                <SelectField label="Area" value={area} onChange={event => setArea(event.target.value)}>
                    <option value="">All areas</option>{areas.map(name => <option key={name}>{name}</option>)}
                </SelectField>
                <SelectField label="Asset" value={asset} onChange={event => setAsset(event.target.value)}>
                    <option value="">All assets</option>{data.assets.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </SelectField>
                <SelectField label="Project" value={project} onChange={event => setProject(event.target.value)}>
                    <option value="">All projects</option>{data.projects.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </SelectField>
            </Box>
            <Stack direction="row" sx={{ ...actionStyles, justifyContent: showTable ? 'space-between' : 'flex-end', mb: 1 }}>
                {showTable && <Typography role="status" variant="body2" color="text.secondary">
                    {logs.length} {logs.length === 1 ? 'work entry' : 'work entries'}
                </Typography>}
                <Button size="small" startIcon={<DownloadOutlined />} disabled={!logs.length}
                    aria-label="Export CSV for the current History filters"
                    onClick={() => downloadHistoryCsv(household, logs, data)}>Export CSV</Button>
            </Stack>
            {logs.length === 0
                ? <Empty>{data.logs.length ? 'No work matches these filters.' : 'Your work history is empty. Log your first job or repair.'}</Empty>
                : showTable
                    ? <HistoryTable logs={logs} data={data} edit={edit} />
                    : <LogRows logs={logs} data={data} edit={edit} />}
        </Surface>
    </>;
}

function UpkeepGroup({ title, count, color, children }: { title: string; count: number; color: 'error' | 'warning' | 'primary'; children: ReactNode }) {
    return <Surface component="section" sx={{ borderLeft: '4px solid', borderLeftColor: `${color}.main` }}>
        <SectionHeading title={title} icon={color === 'error' ? <WarningAmber fontSize="small" /> : <EventRepeat fontSize="small" />}><Chip size="small" color={color} variant="outlined" label={count} /></SectionHeading>
        {children}
    </Surface>;
}

function Maintenance({ data, edit }: PageProps) {
    const active = data.reminders.filter(item => !item.closed).sort(byDue);
    const closed = data.reminders.filter(item => item.closed);
    const overdue = active.filter(item => urgencyOf(item) === 'overdue');
    const soon = active.filter(item => urgencyOf(item) === 'soon');
    const later = active.filter(item => urgencyOf(item) === 'later');
    const suggestions = [
        'Check gutters for clogs', 'Close hose bibs for winter', 'Flush the hot water tank',
    ].filter(title => !data.reminders.some(item => item.title.toLowerCase() === title.toLowerCase()));
    return <Stack spacing={2}>
        <Stack direction="row" sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'flex-end' }}>
            <Button variant="contained" startIcon={<Add />} onClick={() => edit({ kind: 'reminder' })}>Add reminder</Button>
        </Stack>
        {active.length === 0 && <Surface component="section"><Empty>No maintenance is scheduled.</Empty></Surface>}
        <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 3fr) minmax(0, 2fr)' } }}>
            <Stack spacing={2} sx={{ minWidth: 0 }}>
                {overdue.length > 0 && <UpkeepGroup title="Overdue" count={overdue.length} color="error">
                    <ReminderRows reminders={overdue} data={data} edit={edit} /></UpkeepGroup>}
                {soon.length > 0 && <UpkeepGroup title="Next 7 days" count={soon.length} color="warning">
                    <ReminderRows reminders={soon} data={data} edit={edit} /></UpkeepGroup>}
                {later.length > 0 && <UpkeepGroup title="Later" count={later.length} color="primary">
                    <ReminderRows reminders={later} data={data} edit={edit} /></UpkeepGroup>}
            </Stack>
            <Stack spacing={2} sx={{ minWidth: 0 }}>
                {suggestions.length > 0 && <Surface component="section">
                    <SectionHeading title="Suggestions" icon={<LightbulbOutlined fontSize="small" />} />
                    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mt: 1 }}>
                        {suggestions.map(title => <Chip key={title} label={title} variant="outlined" color="primary"
                            icon={<AddCircleOutlined />} onClick={() => edit({ kind: 'reminder', title, annual: true })} />)}
                    </Stack>
                </Surface>}
                {closed.length > 0 && <Surface component="section" sx={{ py: 0 }}>
                    <Accordion disableGutters elevation={0} sx={{ '&::before': { display: 'none' }, bgcolor: 'transparent' }}>
                        <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 0 }}>
                            <Typography variant="subtitle1">Closed reminders ({closed.length})</Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ px: 0, pt: 0 }}><ReminderRows reminders={closed} data={data} edit={edit} /></AccordionDetails>
                    </Accordion>
                </Surface>}
            </Stack>
        </Box>
    </Stack>;
}

function InfoGrid({ entries }: { entries: { label: string; value: string }[] }) {
    if (!entries.length) return null;
    return <Box component="dl" sx={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 7rem), 1fr))',
        gap: 1.25, m: 0, px: 1.5, py: 1.25, bgcolor: 'action.hover', borderRadius: 3, overflowWrap: 'anywhere',
    }}>
        {entries.map(({ label, value }, index) => <Box key={index}>
            <Typography component="dt" variant="caption" color="text.secondary">{label}</Typography>
            <Typography component="dd" variant="body2" sx={{ fontWeight: 700, m: 0 }}>{value}</Typography>
        </Box>)}
    </Box>;
}

function LinkedHistory({ logs, data, edit }: PageProps & { logs: WorkLog[] }) {
    if (!logs.length) return null;
    return <Accordion disableGutters elevation={0} sx={{
        '&::before': { display: 'none' }, borderTop: '1px solid', borderColor: 'divider',
    }}>
        <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 0 }}>
            <Typography variant="subtitle2">Work history ({logs.length})</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 0, pt: 0, pb: 0 }}><LogRows logs={logs} data={data} edit={edit} /></AccordionDetails>
    </Accordion>;
}

function DetailHeading({ icon, title, subtitle, edit }: {
    icon: ReactNode; title: string; subtitle?: string; edit: () => void;
}) {
    return <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
        <Box aria-hidden sx={{
            display: 'grid', placeItems: 'center', width: 44, height: 44, flexShrink: 0,
            borderRadius: '15px', bgcolor: 'action.selected', color: 'primary.main',
        }}>{icon}</Box>
        <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
            <Typography component="h2" variant="subtitle2" sx={{ fontWeight: 700 }}>{title}</Typography>
            {subtitle && <Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
        </Box>
        <Button size="small" startIcon={<EditOutlined />} onClick={edit}>Edit</Button>
    </Stack>;
}

function Assets({ data, edit }: PageProps) {
    const [search, setSearch] = useState('');
    const assets = data.assets.filter(asset => [
        asset.name, asset.area, asset.model, ...asset.specs.flatMap(spec => [spec.label, spec.value]),
    ].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
    return <>
        <Stack direction="row" sx={{ ...actionStyles, gap: 1.25 }}>
            {data.assets.length > 0 && <TextField label="Find an asset" type="search" value={search}
                onChange={event => setSearch(event.target.value)} placeholder="Search names, models, or specs"
                sx={{ flex: '1 1 11rem', maxWidth: 360 }} />}
            <Button variant="contained" startIcon={<Add />} sx={{ ml: 'auto' }}
                onClick={() => edit({ kind: 'asset' })}>Add asset</Button>
        </Stack>
        {assets.length ? <Box sx={grid}>{assets.map(asset => {
            const reminders = data.reminders.filter(item => item.asset_id === asset.id && !item.closed).sort(byDue);
            const history = data.logs.filter(log => log.asset_id === asset.id);
            const details = [...asset.specs];
            if (asset.model) details.push({ label: 'Model', value: asset.model });
            if (asset.installed_on) details.push({ label: 'Installed', value: dateLabel(asset.installed_on) });
            if (history.length) details.push({ label: 'Last work', value: dateLabel(history[0].worked_on) });
            return <Surface component="article" variant="outlined" key={asset.id} sx={{ borderRadius: '20px' }}>
                <Stack spacing={1.25}>
                    <DetailHeading icon={<AreaIcon area={asset.area} title={asset.name} fallback={Inventory2Outlined} fontSize="small" />} title={asset.name} subtitle={asset.area}
                        edit={() => edit({ kind: 'asset', asset })} />
                    <InfoGrid entries={details} />
                    {asset.notes && <Typography variant="body2" sx={noteStyle}>{asset.notes}</Typography>}
                    {/^https?:\/\//i.test(asset.manual_url) && <Button href={asset.manual_url} target="_blank" rel="noreferrer"
                        size="small" endIcon={<OpenInNew />} sx={{ alignSelf: 'flex-start' }}>Open manual</Button>}
                    {reminders.length > 0 && <ReminderRows reminders={reminders} data={data} edit={edit} />}
                    <Stack direction="row" sx={actionStyles}>
                        <Button size="small" variant="contained" aria-label={`Log work for ${asset.name}`}
                            startIcon={<BuildOutlined />} onClick={() => edit({ kind: 'log', asset })}>Log work</Button>
                        <Button size="small" startIcon={<Add />} onClick={() => edit({ kind: 'reminder', asset })}>Add reminder</Button>
                    </Stack>
                    <LinkedHistory logs={history} data={data} edit={edit} />
                </Stack>
            </Surface>;
        })}</Box> : <Surface><Empty>{data.assets.length ? 'No assets match that search.' : 'Add a furnace, appliance, or anything you maintain.'}</Empty></Surface>}
    </>;
}

function Projects({ data, edit }: PageProps) {
    const { hash } = useLocation();
    useEffect(() => {
        const id = hash.slice(1);
        if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' });
    }, [hash, data.projects]);

    return <>
        <PageActions><Button variant="contained" startIcon={<Add />} onClick={() => edit({ kind: 'project' })}>Add project</Button></PageActions>
        {data.projects.length ? <Box sx={grid}>{data.projects.map(project => {
            const logs = data.logs.filter(log => log.project_id === project.id);
            const spent = projectSpending(project, data.logs);
            const details = [];
            if (project.estimate_cents !== null) details.push({ label: 'Estimate', value: money(project.estimate_cents) });
            if (project.estimate_cents !== null || spent !== null) details.push({ label: 'Logged spending', value: spent === null ? '—' : money(spent) });
            if (spent !== null && project.estimate_cents !== null) details.push({
                label: spent > project.estimate_cents ? 'Over estimate' : spent === project.estimate_cents ? 'Difference' : 'Under estimate',
                value: money(Math.abs(project.estimate_cents - spent)),
            });
            return <Surface component="article" variant="outlined" key={project.id} id={project.id}
                sx={{ borderRadius: '20px', scrollMarginTop: 'calc(var(--workspace-top-offset) + 16px)' }}>
                <Stack spacing={1.25}>
                    <DetailHeading icon={<FolderOutlined fontSize="small" />} title={project.name}
                        subtitle={project.status === 'active' ? 'In progress' : project.status === 'planned' ? 'Planned' : 'Complete'}
                        edit={() => edit({ kind: 'project', project })} />
                    {project.notes && <Typography variant="body2" sx={noteStyle}>{project.notes}</Typography>}
                    <InfoGrid entries={details} />
                    {project.checklist.length > 0 && <List disablePadding>
                        {project.checklist.map((step, index) => <ListItem disableGutters key={index} sx={{ py: 0.25, gap: 1 }}>
                            <Box component="span" role="img" aria-label={step.done ? 'Complete' : 'Pending'}
                                sx={{ color: step.done ? 'primary.main' : 'text.secondary', display: 'flex' }}>
                                {step.done ? <CheckCircle fontSize="small" /> : <RadioButtonUnchecked fontSize="small" />}</Box>
                            <Typography variant="body2" color={step.done ? 'text.secondary' : 'text.primary'}>{step.label}</Typography>
                        </ListItem>)}
                    </List>}
                    <Stack direction="row" sx={{ ...actionStyles, justifyContent: 'space-between' }}>
                        <Button size="small" variant="contained" startIcon={<BuildOutlined />} onClick={() => edit({ kind: 'log', project })}>Log project work</Button>
                        <Button size="small" color="error" startIcon={<DeleteOutlined />} aria-label={`Delete project ${project.name}`}
                            onClick={() => edit({ kind: 'delete-project', project })}>Delete project</Button>
                    </Stack>
                    <LinkedHistory logs={logs} data={data} edit={edit} />
                </Stack>
            </Surface>;
        })}</Box> : <Surface><Empty>No projects yet. Start one to track a checklist, estimate, and related work.</Empty></Surface>}
    </>;
}

function HouseholdExport({ household }: { household: Household }) {
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState('');

    async function exportHousehold() {
        setExporting(true);
        setError('');
        try {
            downloadHouseholdJson(household, await readHome(household.id));
        } catch (problem) {
            setError(errorMessage(problem));
        } finally {
            setExporting(false);
        }
    }

    return <Surface component="section">
        <Stack spacing={1.25} sx={{ alignItems: 'flex-start' }}>
            <SectionHeading title="Household data" icon={<StorageOutlined fontSize="small" />} />
            <Typography variant="body2" color="text.secondary">
                Download work history, assets, projects, and maintenance reminders for {household.name}.
            </Typography>
            <Button variant="outlined" startIcon={<DownloadOutlined />} loading={exporting}
                onClick={exportHousehold}>Export household JSON</Button>
            {error && <Alert severity="error">{error}</Alert>}
        </Stack>
    </Surface>;
}

function Settings({ household, households, choose, create, email, userId, signOut, join, pro, subscription, retryPlan,
    inAppInvites, refreshVersion }: WorkspaceProps) {
    const owner = household.owner_id === userId;
    const [addingHousehold, setAddingHousehold] = useState(false);
    const [members, setMembers] = useState<Member[]>([]);
    const [outgoingInvites, setOutgoingInvites] = useState<InviteCandidate[]>([]);
    const [version, setVersion] = useState(0);
    const [memberAction, setMemberAction] = useState<'invite' | Member | null>(null);
    const [invite, setInvite] = useState('');
    const [error, setError] = useState('');
    const { mode, setMode } = useColorScheme();

    useEffect(() => {
        if (!owner) return;
        let current = true;
        Promise.all([readMembers(household.id), pro && inAppInvites ? readOutgoingInvites(household.id) : []]).then(([members, invites]) => {
            if (current) { setMembers(members); setOutgoingInvites(invites); setError(''); }
        }, problem => { if (current) setError(errorMessage(problem)); });
        return () => { current = false; };
    }, [owner, household.id, version, pro, inAppInvites, refreshVersion]);

    return <>
        <Box sx={splitColumns}>
            <Stack spacing={2} sx={{ minWidth: 0 }}>
                <Surface component="section">
                    <Stack spacing={1.25}>
                        <SectionHeading title="Household" icon={<HomeOutlined fontSize="small" />} />
                        {pro && households.length > 1 ? <SelectField label="Current household" value={household.id}
                            onChange={event => choose(event.target.value)} sx={{ maxWidth: 360 }}>
                            {households.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                        </SelectField> : <Typography variant="body2">{household.name}</Typography>}
                        {pro ? <Stack direction="row" sx={actionStyles}>
                            <Button variant="outlined" startIcon={<Add />} onClick={() => setAddingHousehold(true)}>New household</Button>
                            <Button startIcon={<KeyOutlined />} onClick={join}>Join with an invite code</Button>
                        </Stack> : <>
                            <Typography variant="body2" color="text.secondary">{additionalPropertyMessage}</Typography>
                            <Button href="#subscription" sx={{ alignSelf: 'flex-start' }}>Subscription settings</Button>
                        </>}
                    </Stack>
                </Surface>
                {owner && <Surface component="section">
                    <SectionHeading title="Household members" icon={<GroupOutlined fontSize="small" />}>{pro && <Button size="small" variant="outlined" startIcon={<PersonAddAltOutlined />}
                        onClick={() => setMemberAction('invite')}>Invite member</Button>}</SectionHeading>
                    <Typography variant="body2" color="text.secondary">{pro ? 'Members can view and edit this household’s records.'
                        : 'Sharing a property requires simpleHome Pro.'}</Typography>
                    {pro && invite && <Stack spacing={0.75} sx={{ mt: 1.75 }}>
                        <TextField label="Invite code" value={invite} onFocus={event => event.currentTarget.querySelector('input')?.select()}
                            slotProps={{ input: { readOnly: true } }} />
                        <Typography variant="body2" color="text.secondary">Share this code with the person you invited. It works for their confirmed email and expires in seven days.</Typography>
                    </Stack>}
                    <List disablePadding>{members.map(member => <ListItem disableGutters key={member.user_id} sx={row}>
                        <Typography variant="body2">{member.email}</Typography>
                        {member.user_id === userId ? <Chip label="Owner" size="small" variant="outlined" />
                            : <Button size="small" color="error" onClick={() => setMemberAction(member)}>Remove</Button>}
                    </ListItem>)}{pro && inAppInvites && outgoingInvites.map(candidate => <ListItem disableGutters key={candidate.user_id} sx={row}>
                        <Stack sx={{ minWidth: 0 }}>
                            <Typography variant="body2">{candidate.full_name || candidate.email}</Typography>
                            {candidate.full_name && <Typography variant="caption" color="text.secondary">{candidate.email}</Typography>}
                        </Stack>
                        <Chip label="Pending invitation" size="small" variant="outlined" />
                    </ListItem>)}</List>
                </Surface>}
                <HouseholdExport household={household} />
                <Surface component="section">
                    <SectionHeading title="Property reporting" icon={<BarChartOutlined fontSize="small" />}>{pro && <Button component={RouterLink} to="/reports">View report</Button>}</SectionHeading>
                    <Typography variant="body2" color="text.secondary">{pro ? 'Compare work history and recorded spending across properties.'
                        : 'Cross-property reporting requires simpleHome Pro.'}</Typography>
                </Surface>
            </Stack>
            <Stack spacing={2} sx={{ minWidth: 0 }}>
                <SubscriptionSettings subscription={subscription} retry={retryPlan} />
                <Surface component="section">
                    <SectionHeading title="Appearance" icon={<PaletteOutlined fontSize="small" />} />
                    <ToggleButtonGroup size="small" exclusive value={mode ?? 'dark'} aria-label="Color mode"
                        onChange={(_event, next: 'system' | 'light' | 'dark' | null) => { if (next) setMode(next); }}
                        sx={{ mt: 1, '& .MuiToggleButton-root': { textTransform: 'none', px: 1.75 } }}>
                        <ToggleButton value="light"><LightModeOutlined fontSize="small" sx={{ mr: 0.75 }} />Light</ToggleButton>
                        <ToggleButton value="dark"><DarkModeOutlined fontSize="small" sx={{ mr: 0.75 }} />Dark</ToggleButton>
                        <ToggleButton value="system"><SettingsBrightness fontSize="small" sx={{ mr: 0.75 }} />System</ToggleButton>
                    </ToggleButtonGroup>
                </Surface>
                <Surface component="section">
                    <SectionHeading title="Account" icon={<PersonOutlined fontSize="small" />} />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, overflowWrap: 'anywhere' }}>{email}</Typography>
                    <Stack direction="row" sx={{ ...actionStyles, mt: 1 }}>
                        <Button variant="outlined" startIcon={<LogoutOutlined />} onClick={() => { void signOut().catch(problem => setError(errorMessage(problem))); }}>Sign out</Button>
                    </Stack>
                </Surface>
            </Stack>
        </Box>
        {error && <Alert severity="error">{error}</Alert>}
        {pro && addingHousehold && <Dialog title="New household" close={() => setAddingHousehold(false)} label="Create household"
            submit={form => create(requiredText(form, 'name'))}>
            <TextField label="Name" name="name" autoFocus required placeholder="e.g. Our home" />
        </Dialog>}
        {pro && memberAction === 'invite' && (inAppInvites ? <InviteMemberDialog household={household.id}
            close={() => setMemberAction(null)} sent={() => setVersion(value => value + 1)} />
            : <Dialog title="Invite a member" close={() => setMemberAction(null)} label="Create invite code"
                submit={async form => setInvite(await createInvite(household.id, field(form, 'email')))}>
                <TextField label="SimpleSuite account email" name="email" type="email" autoFocus required />
            </Dialog>)}
        {memberAction && memberAction !== 'invite' && <Dialog title="Remove member" close={() => setMemberAction(null)}
            label="Remove access" submit={async () => {
                await removeMember(household.id, memberAction.user_id);
                setVersion(value => value + 1);
            }}>
            <Typography>{memberAction.email} will lose access to this household.</Typography>
        </Dialog>}
    </>;
}

type WorkspaceProps = {
    household: Household; households: Household[]; choose: (id: string) => void;
    create: (name: string) => Promise<void>; email: string; userId: string; fullName: string; signOut: () => Promise<void>; join: () => void;
    pro: boolean; subscription: HomeSubscription | null; retryPlan: () => void;
    inbox: ReactNode; inAppInvites: boolean; refreshVersion: number;
};

export function Workspace(props: WorkspaceProps) {
    const { household } = props;
    const [data, setData] = useState<HomeData | null>(null);
    const [problem, setProblem] = useState('');
    const [version, setVersion] = useState(0);
    const [editor, setEditor] = useState<EditorState | null>(null);
    const { pathname, hash } = useLocation();
    const standalone = useMediaQuery('(display-mode: standalone)');
    const isInstalled = standalone || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const screenTitle = {
        '/history': 'Work history',
        '/maintenance': 'Maintenance',
        '/assets': 'Assets',
        '/projects': 'Projects',
        '/reports': 'Property report',
        '/settings': 'Settings',
    }[pathname] ?? household.name;
    const needsHouseholdData = pathname !== '/settings' && pathname !== '/reports';

    useEffect(() => {
        if (!hash) window.scrollTo(0, 0);
    }, [pathname, hash]);
    useEffect(() => {
        let current = true;
        readHome(household.id).then(result => {
            if (current) { setData(result); setProblem(''); }
        }, error => { if (current) setProblem(errorMessage(error)); });
        return () => { current = false; };
    }, [household.id, version]);

    return <Box sx={{
        '--workspace-toolbar-height': { xs: isInstalled ? '0px' : '49px', md: '49px' },
        '--workspace-top-offset': 'calc(var(--workspace-toolbar-height) + env(safe-area-inset-top, 0px))',
        minHeight: '100dvh',
    }}>
        <Button component="a" href="#workspace-content" variant="contained" onClick={event => {
            event.preventDefault();
            const main = document.getElementById('workspace-content');
            main?.focus({ preventScroll: true });
            main?.scrollIntoView({ block: 'start' });
        }} sx={theme => ({
            position: 'fixed', top: 'calc(8px + env(safe-area-inset-top, 0px))',
            left: 'calc(8px + env(safe-area-inset-left, 0px))', zIndex: theme.zIndex.modal,
            '&:not(:focus)': { clipPath: 'inset(50%)' },
        })}>Skip to main content</Button>
        <AppBar position="sticky" elevation={0} color="inherit" sx={theme => ({
            display: { xs: isInstalled ? 'none' : 'flex', md: 'flex' },
            pt: 'env(safe-area-inset-top, 0px)', backdropFilter: 'blur(12px)',
            bgcolor: `rgba(${theme.vars!.palette.background.paperChannel} / 0.88)`,
            borderBottom: '1px solid', borderColor: 'divider',
        })}>
            <Container maxWidth={false} sx={{
                pl: { xs: 'max(16px, env(safe-area-inset-left, 0px))', md: 3 },
                pr: { xs: 'max(16px, env(safe-area-inset-right, 0px))', md: 3 },
            }}>
                <Toolbar disableGutters variant="dense" sx={{ minHeight: 48, justifyContent: 'space-between', gap: 1 }}>
                    <Brand to="/overview" />
                    <Button size="small" variant="contained" startIcon={<Add />} disabled={!data} sx={{ minHeight: 36, display: { xs: 'none', md: 'inline-flex' } }}
                        onClick={() => setEditor({ kind: 'log' })}>Log work</Button>
                </Toolbar>
            </Container>
        </AppBar>
        <Box sx={{
            '--workspace-sidebar-width': { md: '176px', lg: '208px' },
            display: { md: 'grid' }, gridTemplateColumns: { md: 'var(--workspace-sidebar-width) minmax(0, 1fr)' },
            minHeight: { xs: isInstalled ? '100dvh' : 'calc(100dvh - var(--workspace-top-offset))',
                md: 'calc(100dvh - var(--workspace-top-offset))' },
        }}>
            <DesktopNavigation household={household.name} userId={props.userId} fullName={props.fullName} />
            <Container maxWidth={false} component="main" id="workspace-content"
                aria-labelledby="screen-heading" tabIndex={-1} sx={{
                maxWidth: { xs: 900, md: 'calc(1920px - var(--workspace-sidebar-width))' },
                pt: { xs: isInstalled ? 'calc(16px + env(safe-area-inset-top, 0px))' : 2,
                    sm: isInstalled ? 'calc(24px + env(safe-area-inset-top, 0px))' : 3, md: 3 },
                pl: { xs: 'max(16px, env(safe-area-inset-left, 0px))', md: 3, lg: 4 },
                pr: { xs: 'max(16px, env(safe-area-inset-right, 0px))', md: 3, lg: 4 },
                pb: { xs: 'calc(104px + 30dvh + env(safe-area-inset-bottom, 0px))', md: 4 },
                minWidth: 0, scrollMarginTop: 'var(--workspace-top-offset)', outlineOffset: -2,
            }}>
                <ScreenHeading title={screenTitle} />
                <Stack spacing={2}>
                    {props.inbox}
                    {needsHouseholdData && problem && <Alert severity="error" action={<Button size="small" color="inherit"
                        onClick={() => { setProblem(''); setVersion(value => value + 1); }}>Retry</Button>}>{problem}</Alert>}
                    {needsHouseholdData && !data && !problem && <PageProgress label="Loading household…" />}
                    <Routes>
                        <Route path="/overview" element={data && <Overview data={data} edit={setEditor} household={household} />} />
                        <Route path="/history" element={data && <History household={household} data={data} edit={setEditor} />} />
                        <Route path="/maintenance" element={data && <Maintenance data={data} edit={setEditor} />} />
                        <Route path="/assets" element={data && <Assets data={data} edit={setEditor} />} />
                        <Route path="/projects" element={data && <Projects data={data} edit={setEditor} />} />
                        <Route path="/reports" element={props.pro ? <PropertyReport households={props.households} />
                            : <Navigate to="/settings" replace />} />
                        <Route path="/settings" element={<Settings {...props} />} />
                        <Route path="*" element={<Navigate to="/overview" replace />} />
                    </Routes>
                </Stack>
            </Container>
        </Box>
        <FloatingTabBar add={setEditor} disabled={!data} />
        {editor && data && <Editor state={editor} data={data} household={household.id} close={() => setEditor(null)}
            saved={() => setVersion(value => value + 1)} />}
    </Box>;
}
