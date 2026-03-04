import { isSupabaseConfigured, supabase } from './supabaseClient';

const MOCK_USER_KEY = 'police_kothay_mock_user';

// ─── Mock Auth ────────────────────────────────────────────────

function getMockUser() {
    try {
        const data = localStorage.getItem(MOCK_USER_KEY);
        return data ? JSON.parse(data) : null;
    } catch {
        return null;
    }
}

function setMockUser(user) {
    if (user) {
        localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
    } else {
        localStorage.removeItem(MOCK_USER_KEY);
    }
}

async function mockSignIn(email) {
    const user = {
        id: 'mock-' + email.replace(/[^a-z0-9]/gi, '-'),
        email,
        created_at: new Date().toISOString(),
    };
    setMockUser(user);
    return user;
}

async function mockSignOut() {
    setMockUser(null);
}

function mockGetCurrentUser() {
    return getMockUser();
}

// ─── Supabase Auth ───────────────────────────────────────────

async function supabaseSignIn(email) {
    const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
            shouldCreateUser: true,
        },
    });
    if (error) throw error;
    return { message: 'Check your email for the login link!' };
}

async function supabaseSignOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}

async function supabaseGetCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}

function supabaseOnAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange((event, session) => {
        callback(session?.user || null, event);
    });
}

// ─── Public API ──────────────────────────────────────────────

const useMock = !isSupabaseConfigured();

export const authService = {
    signIn: useMock ? mockSignIn : supabaseSignIn,
    signOut: useMock ? mockSignOut : supabaseSignOut,
    getCurrentUser: useMock ? mockGetCurrentUser : supabaseGetCurrentUser,
    onAuthStateChange: useMock
        ? (callback) => {
            // For mock, just call with current user immediately
            const user = getMockUser();
            callback(user, user ? 'SIGNED_IN' : 'SIGNED_OUT');
            return { data: { subscription: { unsubscribe: () => { } } } };
        }
        : supabaseOnAuthStateChange,
    isMock: useMock,
};
