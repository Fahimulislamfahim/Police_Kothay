import { MapPin, Navigation, Shield } from 'lucide-react';

export default function Header({ onLocateMe, reportCount }) {
    return (
        <div className="absolute top-0 left-0 right-0 z-[1001] p-3">
            <div className="glass-card px-3 py-2.5 flex items-center justify-between">
                {/* Logo / Brand */}
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-glow ring-2 ring-brand-500/20">
                        <Shield size={16} className="text-white" />
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-white text-sm leading-tight">
                            Police Kothay
                        </h1>
                        <p className="text-[9px] text-dark-400 leading-tight tracking-wide uppercase">
                            Community Safety
                        </p>
                    </div>
                </div>

                {/* Right side controls */}
                <div className="flex items-center gap-1.5">
                    {/* Report count badge */}
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-dark-800/60 border border-white/5">
                        <MapPin size={12} className="text-brand-400" />
                        <span className="text-[11px] font-semibold text-dark-300">
                            {reportCount}
                        </span>
                        <span className="text-[10px] text-dark-500 hidden xs:inline">
                            active
                        </span>
                    </div>

                    {/* Locate me */}
                    <button
                        onClick={onLocateMe}
                        className="w-8 h-8 flex items-center justify-center rounded-lg
                        bg-dark-800/60 border border-white/10
                        hover:bg-dark-700/80 hover:border-white/20
                        active:scale-90 transition-all duration-150
                        group"
                        title="My location"
                    >
                        <Navigation size={14} className="text-dark-300 group-hover:text-brand-400 transition-colors" />
                    </button>
                </div>
            </div>
        </div>
    );
}
