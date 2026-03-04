import { isSupabaseConfigured, supabase } from './supabaseClient';

const STORAGE_KEY = 'police_kothay_reports';
const CONFIRMATION_KEY = 'police_kothay_confirmations';
const RATE_LIMIT_KEY = 'police_kothay_rate_limit';
const DEVICE_ID_KEY = 'police_kothay_device_id';
const ACTION_COOLDOWN_KEY = 'police_kothay_action_cooldown';
const MAX_REPORTS_PER_HOUR = 3;
const ACTION_COOLDOWN_MS = 10000; // 10 seconds between actions
const OUTDATED_THRESHOLD_MS = 3 * 60 * 60 * 1000; // 3 hours
const EXPIRED_THRESHOLD_MS = 6 * 60 * 60 * 1000;  // 6 hours

// ─── Helper: generate UUID ────────────────────────────────────
function generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

// ─── Device fingerprint (anonymous anti-spam ID) ─────────────
export function getDeviceId() {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
        id = 'device-' + generateId();
        localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
}

// ─── Action cooldown (prevent rapid spam) ────────────────────
function checkActionCooldown() {
    try {
        const last = parseInt(localStorage.getItem(ACTION_COOLDOWN_KEY) || '0');
        return Date.now() - last >= ACTION_COOLDOWN_MS;
    } catch {
        return true;
    }
}

function recordAction() {
    localStorage.setItem(ACTION_COOLDOWN_KEY, Date.now().toString());
}

export function getCooldownRemaining() {
    try {
        const last = parseInt(localStorage.getItem(ACTION_COOLDOWN_KEY) || '0');
        const remaining = ACTION_COOLDOWN_MS - (Date.now() - last);
        return Math.max(0, Math.ceil(remaining / 1000));
    } catch {
        return 0;
    }
}

// ─── Helper: time ago string ──────────────────────────────────
export function timeAgo(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
}

// ─── Helper: report status ───────────────────────────────────
export function getReportStatus(report) {
    const now = new Date();
    const lastConfirmed = new Date(report.last_confirmed_at || report.created_at);
    const age = now - lastConfirmed;

    if (age >= EXPIRED_THRESHOLD_MS) return 'expired';
    if (age >= OUTDATED_THRESHOLD_MS) return 'outdated';
    return 'active';
}

// ─── Helper: report type config ──────────────────────────────
export const REPORT_TYPES = {
    police: {
        label: 'Police Checkpoint',
        icon: '🚔',
        emoji: '👮',
        color: '#3b82f6',
        bgClass: 'badge-police',
        markerClass: 'police',
    },
    accident: {
        label: 'Accident',
        icon: '🚑',
        emoji: '🚨',
        color: '#ef4444',
        bgClass: 'badge-accident',
        markerClass: 'accident',
    },
    roadblock: {
        label: 'Roadblock',
        icon: '🚧',
        emoji: '⛔',
        color: '#f59e0b',
        bgClass: 'badge-roadblock',
        markerClass: 'roadblock',
    },
    traffic: {
        label: 'Heavy Traffic',
        icon: '🚗',
        emoji: '🛑',
        color: '#f97316',
        bgClass: 'badge-traffic',
        markerClass: 'traffic',
    },
};

// ─── LOCAL STORAGE (Mock) Functions ──────────────────────────

function getLocalReports() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

function saveLocalReports(reports) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function getLocalConfirmations() {
    try {
        const data = localStorage.getItem(CONFIRMATION_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

function saveLocalConfirmations(confirmations) {
    localStorage.setItem(CONFIRMATION_KEY, JSON.stringify(confirmations));
}

// ─── Rate Limiting ───────────────────────────────────────────

function checkRateLimit() {
    try {
        const data = localStorage.getItem(RATE_LIMIT_KEY);
        const timestamps = data ? JSON.parse(data) : [];
        const oneHourAgo = Date.now() - 3600000;
        const recent = timestamps.filter(t => t > oneHourAgo);
        return recent.length < MAX_REPORTS_PER_HOUR;
    } catch {
        return true;
    }
}

function recordReport() {
    try {
        const data = localStorage.getItem(RATE_LIMIT_KEY);
        const timestamps = data ? JSON.parse(data) : [];
        const oneHourAgo = Date.now() - 3600000;
        const recent = timestamps.filter(t => t > oneHourAgo);
        recent.push(Date.now());
        localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
    } catch {
        // ignore
    }
}

function getRemainingReports() {
    try {
        const data = localStorage.getItem(RATE_LIMIT_KEY);
        const timestamps = data ? JSON.parse(data) : [];
        const oneHourAgo = Date.now() - 3600000;
        const recent = timestamps.filter(t => t > oneHourAgo);
        return Math.max(0, MAX_REPORTS_PER_HOUR - recent.length);
    } catch {
        return MAX_REPORTS_PER_HOUR;
    }
}

// ─── Mock API ────────────────────────────────────────────────

async function mockGetReports(filter) {
    let reports = getLocalReports();

    // filter expired
    reports = reports.filter(r => getReportStatus(r) !== 'expired');

    // add status to each
    reports = reports.map(r => ({
        ...r,
        _status: getReportStatus(r),
    }));

    // filter by type
    if (filter && filter !== 'all') {
        reports = reports.filter(r => r.type === filter);
    }

    return reports;
}

async function mockCreateReport({ latitude, longitude, type }) {
    if (!checkRateLimit()) {
        throw new Error(`Rate limit exceeded. You can submit ${MAX_REPORTS_PER_HOUR} reports per hour. Try again later.`);
    }
    if (!checkActionCooldown()) {
        const secs = getCooldownRemaining();
        throw new Error(`Please wait ${secs}s before submitting again.`);
    }

    const deviceId = getDeviceId();
    const report = {
        id: generateId(),
        latitude,
        longitude,
        type,
        created_at: new Date().toISOString(),
        last_confirmed_at: new Date().toISOString(),
        confirm_count: 0,
        dispute_count: 0,
        status: 'active',
        user_id: deviceId,
    };

    const reports = getLocalReports();
    reports.push(report);
    saveLocalReports(reports);
    recordReport();
    recordAction();

    return { ...report, _status: 'active' };
}

async function mockConfirmReport(reportId) {
    if (!checkActionCooldown()) {
        const secs = getCooldownRemaining();
        throw new Error(`Please wait ${secs}s before voting again.`);
    }

    const deviceId = getDeviceId();
    const reports = getLocalReports();
    const confirmations = getLocalConfirmations();
    const idx = reports.findIndex(r => r.id === reportId);

    if (idx === -1) throw new Error('Report not found');

    // check if already voted by this device
    const existing = confirmations.find(
        c => c.report_id === reportId && c.user_id === deviceId
    );
    if (existing) throw new Error('You have already voted on this report');

    reports[idx].confirm_count += 1;
    reports[idx].last_confirmed_at = new Date().toISOString();

    confirmations.push({
        id: generateId(),
        report_id: reportId,
        user_id: deviceId,
        action: 'confirm',
        created_at: new Date().toISOString(),
    });

    saveLocalReports(reports);
    saveLocalConfirmations(confirmations);
    recordAction();

    return reports[idx];
}

async function mockDisputeReport(reportId) {
    if (!checkActionCooldown()) {
        const secs = getCooldownRemaining();
        throw new Error(`Please wait ${secs}s before voting again.`);
    }

    const deviceId = getDeviceId();
    const reports = getLocalReports();
    const confirmations = getLocalConfirmations();
    const idx = reports.findIndex(r => r.id === reportId);

    if (idx === -1) throw new Error('Report not found');

    const existing = confirmations.find(
        c => c.report_id === reportId && c.user_id === deviceId
    );
    if (existing) throw new Error('You have already voted on this report');

    reports[idx].dispute_count += 1;

    confirmations.push({
        id: generateId(),
        report_id: reportId,
        user_id: deviceId,
        action: 'dispute',
        created_at: new Date().toISOString(),
    });

    saveLocalReports(reports);
    saveLocalConfirmations(confirmations);
    recordAction();

    return reports[idx];
}

// ─── Supabase API ────────────────────────────────────────────

async function supabaseGetReports(filter) {
    const sixHoursAgo = new Date(Date.now() - EXPIRED_THRESHOLD_MS).toISOString();

    let query = supabase
        .from('reports')
        .select('*')
        .eq('status', 'active')
        .gte('last_confirmed_at', sixHoursAgo)
        .order('created_at', { ascending: false });

    if (filter && filter !== 'all') {
        query = query.eq('type', filter);
    }

    const { data, error } = await query;
    if (error) throw error;

    return (data || []).map(r => ({
        ...r,
        _status: getReportStatus(r),
    }));
}

async function supabaseCreateReport({ latitude, longitude, type, userId }) {
    if (!checkRateLimit()) {
        throw new Error(`Rate limit exceeded. Max ${MAX_REPORTS_PER_HOUR} reports per hour.`);
    }

    const { data, error } = await supabase
        .from('reports')
        .insert({
            latitude,
            longitude,
            type,
            user_id: userId,
        })
        .select()
        .single();

    if (error) throw error;
    recordReport();
    return { ...data, _status: 'active' };
}

async function supabaseConfirmReport(reportId, userId) {
    // Check existing
    const { data: existing } = await supabase
        .from('confirmations')
        .select('id')
        .eq('report_id', reportId)
        .eq('user_id', userId)
        .eq('action', 'confirm')
        .single();

    if (existing) throw new Error('Already confirmed');

    // Insert confirmation
    await supabase.from('confirmations').insert({
        report_id: reportId,
        user_id: userId,
        action: 'confirm',
    });

    // Update report
    const { data, error } = await supabase.rpc('increment_confirm', {
        rid: reportId,
    });

    if (error) {
        // Fallback: manual update
        const { data: report } = await supabase
            .from('reports')
            .select('confirm_count')
            .eq('id', reportId)
            .single();

        await supabase
            .from('reports')
            .update({
                confirm_count: (report?.confirm_count || 0) + 1,
                last_confirmed_at: new Date().toISOString(),
            })
            .eq('id', reportId);
    }

    return data;
}

async function supabaseDisputeReport(reportId, userId) {
    const { data: existing } = await supabase
        .from('confirmations')
        .select('id')
        .eq('report_id', reportId)
        .eq('user_id', userId)
        .eq('action', 'dispute')
        .single();

    if (existing) throw new Error('Already disputed');

    await supabase.from('confirmations').insert({
        report_id: reportId,
        user_id: userId,
        action: 'dispute',
    });

    const { data: report } = await supabase
        .from('reports')
        .select('dispute_count')
        .eq('id', reportId)
        .single();

    await supabase
        .from('reports')
        .update({
            dispute_count: (report?.dispute_count || 0) + 1,
        })
        .eq('id', reportId);
}

// ─── Public API (auto-switches between mock and supabase) ────

const useMock = !isSupabaseConfigured();

export const reportService = {
    getReports: useMock ? mockGetReports : supabaseGetReports,
    createReport: useMock ? mockCreateReport : supabaseCreateReport,
    confirmReport: useMock ? mockConfirmReport : supabaseConfirmReport,
    disputeReport: useMock ? mockDisputeReport : supabaseDisputeReport,
    checkRateLimit,
    getRemainingReports,
    REPORT_TYPES,
};
