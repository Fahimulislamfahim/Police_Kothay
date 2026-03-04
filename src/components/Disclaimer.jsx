import { Info } from 'lucide-react';
import { useEffect, useState } from 'react';

const DISCLAIMER_SEEN_KEY = 'police_kothay_disclaimer_seen';

export default function Disclaimer() {
    const [showBanner, setShowBanner] = useState(false);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        const seen = localStorage.getItem(DISCLAIMER_SEEN_KEY);
        if (!seen) {
            setShowModal(true);
        }
        setShowBanner(true);
    }, []);

    const handleAccept = () => {
        localStorage.setItem(DISCLAIMER_SEEN_KEY, 'true');
        setShowModal(false);
    };

    return (
        <>
            {/* Bottom disclaimer banner */}
            {showBanner && (
                <div className="absolute bottom-3 left-3 z-[800]">
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-dark-900/70 backdrop-blur-sm border border-white/5 text-dark-500 text-[10px] hover:text-dark-300 transition-colors"
                    >
                        <Info size={10} />
                        Community Safety Information · Disclaimer
                    </button>
                </div>
            )}

            {/* First-visit disclaimer modal */}
            {showModal && (
                <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
                    <div className="relative w-full max-w-md glass-card p-6 animate-slide-up">
                        <div className="text-center mb-5">
                            <div className="w-14 h-14 rounded-2xl bg-brand-500/20 flex items-center justify-center mx-auto mb-3">
                                <Info size={24} className="text-brand-400" />
                            </div>
                            <h2 className="text-lg font-display font-bold text-white mb-1">
                                Community Safety Reporting
                            </h2>
                        </div>

                        <div className="space-y-3 text-sm text-dark-300 mb-6">
                            <p>
                                <strong className="text-white">Police Kothay</strong> is a community-driven platform
                                for sharing road safety information including traffic checkpoints,
                                accidents, roadblocks, and congestion.
                            </p>
                            <p>
                                ⚠️ This app provides community traffic information only.
                                We are not responsible for the accuracy of reports or any misuse of this service.
                            </p>
                            <p>
                                Reports are user-generated and may not reflect current conditions.
                                Always follow local traffic laws and regulations.
                            </p>
                        </div>

                        <button
                            onClick={handleAccept}
                            className="btn-primary w-full"
                        >
                            I Understand
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
