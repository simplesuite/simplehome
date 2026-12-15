import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import { Progress, SectionHeading, Surface } from '../ui/components';
import { errorMessage, money, readPropertyTotals, today, type Household, type PropertyTotals } from './data';

type DateRange = { from: string; through: string };

export function PropertyReport({ households }: { households: Household[] }) {
    const [range, setRange] = useState<DateRange>(() => ({ from: `${today().slice(0, 4)}-01-01`, through: '' }));
    const [totals, setTotals] = useState<Map<string, PropertyTotals> | null>(null);
    const [problem, setProblem] = useState('');
    const [dateProblem, setDateProblem] = useState('');

    useEffect(() => {
        let current = true;
        readPropertyTotals(range.from, range.through).then(result => {
            if (current) setTotals(result);
        }, error => { if (current) setProblem(errorMessage(error)); });
        return () => { current = false; };
    }, [range, households]);

    function runReport(next: DateRange) {
        if (next.from && next.through && next.from > next.through) {
            setDateProblem('Choose an end date on or after the start date.');
            return;
        }
        setDateProblem('');
        setProblem('');
        setTotals(null);
        setRange(next);
    }

    const overall = households.reduce((sum, household) => {
        const property = totals?.get(household.id);
        return {
            entries: sum.entries + (property?.entries ?? 0),
            costEntries: sum.costEntries + (property?.costEntries ?? 0),
            cents: sum.cents + (property?.cents ?? 0),
        };
    }, { entries: 0, costEntries: 0, cents: 0 });

    return <Surface component="section">
        <Stack spacing={2}>
            <SectionHeading title="Property report"><Button component={RouterLink} to="/settings">Back to settings</Button></SectionHeading>
            <Stack component="form" direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: { sm: 'center' } }}
                onSubmit={event => {
                    event.preventDefault();
                    const form = new FormData(event.currentTarget);
                    runReport({ from: String(form.get('from') ?? ''), through: String(form.get('through') ?? '') });
                }}>
                <TextField name="from" label="From" type="date" defaultValue={range.from} slotProps={{ inputLabel: { shrink: true } }} />
                <TextField name="through" label="Through" type="date" defaultValue={range.through} slotProps={{ inputLabel: { shrink: true } }} />
                <Button type="submit" variant="outlined">Run report</Button>
            </Stack>
            {dateProblem && <Alert severity="error">{dateProblem}</Alert>}
            {problem && <Alert severity="error" action={<Button color="inherit" onClick={() => runReport({ ...range })}>Retry</Button>}>{problem}</Alert>}
            {!totals && !problem && <Progress label="Loading property report…" />}
            {totals && <TableContainer>
                <Table size="small" aria-label="Work history and spending by property">
                    <TableHead><TableRow>
                        <TableCell>Property</TableCell>
                        <TableCell align="right">Work entries</TableCell>
                        <TableCell align="right">Recorded spending</TableCell>
                    </TableRow></TableHead>
                    <TableBody>
                        {households.map(household => {
                            const property = totals.get(household.id);
                            return <TableRow key={household.id}>
                                <TableCell component="th" scope="row">{household.name}</TableCell>
                                <TableCell align="right">{property?.entries ?? 0}</TableCell>
                                <TableCell align="right">{property?.costEntries ? money(property.cents) : '—'}</TableCell>
                            </TableRow>;
                        })}
                        <TableRow sx={{ '& > *': { fontWeight: 700 } }}>
                            <TableCell component="th" scope="row">Total</TableCell>
                            <TableCell align="right">{overall.entries}</TableCell>
                            <TableCell align="right">{overall.costEntries ? money(overall.cents) : '—'}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </TableContainer>}
        </Stack>
    </Surface>;
}
