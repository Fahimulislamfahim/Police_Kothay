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
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[1000] animate-slide-down">
            <div className="flex items-center gap-1.5 p-1.5 glass-card">
                {FILTERS.map((f) => (
                    <button
                        key={f.key}
                        onClick={() => onFilterChange(f.key)}
                        className={`
              flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium
              transition-all duration-200 whitespace-nowrap
              ${activeFilter === f.key
                                ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30 shadow-glow'
                                : 'text-dark-400 hover:text-dark-200 hover:bg-white/5 border border-transparent'
                            }
            `}
                    >
                        <span className="text-base">{f.icon}</span>
                        <span className="hidden sm:inline">{f.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
