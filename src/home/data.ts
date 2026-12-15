import { supabase } from '../lib/supabase';

export type Household = { id: string; name: string; owner_id: string | null };
type Row = { id: string; household_id: string };
export type CostItem = { label: string; cents: number };
export type Spec = { label: string; value: string };
export type ChecklistItem = { label: string; done: boolean };

export type Asset = Row & {
    name: string; area: string; model: string; installed_on: string | null;
    manual_url: string; notes: string; specs: Spec[];
};
export type Project = Row & {
    name: string; status: 'planned' | 'active' | 'complete'; notes: string;
    estimate_cents: number | null; checklist: ChecklistItem[];
};
export type Reminder = Row & {
    asset_id: string | null; title: string; area: string; first_due_on: string;
    due_on: string; snoozed_until: string | null; repeat_kind: 'once' | 'annual' | 'interval';
    interval_days: number | null; closed: boolean; revision: number;
};
export type WorkLog = Row & {
    asset_id: string | null; project_id: string | null; reminder_id: string | null;
    title: string; area: string; worked_on: string; notes: string;
    cost_cents: number | null; cost_items: CostItem[];
};
export type LogInput = Omit<WorkLog, keyof Row | 'reminder_id'>;
type ProjectInput = Omit<Project, keyof Row>;
type AssetInput = Omit<Asset, keyof Row>;
type ReminderInput = Pick<Reminder, 'title' | 'area' | 'asset_id' | 'first_due_on' | 'repeat_kind' | 'interval_days'>;

export type HomeData = {
    logs: WorkLog[]; assets: Asset[]; projects: Project[]; reminders: Reminder[];
};

async function readAll<T>(table: string, order: string, household?: string, ascending = true): Promise<T[]> {
    const rows: T[] = [];
    const pageSize = 200;
    for (let start = 0; ; start += pageSize) {
        let query = supabase.from(table).select('*');
        if (household) query = query.eq('household_id', household);
        query = query.order(order, { ascending });
        if (table === 'home_logs') query = query.order('created_at', { ascending: false });
        const { data, error } = await query.order('id').range(start, start + pageSize - 1);
        if (error) throw error;
        rows.push(...data as T[]);
        if (data.length < pageSize) return rows;
    }
}

export const readHouseholds = () => readAll<Household>('home_households', 'name');

export async function readHome(household: string): Promise<HomeData> {
    const [logs, assets, projects, reminders] = await Promise.all([
        readAll<WorkLog>('home_logs', 'worked_on', household, false),
        readAll<Asset>('home_assets', 'name', household),
        readAll<Project>('home_projects', 'name', household),
        readAll<Reminder>('home_reminders', 'due_on', household),
    ]);
    return { logs, assets, projects, reminders };
}

export type PropertyTotals = { entries: number; costEntries: number; cents: number };

export async function readPropertyTotals(from: string, through: string): Promise<Map<string, PropertyTotals>> {
    const totals = new Map<string, PropertyTotals>();
    const pageSize = 200;
    let lastId: string | undefined;
    for (;;) {
        let query = supabase.from('home_logs').select('id, household_id, cost_cents').order('id').limit(pageSize);
        if (lastId) query = query.gt('id', lastId);
        if (from) query = query.gte('worked_on', from);
        if (through) query = query.lte('worked_on', through);
        const { data, error } = await query;
        if (error) throw error;
        for (const log of data) {
            const total = totals.get(log.household_id) ?? { entries: 0, costEntries: 0, cents: 0 };
            total.entries += 1;
            if (log.cost_cents !== null) {
                total.costEntries += 1;
                total.cents += log.cost_cents;
            }
            totals.set(log.household_id, total);
        }
        if (data.length < pageSize) return totals;
        lastId = data.at(-1)!.id;
    }
}

async function save(table: string, household: string, input: object, id?: string) {
    const query = supabase.from(table);
    const result = id
        ? await query.update(input).eq('id', id).eq('household_id', household).select('id').single()
        : await query.insert({ ...input, household_id: household });
    if (result.error) throw result.error;
}

export const saveLog = (household: string, input: LogInput, id?: string) => save('home_logs', household, input, id);
export const saveAsset = (household: string, input: AssetInput, id?: string) => save('home_assets', household, input, id);
export const saveProject = (household: string, input: ProjectInput, id?: string) => save('home_projects', household, input, id);

export async function deleteProject(project: Project) {
    const { error } = await supabase.from('home_projects').delete()
        .eq('household_id', project.household_id).eq('id', project.id);
    if (error) throw error;
}

export async function saveReminder(household: string, input: ReminderInput, previous?: Reminder) {
    if (!previous) return save('home_reminders', household, { ...input, due_on: input.first_due_on });
    const scheduleChanged = input.first_due_on !== previous.first_due_on
        || input.interval_days !== previous.interval_days || input.repeat_kind !== previous.repeat_kind;
    const schedule = scheduleChanged
        ? { due_on: input.first_due_on, snoozed_until: null, closed: false }
        : {};
    const { error } = await supabase.from('home_reminders')
        .update({ ...input, ...schedule, revision: previous.revision + 1 })
        .eq('household_id', household).eq('id', previous.id).eq('revision', previous.revision).select('id').single();
    if (error) throw error;
}

export async function changeReminder(reminder: Reminder, action: 'complete' | 'delay' | 'dismiss', date: string, log?: LogInput) {
    const { error } = await supabase.rpc('home_update_reminder', {
        p_household: reminder.household_id, p_reminder: reminder.id, p_revision: reminder.revision,
        p_action: action, p_date: date, ...(log && { p_log: log }),
    });
    if (error) throw error;
}

export async function createHousehold(name: string): Promise<string> {
    const { data, error } = await supabase.rpc('home_create_household', { p_name: name });
    if (error) throw error;
    return data;
}

export type Member = { user_id: string; email: string };
export type InviteCandidate = Member & { full_name: string | null };
export type IncomingInvite = { code: string; household_name: string; inviter_name: string | null };

export async function readMembers(household: string): Promise<Member[]> {
    const { data, error } = await supabase.rpc('home_list_members', { p_household: household });
    if (error) throw error;
    return data;
}

export async function createInvite(household: string, email: string): Promise<string> {
    const { data, error } = await supabase.rpc('home_create_invite', { p_household: household, p_email: email });
    if (error) throw error;
    return data;
}

export async function searchInviteCandidates(household: string, query: string): Promise<InviteCandidate[]> {
    const { data, error } = await supabase.rpc('home_search_invite_candidates', { p_household: household, p_query: query });
    if (error) throw error;
    return data;
}

export async function inviteMember(household: string, user: string) {
    const { error } = await supabase.rpc('home_invite_member', { p_household: household, p_user: user });
    if (error) throw error;
}

export async function readOutgoingInvites(household: string): Promise<InviteCandidate[]> {
    const { data, error } = await supabase.rpc('home_list_outgoing_invites', { p_household: household });
    if (error) throw error;
    return data;
}

export async function readIncomingInvites(): Promise<IncomingInvite[] | null> {
    const { data, error } = await supabase.rpc('home_list_incoming_invites');
    if (error?.code === 'PGRST202') return null;
    if (error) throw error;
    return data;
}

export async function acceptInvite(code: string): Promise<string> {
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(code)) {
        throw new Error('Enter the invite code shared by the household owner.');
    }
    const { data, error } = await supabase.rpc('home_accept_invite', { p_code: code });
    if (error) throw error;
    return data;
}

export async function removeMember(household: string, user: string) {
    const { error } = await supabase.rpc('home_remove_member', { p_household: household, p_user: user });
    if (error) throw error;
}

export function errorMessage(error: unknown): string {
    return error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Something went wrong. Try again.';
}

const moneyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (cents: number) => moneyFormat.format(cents / 100);
export const moneyInput = (cents: number | null | undefined) => cents == null ? '' : (cents / 100).toFixed(2);

export function parseMoney(value: string) {
    if (!value) return null;
    if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value) || Number(value) > 21474836.47) {
        throw new Error('Enter a dollar amount with up to two decimal places.');
    }
    return Math.round(Number(value) * 100);
}

export function localDate(date = new Date()) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
        .map(part => String(part).padStart(2, '0')).join('-');
}
export const today = () => localDate();
export const dateLabel = (date: string) => new Date(date + 'T12:00:00').toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
});
export const effectiveDue = (reminder: Reminder) => reminder.snoozed_until ?? reminder.due_on;
export const byDue = (a: Reminder, b: Reminder) => effectiveDue(a).localeCompare(effectiveDue(b));

export function daysAfter(date: string, days: number) {
    const next = new Date(date + 'T12:00:00');
    next.setDate(next.getDate() + days);
    return localDate(next);
}
