import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles';
import MuiDialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Add from '@mui/icons-material/Add';
import Close from '@mui/icons-material/Close';
import { SelectField, dialogRows, fieldColumns } from '../ui/components';
import {
    changeReminder, daysAfter, deleteProject, effectiveDue, errorMessage, money, moneyInput, parseMoney, saveAsset,
    saveLog, saveProject, saveReminder, today,
    type Asset, type HomeData, type LogInput, type Project, type Reminder, type WorkLog,
} from './data';

export type EditorState =
    | { kind: 'log'; log?: WorkLog; reminder?: Reminder; asset?: Asset; project?: Project }
    | { kind: 'asset'; asset?: Asset }
    | { kind: 'project'; project?: Project }
    | { kind: 'delete-project'; project: Project }
    | { kind: 'reminder'; reminder?: Reminder; asset?: Asset; title?: string; annual?: boolean }
    | { kind: 'delay' | 'dismiss'; reminder: Reminder };

export function Dialog({ title, close, submit, children, label = 'Save', destructive = false, submitDisabled = false }: {
    title: string; close: () => void; submit: (form: FormData) => Promise<void>;
    children: ReactNode; label?: string; destructive?: boolean; submitDisabled?: boolean;
}) {
    const titleId = useId();
    const [error, setError] = useState('');
    const [pending, setPending] = useState(false);

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submitDisabled || pending) return;
        const form = new FormData(event.currentTarget);
        setPending(true);
        setError('');
        try {
            await submit(form);
            close();
        } catch (problem) {
            setError(errorMessage(problem));
        } finally {
            setPending(false);
        }
    }

    const phone = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));
    const fullScreen = phone && !destructive;
    return <MuiDialog open fullWidth maxWidth="sm" fullScreen={fullScreen} aria-labelledby={titleId}
        onClose={(_event, reason) => { if (!pending && reason === 'escapeKeyDown') close(); }}
        slotProps={{ paper: { sx: fullScreen ? {} : { m: { xs: 1.5, sm: 4 }, width: { xs: 'calc(100% - 24px)', sm: 'calc(100% - 64px)' } } } }}>
        <Box component="form" onSubmit={onSubmit} sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
            <DialogTitle id={titleId} sx={{ display: 'flex', alignItems: 'center', gap: 1, ...(fullScreen && { py: 1, pl: 1 }) }}>
                {fullScreen && <IconButton aria-label="Close" disabled={pending} onClick={close} edge="start"><Close /></IconButton>}
                {title}
            </DialogTitle>
            <DialogContent dividers sx={{ flex: 1, ...(fullScreen && { pb: '40dvh' }) }}>
                <Stack component="fieldset" disabled={pending} spacing={1.75}
                    sx={{ border: 0, p: 0, pt: 0.75, m: 0, minWidth: 0 }}>{children}</Stack>
                {error && <Alert severity="error" sx={{ mt: 1.75 }}>{error}</Alert>}
            </DialogContent>
            <DialogActions sx={fullScreen ? { px: 2, pt: 1.5, pb: 'calc(12px + env(safe-area-inset-bottom, 0px))',
                '& .MuiButton-root': { flex: 1, minHeight: 44 } } : undefined}>
                <Button autoFocus={destructive} disabled={pending} onClick={close}>Cancel</Button>
                <Button type="submit" variant="contained" color={destructive ? 'error' : 'primary'} loading={pending} disabled={submitDisabled}>
                    {pending ? (destructive ? 'Deleting…' : 'Saving…') : label}
                </Button>
            </DialogActions>
        </Box>
    </MuiDialog>;
}

export const field = (form: FormData, name: string) => String(form.get(name) ?? '').trim();
export function requiredText(form: FormData, name: string) {
    const value = field(form, name);
    if (!value) throw new Error('Enter a name or title.');
    return value;
}

function NamedSelect({ name, label, items, selected }: {
    name: string; label: string; items: { id: string; name: string }[]; selected?: string | null;
}) {
    return <SelectField name={name} label={label} defaultValue={selected ?? ''}>
        <option value="">None</option>
        {items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </SelectField>;
}

function LogEditor({ state, data, household, close, saved }: {
    state: Extract<EditorState, { kind: 'log' }>; data: HomeData; household: string;
    close: () => void; saved: () => void;
}) {
    const { log, reminder, asset, project } = state;
    const [items, setItems] = useState(() => (log?.cost_items ?? []).map((item, id) => ({
        id, label: item.label, amount: moneyInput(item.cents),
    })));
    const [itemize, setItemize] = useState(items.length > 0);
    const [total, setTotal] = useState(moneyInput(log?.cost_cents));
    const nextId = useRef(items.length);
    const sum = items.reduce((cents, item) => cents + (Number(item.amount) || 0) * 100, 0);

    async function submit(form: FormData) {
        const costItems = itemize ? items.map(item => {
            const label = item.label.trim();
            const cents = parseMoney(item.amount.trim());
            if (!label || cents === null) throw new Error('Give each cost item a name and amount.');
            return { label, cents };
        }) : [];
        const cost = itemize && costItems.length > 0
            ? costItems.reduce((cents, item) => cents + item.cents, 0)
            : parseMoney(itemize ? '' : total.trim());
        if (cost !== null && cost > 2147483647) throw new Error('The total is above the supported amount.');
        const input: LogInput = {
            title: requiredText(form, 'title'), worked_on: field(form, 'date'), area: field(form, 'area'),
            notes: field(form, 'notes'), asset_id: reminder ? reminder.asset_id : field(form, 'asset') || null,
            project_id: field(form, 'project') || null, cost_cents: cost, cost_items: costItems,
        };
        if (reminder) await changeReminder(reminder, 'complete', input.worked_on, input);
        else await saveLog(household, input, log?.id);
        saved();
    }

    return <Dialog title={reminder ? 'Complete maintenance' : log ? 'Edit work log' : 'Log work'} close={close}
        submit={submit} label={reminder ? 'Complete & log work' : 'Save work'}>
        <TextField label="What did you do?" name="title" required autoFocus
            defaultValue={log?.title ?? reminder?.title} slotProps={{ htmlInput: { maxLength: 160 } }} />
        <Box sx={fieldColumns}>
            <TextField label="Date" name="date" type="date" required defaultValue={log?.worked_on ?? today()}
                slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today() } }} />
            <TextField label="Area" name="area" defaultValue={log?.area ?? reminder?.area ?? asset?.area}
                placeholder="e.g. Kitchen" slotProps={{ htmlInput: { maxLength: 100 } }} />
        </Box>
        <TextField label="Notes" name="notes" multiline minRows={3} defaultValue={log?.notes}
            placeholder="Materials, part numbers, or anything you’ll want to remember" />
        <Box sx={fieldColumns}>
            {reminder ? reminder.asset_id && <TextField label="Asset"
                value={data.assets.find(item => item.id === reminder.asset_id)?.name ?? ''}
                slotProps={{ input: { readOnly: true } }} />
                : <NamedSelect name="asset" label="Asset" items={data.assets} selected={log?.asset_id ?? asset?.id} />}
            <NamedSelect name="project" label="Project" items={data.projects} selected={log?.project_id ?? project?.id} />
        </Box>
        <Stack spacing={1} sx={{ bgcolor: 'action.hover', borderRadius: 3, p: 1.5 }}>
            <Stack direction="row" sx={{ gap: 1, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography variant="subtitle2">Cost <Typography component="span" variant="caption"
                    color="text.secondary">· optional · USD</Typography></Typography>
                <Button size="small" onClick={() => {
                    if (!itemize && !items.length) setItems([{ id: nextId.current++, label: '', amount: total }]);
                    if (itemize) setTotal(items.length ? moneyInput(Math.round(sum)) : '');
                    setItemize(!itemize);
                }}>{itemize ? 'Use a single total' : 'Itemize cost'}</Button>
            </Stack>
            {itemize ? <>
                {items.map((item, index) => <Box key={item.id} sx={dialogRows}>
                    <TextField placeholder="e.g. Paint" value={item.label} required
                        slotProps={{ htmlInput: { 'aria-label': `Item ${index + 1} name` } }}
                        onChange={event => setItems(items.map(row => row.id === item.id ? { ...row, label: event.target.value } : row))} />
                    <TextField placeholder="0.00" value={item.amount} required
                        slotProps={{ htmlInput: { 'aria-label': `Item ${index + 1} amount`, inputMode: 'decimal' } }}
                        onChange={event => setItems(items.map(row => row.id === item.id ? { ...row, amount: event.target.value } : row))} />
                    <IconButton aria-label={`Remove item ${index + 1}`}
                        onClick={() => setItems(items.filter(row => row.id !== item.id))}><Close fontSize="small" /></IconButton>
                </Box>)}
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Button size="small" startIcon={<Add />} onClick={() =>
                        setItems([...items, { id: nextId.current++, label: '', amount: '' }])}>Add item</Button>
                    <Typography component="output" sx={{ fontWeight: 700 }}>{money(Math.round(sum))}</Typography>
                </Stack>
            </> : <TextField label="Total cost in USD" placeholder="0.00" value={total}
                slotProps={{ htmlInput: { inputMode: 'decimal' } }} onChange={event => setTotal(event.target.value)} />}
        </Stack>
    </Dialog>;
}

function AssetEditor({ asset, household, close, saved }: {
    asset?: Asset; household: string; close: () => void; saved: () => void;
}) {
    const [specs, setSpecs] = useState(() => (asset?.specs ?? []).map((spec, id) => ({ ...spec, id })));
    const nextId = useRef(specs.length);
    return <Dialog title={asset ? 'Edit asset' : 'Add asset'} close={close} submit={async form => {
        const manual = field(form, 'manual');
        if (manual && !['http:', 'https:'].includes(new URL(manual).protocol)) {
            throw new Error('Enter an http or https link for the manual.');
        }
        const namedSpecs = specs.map(({ label, value }) => ({ label: label.trim(), value: value.trim() }));
        if (namedSpecs.some(spec => !spec.label || !spec.value)) throw new Error('Fill in both fields for each specification.');
        await saveAsset(household, {
            name: requiredText(form, 'name'), area: field(form, 'area'), model: field(form, 'model'),
            installed_on: field(form, 'installed') || null, manual_url: manual,
            notes: field(form, 'notes'), specs: namedSpecs,
        }, asset?.id);
        saved();
    }}>
        <TextField label="Name" name="name" required autoFocus defaultValue={asset?.name} placeholder="e.g. Furnace" />
        <Box sx={fieldColumns}>
            <TextField label="Area" name="area" defaultValue={asset?.area} />
            <TextField label="Model" name="model" defaultValue={asset?.model} />
        </Box>
        <Box sx={fieldColumns}>
            <TextField label="Install date" name="installed" type="date" defaultValue={asset?.installed_on ?? ''}
                slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="Manual link" name="manual" type="url" defaultValue={asset?.manual_url} placeholder="https://" />
        </Box>
        <TextField label="Notes" name="notes" multiline minRows={2} defaultValue={asset?.notes} />
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="subtitle2">Specifications</Typography>
            <Button size="small" startIcon={<Add />} onClick={() => setSpecs([...specs, {
                id: nextId.current++, label: '', value: '',
            }])}>Add specification</Button>
        </Stack>
        {specs.map((spec, index) => <Box key={spec.id} sx={dialogRows}>
            <TextField required placeholder="e.g. Filter size" value={spec.label}
                slotProps={{ htmlInput: { 'aria-label': `Specification ${index + 1} name` } }}
                onChange={event => setSpecs(specs.map(row => row.id === spec.id ? { ...row, label: event.target.value } : row))} />
            <TextField required placeholder="e.g. 16 × 25 × 1" value={spec.value}
                slotProps={{ htmlInput: { 'aria-label': `Specification ${index + 1} value` } }}
                onChange={event => setSpecs(specs.map(row => row.id === spec.id ? { ...row, value: event.target.value } : row))} />
            <IconButton aria-label={`Remove specification ${index + 1}`}
                onClick={() => setSpecs(specs.filter(row => row.id !== spec.id))}><Close fontSize="small" /></IconButton>
        </Box>)}
    </Dialog>;
}

function ProjectEditor({ project, household, close, saved }: {
    project?: Project; household: string; close: () => void; saved: () => void;
}) {
    const [steps, setSteps] = useState(() => (project?.checklist ?? []).map((step, id) => ({ ...step, id })));
    const nextId = useRef(steps.length);
    return <Dialog title={project ? 'Edit project' : 'Add project'} close={close} submit={async form => {
        const checklist = steps.map(({ label, done }) => ({ label: label.trim(), done }));
        if (checklist.some(step => !step.label)) throw new Error('Enter a name for each checklist step.');
        await saveProject(household, {
            name: requiredText(form, 'name'), status: field(form, 'status') as Project['status'],
            notes: field(form, 'notes'), estimate_cents: parseMoney(field(form, 'estimate')), checklist,
        }, project?.id);
        saved();
    }}>
        <TextField label="Name" name="name" defaultValue={project?.name} required autoFocus placeholder="e.g. Refresh the garage exterior" />
        <Box sx={fieldColumns}>
            <SelectField label="Status" name="status" defaultValue={project?.status ?? 'active'}>
                <option value="planned">Planned</option><option value="active">In progress</option><option value="complete">Complete</option>
            </SelectField>
            <TextField label="Estimate (USD)" name="estimate" defaultValue={moneyInput(project?.estimate_cents)} placeholder="0.00"
                slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
        </Box>
        <TextField label="Notes" name="notes" multiline minRows={2} defaultValue={project?.notes} />
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="subtitle2">Checklist</Typography>
            <Button size="small" startIcon={<Add />} onClick={() => setSteps([...steps, {
                id: nextId.current++, label: '', done: false,
            }])}>Add step</Button>
        </Stack>
        {steps.map((step, index) => <Box key={step.id} sx={{ ...dialogRows, gridTemplateColumns: 'auto minmax(0, 1fr) auto' }}>
            <Checkbox checked={step.done} slotProps={{ input: { 'aria-label': `Complete step ${index + 1}` } }}
                onChange={event => setSteps(steps.map(row => row.id === step.id ? { ...row, done: event.target.checked } : row))} />
            <TextField required value={step.label} slotProps={{ htmlInput: { 'aria-label': `Step ${index + 1} name` } }}
                onChange={event => setSteps(steps.map(row => row.id === step.id ? { ...row, label: event.target.value } : row))} />
            <IconButton aria-label={`Remove step ${index + 1}`}
                onClick={() => setSteps(steps.filter(row => row.id !== step.id))}><Close fontSize="small" /></IconButton>
        </Box>)}
    </Dialog>;
}

function ReminderEditor({ state, data, household, close, saved }: {
    state: Extract<EditorState, { kind: 'reminder' }>; data: HomeData;
    household: string; close: () => void; saved: () => void;
}) {
    const { reminder, asset, title, annual } = state;
    const [kind, setKind] = useState<Reminder['repeat_kind']>(reminder?.repeat_kind ?? (annual ? 'annual' : 'once'));
    return <Dialog title={reminder ? 'Edit reminder' : 'Add reminder'} close={close} submit={async form => {
        await saveReminder(household, {
            title: requiredText(form, 'title'), area: field(form, 'area'), asset_id: field(form, 'asset') || null,
            first_due_on: field(form, 'date'), repeat_kind: kind,
            interval_days: kind === 'interval' ? Number(field(form, 'days')) : null,
        }, reminder);
        saved();
    }}>
        <TextField label="What needs doing?" name="title" required autoFocus defaultValue={reminder?.title ?? title} />
        <Box sx={fieldColumns}>
            <TextField label={reminder ? 'Original due date' : 'First due date'} name="date" type="date" required
                defaultValue={reminder?.first_due_on ?? today()} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="Area" name="area" defaultValue={reminder?.area ?? asset?.area} />
        </Box>
        <NamedSelect name="asset" label="Asset" items={data.assets} selected={reminder?.asset_id ?? asset?.id} />
        <SelectField label="Repeat" value={kind} onChange={event => setKind(event.target.value as Reminder['repeat_kind'])}>
            <option value="once">Once</option><option value="annual">Every year on the same date</option>
            <option value="interval">A set number of days after completion</option>
        </SelectField>
        {kind === 'interval' && <TextField label="Days between completions" name="days" type="number" required
            slotProps={{ htmlInput: { min: 1, max: 3650 } }} defaultValue={reminder?.interval_days ?? 90} />}
    </Dialog>;
}

export function Editor({ state, data, household, close, saved }: {
    state: EditorState; data: HomeData; household: string; close: () => void; saved: () => void;
}) {
    const handlers = { household, close, saved };
    switch (state.kind) {
        case 'log': return <LogEditor state={state} data={data} {...handlers} />;
        case 'asset': return <AssetEditor asset={state.asset} {...handlers} />;
        case 'project': return <ProjectEditor project={state.project} {...handlers} />;
        case 'delete-project': return <Dialog title="Delete project" label="Delete project" destructive close={close}
            submit={async () => {
                await deleteProject(state.project);
                saved();
            }}>
            <Typography>Delete “{state.project.name}”? This permanently removes the project and its checklist.
                Linked work entries stay in History.</Typography>
        </Dialog>;
        case 'reminder': return <ReminderEditor state={state} data={data} {...handlers} />;
        case 'delay':
        case 'dismiss': {
            const { reminder, kind } = state;
            const earliest = daysAfter(effectiveDue(reminder), 1);
            const minimum = earliest > today() ? earliest : today();
            return <Dialog title={kind === 'delay' ? 'Delay reminder' : 'Dismiss occurrence'} close={close}
                label={kind === 'delay' ? 'Delay' : 'Dismiss'} submit={async form => {
                    await changeReminder(reminder, kind, kind === 'delay' ? field(form, 'date') : today());
                    saved();
                }}>
                <Typography>{reminder.title}</Typography>
                {kind === 'delay'
                    ? <TextField label="New reminder date" name="date" type="date" required autoFocus defaultValue={minimum}
                        slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: minimum } }} />
                    : <Typography color="text.secondary">{reminder.repeat_kind === 'once'
                        ? 'This reminder will be closed.' : 'The current occurrence will be skipped.'}</Typography>}
            </Dialog>;
        }
    }
}
