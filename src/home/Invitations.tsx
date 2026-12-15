import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { additionalPropertyMessage } from '../lib/plan';
import { SectionHeading, Surface } from '../ui/components';
import { Dialog } from './Editors';
import { errorMessage, inviteMember, searchInviteCandidates, type IncomingInvite, type InviteCandidate } from './data';

export function InviteMemberDialog({ household, close, sent }: { household: string; close: () => void; sent: () => void }) {
    const [query, setQuery] = useState('');
    const [input, setInput] = useState('');
    const [selection, setSelection] = useState<InviteCandidate | null>(null);
    const [candidates, setCandidates] = useState<InviteCandidate[]>([]);
    const [loading, setLoading] = useState(false);
    const [problem, setProblem] = useState('');

    useEffect(() => {
        if (query.trim().length < 2) return;
        let current = true;
        const timer = window.setTimeout(async () => {
            try {
                const results = await searchInviteCandidates(household, query.trim());
                if (current) setCandidates(results);
            } catch (error) {
                if (current) setProblem(errorMessage(error));
            } finally {
                if (current) setLoading(false);
            }
        }, 250);
        return () => { current = false; window.clearTimeout(timer); };
    }, [household, query]);

    return <Dialog title="Invite a member" close={close} label="Send invitation" submitDisabled={!selection} submit={async () => {
        if (!selection) return;
        await inviteMember(household, selection.user_id);
        sent();
    }}>
        <Autocomplete options={selection ? [selection] : candidates} value={selection} inputValue={input} loading={loading}
            filterOptions={options => options} getOptionLabel={candidate => candidate.full_name || candidate.email}
            getOptionKey={candidate => candidate.user_id}
            isOptionEqualToValue={(option, value) => option.user_id === value.user_id}
            onChange={(_event, candidate) => {
                setSelection(candidate);
                setInput(candidate?.full_name || candidate?.email || '');
                setQuery('');
                setLoading(false);
            }}
            onInputChange={(_event, value, reason) => {
                if (reason !== 'input' && reason !== 'clear') return;
                setSelection(null);
                setInput(value);
                setCandidates([]);
                setProblem('');
                setQuery(value);
                setLoading(value.trim().length >= 2);
            }}
            noOptionsText={query.trim().length < 2 ? 'Enter at least two characters' : 'No matching accounts'}
            renderOption={(props, candidate) => {
                const { key, ...optionProps } = props;
                return <li key={key} {...optionProps}>
                    <Stack sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                        <Typography variant="body2">{candidate.full_name || candidate.email}</Typography>
                        {candidate.full_name && <Typography variant="caption" color="text.secondary">{candidate.email}</Typography>}
                    </Stack>
                </li>;
            }}
            renderInput={params => <TextField {...params} label="Search by name or email"
                helperText={selection?.full_name ? selection.email : undefined} autoFocus />} />
        {problem && <Alert severity="error">{problem}</Alert>}
    </Dialog>;
}

export function IncomingInvitations({ invites, canAccept, accept }: {
    invites: IncomingInvite[]; canAccept: boolean; accept: (code: string) => Promise<void>;
}) {
    const [accepting, setAccepting] = useState('');
    const [problem, setProblem] = useState('');

    return <Surface component="section">
        <SectionHeading title="Household invitations" />
        <Stack spacing={1.25}>
            {invites.map(invite => <Stack key={invite.code} direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                <Stack sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{invite.household_name}</Typography>
                    {invite.inviter_name && <Typography variant="body2" color="text.secondary">Invited by {invite.inviter_name}</Typography>}
                </Stack>
                <Button size="small" variant="contained" loading={accepting === invite.code} disabled={!canAccept || !!accepting}
                    aria-label={`Accept invitation to ${invite.household_name}`} onClick={async () => {
                        setAccepting(invite.code);
                        setProblem('');
                        try { await accept(invite.code); }
                        catch (error) { setProblem(errorMessage(error)); }
                        finally { setAccepting(''); }
                    }}>Accept</Button>
            </Stack>)}
            {!canAccept && <Typography variant="body2" color="text.secondary">{additionalPropertyMessage}</Typography>}
            {problem && <Alert severity="error">{problem}</Alert>}
        </Stack>
    </Surface>;
}
