import { REPORT_TYPES } from '../services/reportService';

const FILTERS = [
    { key: 'all', label: 'All', icon: '📍' },
    ...Object.entries(REPORT_TYPES).map(([key, config]) => ({
        key,
        label: config.label.split(' ')[0], // first word only
        icon: config.icon,
    })),
];

export default function FilterBar({ activeFilter, onFilterChange }) {
    return (
        <div className="absolute top-[72px] left-0 right-0 z-[1000] px-3 animate-slide-down">
            <div className="flex items-center gap-1 p-1 glass-card overflow-x-auto scrollbar-hide">
                {FILTERS.map((f) => (
                    <button
                        key={f.key}
                        onClick={() => onFilterChange(f.key)}
                        className={`
              relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold
              transition-all duration-200 whitespace-nowrap flex-shrink-0
              ${activeFilter === f.key
                                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30 shadow-glow'
                                : 'text-dark-400 hover:text-dark-200 hover:bg-white/5 border border-transparent'
                            }
            `}
                    >
                        <span className="text-sm">{f.icon}</span>
                        <span>{f.label}</span>
                        {activeFilter === f.key && (
                            <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-brand-400 animate-scale-in" />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
