import { localDate, money, moneyInput, type HomeData, type Household, type WorkLog } from './data';

function downloadFile(contents: string, type: string, filename: string) {
    const url = URL.createObjectURL(new Blob([contents], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.hidden = true;
    document.body.append(link);
    try {
        link.click();
    } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

function householdSlug(name: string) {
    return name.normalize('NFKC').toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 80).replace(/^-+|-+$/g, '') || 'household';
}

function csvCell(value: string) {
    const text = /^[\t\r\n\0]|^\s*[=+\-@＝＋－＠]/u.test(value) ? "'" + value : value;
    return '"' + text.replaceAll('"', '""') + '"';
}

export function downloadHistoryCsv(household: Household, logs: WorkLog[], data: HomeData) {
    const assets = new Map(data.assets.map(asset => [asset.id, asset.name]));
    const projects = new Map(data.projects.map(project => [project.id, project.name]));
    const reminders = new Map(data.reminders.map(reminder => [reminder.id, reminder.title]));
    const header = ['Date', 'Work', 'Area', 'Asset', 'Project', 'Maintenance reminder', 'Notes', 'Cost (USD)', 'Cost items'];
    const rows = logs.map(log => [
        log.worked_on, log.title, log.area,
        assets.get(log.asset_id ?? '') ?? '',
        projects.get(log.project_id ?? '') ?? '',
        reminders.get(log.reminder_id ?? '') ?? '',
        log.notes, moneyInput(log.cost_cents),
        log.cost_items.map(item => item.label + ': ' + money(item.cents)).join('\n'),
    ]);
    const contents = '\ufeff' + [header, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
    downloadFile(contents, 'text/csv;charset=utf-8', 'simplehome-' + householdSlug(household.name) +
        '-history-' + localDate() + '.csv');
}

export function downloadHouseholdJson(household: Household, data: HomeData) {
    const exportedAt = new Date();
    const contents = JSON.stringify({
        format_version: 1,
        exported_at: exportedAt.toISOString(),
        household: { id: household.id, name: household.name },
        currency: 'USD',
        work_logs: data.logs,
        assets: data.assets,
        projects: data.projects,
        reminders: data.reminders,
    }, null, 2) + '\n';
    downloadFile(contents, 'application/json;charset=utf-8', 'simplehome-' + householdSlug(household.name) +
        '-' + localDate(exportedAt) + '.json');
}
