import { MapPin, Navigation, Shield } from 'lucide-react';

export default function Header({ onLocateMe, reportCount }) {
    return (
        <div className="absolute top-0 left-0 right-0 z-[1000] p-3">
            <div className="glass-card px-4 py-3 flex items-center justify-between">
                {/* Logo / Brand */}
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-glow">
                        <Shield size={18} className="text-white" />
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-white text-base leading-tight">
                            Police Kothay
                        </h1>
                        <p className="text-[10px] text-dark-400 leading-tight">
                            Community Safety Alerts
                        </p>
                    </div>
                </div>

                {/* Right side controls */}
                <div className="flex items-center gap-2">
                    {/* Report count badge */}
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-dark-800/60 border border-white/5">
                        <MapPin size={13} className="text-brand-400" />
                        <span className="text-xs font-medium text-dark-300">
                            {reportCount} active
                        </span>
                    </div>

                    {/* Locate me */}
                    <button
                        onClick={onLocateMe}
                        className="btn-icon"
                        title="My location"
                    >
                        <Navigation size={16} className="text-dark-300" />
                    </button>
                </div>
            </div>
        </div>
    );
}
