import { Plus, X } from 'lucide-react';

export default function FloatingReportButton({ isActive, onClick }) {
    return (
        <button
            onClick={onClick}
            id="add-report-button"
            className={`
        absolute bottom-7 right-4 z-[1000]
        flex items-center justify-center gap-2
        shadow-glow-lg
        transition-all duration-300 ease-out
        active:scale-90 font-semibold
        ${isActive
                    ? 'w-12 h-12 rounded-xl bg-red-500 hover:bg-red-400 rotate-0 shadow-[0_0_30px_rgba(239,68,68,0.4)]'
                    : 'h-12 px-5 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500 hover:scale-105'
                }
      `}
            title={isActive ? 'Cancel report' : 'Add report'}
        >
            {isActive ? (
                <X size={22} className="text-white" />
            ) : (
                <>
                    <Plus size={20} className="text-white" />
                    <span className="text-white text-sm tracking-wide">Report</span>
                </>
            )}

            {/* Ripple effect when not active */}
            {!isActive && (
                <span className="absolute inset-0 rounded-2xl animate-ping bg-brand-500/20 pointer-events-none" />
            )}
        </button>
    );
}
