import { Download, Shield, Smartphone, Wifi, X, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function InstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showBanner, setShowBanner] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);
    const [showUpdateToast, setShowUpdateToast] = useState(false);

    useEffect(() => {
        // Check if already installed
        if (window.matchMedia('(display-mode: standalone)').matches) {
            setIsInstalled(true);
            return;
        }

        // Listen for install prompt
        const handleBeforeInstall = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);

            // Show banner after 30 seconds of usage (not immediately)
            const dismissed = localStorage.getItem('police_kothay_install_dismissed');
            const dismissedAt = dismissed ? parseInt(dismissed) : 0;
            const daysSinceDismiss = (Date.now() - dismissedAt) / (1000 * 60 * 60 * 24);

            if (!dismissed || daysSinceDismiss > 3) {
                setTimeout(() => setShowBanner(true), 30000);
            }
        };

        // Listen for successful install
        const handleAppInstalled = () => {
            setIsInstalled(true);
            setShowBanner(false);
            setDeferredPrompt(null);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    // Listen for SW updates
    useEffect(() => {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then((registration) => {
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    if (newWorker) {
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                setShowUpdateToast(true);
                            }
                        });
                    }
                });
            });
        }
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            setShowBanner(false);
        }
        setDeferredPrompt(null);
    };

    const handleDismiss = () => {
        setShowBanner(false);
        localStorage.setItem('police_kothay_install_dismissed', Date.now().toString());
    };

    const handleUpdate = () => {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then((registration) => {
                if (registration.waiting) {
                    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                }
            });
        }
        window.location.reload();
    };

    // ─── Update Available Toast ────────────────────────────
    if (showUpdateToast) {
        return (
            <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[4000] animate-slide-up">
                <div className="glass-card px-5 py-3 flex items-center gap-3">
                    <Zap size={18} className="text-brand-400 flex-shrink-0" />
                    <div>
                        <p className="text-sm font-medium text-white">Update Available</p>
                        <p className="text-xs text-dark-400">A new version is ready</p>
                    </div>
                    <button
                        onClick={handleUpdate}
                        className="px-4 py-1.5 rounded-lg bg-brand-500/20 border border-brand-500/30 text-brand-400 text-xs font-medium hover:bg-brand-500/30 transition-all"
                    >
                        Update
                    </button>
                </div>
            </div>
        );
    }

    // ─── Install Banner ────────────────────────────────────
    if (!showBanner || isInstalled) return null;

    return (
        <div className="fixed bottom-20 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-sm z-[4000] animate-slide-up">
            <div className="glass-card p-4 relative">
                {/* Close button */}
                <button
                    onClick={handleDismiss}
                    className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors"
                >
                    <X size={14} className="text-dark-400" />
                </button>

                {/* Header */}
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-glow flex-shrink-0">
                        <Shield size={20} className="text-white" />
                    </div>
                    <div>
                        <h3 className="font-display font-bold text-white text-sm">
                            Install Police Kothay
                        </h3>
                        <p className="text-[11px] text-dark-400">
                            Get the full app experience
                        </p>
                    </div>
                </div>

                {/* Benefits */}
                <div className="flex gap-3 mb-4">
                    <div className="flex items-center gap-1.5 text-[11px] text-dark-300">
                        <Smartphone size={12} className="text-brand-400" />
                        Home screen
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-dark-300">
                        <Wifi size={12} className="text-emerald-400" />
                        Works offline
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-dark-300">
                        <Zap size={12} className="text-amber-400" />
                        Faster loading
                    </div>
                </div>

                {/* Install button */}
                <button
                    onClick={handleInstall}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl btn-primary text-sm"
                >
                    <Download size={16} />
                    Install App
                </button>
            </div>
        </div>
    );
}
