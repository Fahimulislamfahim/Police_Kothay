import { ArrowRight, CheckCircle, Mail, Shield, X } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

export default function LoginModal({ onClose }) {
    const { signIn } = useAuth();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim()) return;

        setLoading(true);
        try {
            const result = await signIn(email.trim());

            if (authService.isMock) {
                // Mock mode: instant login
                toast.success('Signed in successfully!', {
                    style: { background: '#1e1f2e', color: '#ecf0f1', border: '1px solid rgba(16,185,129,0.3)' },
                });
                onClose();
            } else {
                // Real mode: OTP sent
                setSent(true);
            }
        } catch (err) {
            toast.error(err.message || 'Login failed', {
                style: { background: '#1e1f2e', color: '#ecf0f1', border: '1px solid rgba(239,68,68,0.3)' },
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 animate-fade-in">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />

            {/* Modal */}
            <div className="relative w-full max-w-sm glass-card p-6 animate-slide-up">
                <button onClick={onClose} className="absolute top-4 right-4 btn-icon w-8 h-8">
                    <X size={16} className="text-dark-300" />
                </button>

                {!sent ? (
                    <>
                        {/* Header */}
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center mx-auto mb-4 shadow-glow">
                                <Shield size={28} className="text-white" />
                            </div>
                            <h2 className="text-xl font-display font-bold text-white mb-1">
                                Welcome Back
                            </h2>
                            <p className="text-sm text-dark-400">
                                {authService.isMock
                                    ? 'Enter any email to sign in (demo mode)'
                                    : 'Enter your email to receive a login link'}
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="relative">
                                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    className="input-field pl-11"
                                    required
                                    autoFocus
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !email.trim()}
                                className={`w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200
                  ${email.trim() && !loading ? 'btn-primary' : 'bg-dark-800/60 text-dark-500 cursor-not-allowed'}`}
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Signing In...
                                    </>
                                ) : (
                                    <>
                                        Continue
                                        <ArrowRight size={16} />
                                    </>
                                )}
                            </button>
                        </form>

                        {authService.isMock && (
                            <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                <p className="text-[11px] text-amber-300 text-center">
                                    🔧 Demo mode — Supabase not configured. Login is instant.
                                </p>
                            </div>
                        )}
                    </>
                ) : (
                    /* OTP sent confirmation */
                    <div className="text-center py-4">
                        <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4 animate-bounce-in">
                            <CheckCircle size={32} className="text-emerald-400" />
                        </div>
                        <h2 className="text-xl font-display font-bold text-white mb-2">
                            Check Your Email
                        </h2>
                        <p className="text-sm text-dark-400 mb-1">
                            We sent a login link to
                        </p>
                        <p className="text-sm text-brand-400 font-medium mb-4">{email}</p>
                        <p className="text-xs text-dark-500">
                            Click the link in the email to sign in.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
