import { Plus, X } from 'lucide-react';

export default function FloatingReportButton({ isActive, onClick }) {
    return (
        <button
            onClick={onClick}
            id="add-report-button"
            className={`
        absolute bottom-8 right-6 z-[1000]
        w-14 h-14 rounded-2xl
        flex items-center justify-center
        shadow-glow-lg
        transition-all duration-300 ease-out
        active:scale-90
        ${isActive
                    ? 'bg-red-500 hover:bg-red-400 rotate-45 shadow-[0_0_30px_rgba(239,68,68,0.4)]'
                    : 'bg-gradient-to-br from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500 hover:scale-105'
                }
      `}
            title={isActive ? 'Cancel report' : 'Add report'}
        >
            {isActive ? (
                <X size={24} className="text-white -rotate-45" />
            ) : (
                <Plus size={24} className="text-white" />
            )}

            {/* Ripple effect when not active */}
            {!isActive && (
                <span className="absolute inset-0 rounded-2xl animate-ping bg-brand-500/20 pointer-events-none" />
            )}
        </button>
    );
}
