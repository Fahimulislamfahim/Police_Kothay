import { AlertTriangle, MapPin, X } from 'lucide-react';
import { useState } from 'react';
import { REPORT_TYPES, reportService } from '../services/reportService';

export default function ReportModal({ location, onSubmit, onClose }) {
    const [selectedType, setSelectedType] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const remaining = reportService.getRemainingReports();

    const handleSubmit = async () => {
        if (!selectedType) return;
        setSubmitting(true);
        try {
            await onSubmit(selectedType);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[2000] flex items-end sm:items-center justify-center p-4 animate-fade-in">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-md glass-card p-6 animate-slide-up">
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 btn-icon w-8 h-8"
                >
                    <X size={16} className="text-dark-300" />
                </button>

                {/* Header */}
                <div className="mb-6">
                    <h2 className="text-xl font-display font-bold text-white mb-1">
                        Add Report
                    </h2>
                    <div className="flex items-center gap-2 text-dark-400 text-sm">
                        <MapPin size={14} />
                        <span>
                            {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                        </span>
                    </div>
                </div>

                {/* Report type grid */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    {Object.entries(REPORT_TYPES).map(([key, config]) => (
                        <button
                            key={key}
                            onClick={() => setSelectedType(key)}
                            className={`
                relative p-4 rounded-xl border-2 transition-all duration-200
                flex flex-col items-center gap-2 group
                ${selectedType === key
                                    ? 'border-brand-500 bg-brand-500/10 shadow-glow'
                                    : 'border-white/10 bg-dark-800/40 hover:border-white/20 hover:bg-dark-800/60'
                                }
              `}
                        >
                            <span className="text-3xl group-hover:scale-110 transition-transform duration-200">
                                {config.icon}
                            </span>
                            <span
                                className={`text-sm font-medium ${selectedType === key ? 'text-brand-400' : 'text-dark-300'
                                    }`}
                            >
                                {config.label}
                            </span>
                            {selectedType === key && (
                                <div className="absolute top-2 right-2 w-5 h-5 bg-brand-500 rounded-full flex items-center justify-center animate-scale-in">
                                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                            )}
                        </button>
                    ))}
                </div>

                {/* Rate limit warning */}
                {remaining <= 1 && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-4 animate-fade-in">
                        <AlertTriangle size={16} className="text-amber-400 flex-shrink-0" />
                        <span className="text-xs text-amber-300">
                            {remaining === 0
                                ? 'Rate limit reached. Try again later.'
                                : `${remaining} report remaining this hour.`}
                        </span>
                    </div>
                )}

                {/* Submit */}
                <button
                    onClick={handleSubmit}
                    disabled={!selectedType || submitting || remaining === 0}
                    className={`
            w-full py-3.5 rounded-xl font-semibold text-base transition-all duration-200
            flex items-center justify-center gap-2
            ${selectedType && !submitting && remaining > 0
                            ? 'btn-primary'
                            : 'bg-dark-800/60 text-dark-500 cursor-not-allowed'
                        }
          `}
                >
                    {submitting ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Submitting...
                        </>
                    ) : (
                        <>
                            <MapPin size={18} />
                            Submit Report
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
