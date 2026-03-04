import { AlertTriangle, CheckCircle2, Clock, MapPin, ShieldCheck, ThumbsDown, ThumbsUp, XCircle } from 'lucide-react';
import { REPORT_TYPES, timeAgo } from '../services/reportService';

// Calculate credibility score
function getCredibility(report) {
    const total = report.confirm_count + report.dispute_count;
    if (total === 0) return { score: null, label: 'Unverified', color: 'text-dark-400', bg: 'bg-dark-700/50' };

    const percent = Math.round((report.confirm_count / total) * 100);

    if (percent >= 75) return { score: percent, label: 'Highly Trusted', color: 'text-emerald-400', bg: 'bg-emerald-500/15' };
    if (percent >= 50) return { score: percent, label: 'Likely Real', color: 'text-blue-400', bg: 'bg-blue-500/15' };
    if (percent >= 25) return { score: percent, label: 'Disputed', color: 'text-amber-400', bg: 'bg-amber-500/15' };
    return { score: percent, label: 'Likely Fake', color: 'text-red-400', bg: 'bg-red-500/15' };
}

export default function ReportCard({ report, onConfirm, onDispute }) {
    const config = REPORT_TYPES[report.type];
    const isOutdated = report._status === 'outdated';
    const credibility = getCredibility(report);
    const totalVotes = report.confirm_count + report.dispute_count;

    return (
        <div className="bg-dark-900 border border-white/10 rounded-2xl overflow-hidden shadow-glass min-w-[300px] animate-scale-in">
            {/* Header with type badge */}
            <div className="px-4 py-3 flex items-center gap-3 border-b border-white/5"
                style={{ background: `${config.color}15` }}
            >
                <span className="text-2xl">{config.icon}</span>
                <div className="flex-1">
                    <h3 className="font-display font-bold text-white text-sm">
                        {config.label}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <Clock size={11} className="text-dark-400" />
                        <span className="text-xs text-dark-400">
                            Reported {timeAgo(report.created_at)}
                        </span>
                    </div>
                </div>
                {isOutdated && (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-500/20">
                        <AlertTriangle size={12} className="text-amber-400" />
                        <span className="text-[10px] font-medium text-amber-400">Outdated</span>
                    </div>
                )}
            </div>

            {/* Fact-Check Credibility Bar */}
            <div className="px-4 py-3 border-b border-white/5">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                        <ShieldCheck size={14} className={credibility.color} />
                        <span className={`text-xs font-semibold ${credibility.color}`}>
                            {credibility.label}
                        </span>
                    </div>
                    <span className="text-xs text-dark-500">
                        {totalVotes === 0 ? 'No votes yet' : `${totalVotes} vote${totalVotes > 1 ? 's' : ''}`}
                    </span>
                </div>

                {/* Credibility progress bar */}
                {totalVotes > 0 ? (
                    <div className="w-full h-2 rounded-full bg-dark-800 overflow-hidden flex">
                        <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500 rounded-l-full"
                            style={{ width: `${credibility.score}%` }}
                        />
                        <div
                            className="h-full bg-gradient-to-r from-red-400 to-red-500 transition-all duration-500 rounded-r-full"
                            style={{ width: `${100 - credibility.score}%` }}
                        />
                    </div>
                ) : (
                    <div className="w-full h-2 rounded-full bg-dark-800 overflow-hidden">
                        <div className="h-full w-full bg-dark-700 animate-pulse" />
                    </div>
                )}

                {/* Vote breakdown */}
                <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1">
                        <CheckCircle2 size={12} className="text-emerald-400" />
                        <span className="text-[11px] text-emerald-400 font-medium">
                            {report.confirm_count} real
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <XCircle size={12} className="text-red-400" />
                        <span className="text-[11px] text-red-400 font-medium">
                            {report.dispute_count} fake
                        </span>
                    </div>
                </div>
            </div>

            {/* Details */}
            <div className="px-4 py-2.5 space-y-1.5">
                <div className="flex items-center gap-2 text-dark-400 text-xs">
                    <MapPin size={12} />
                    <span>{report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}</span>
                </div>
                <div className="flex items-center gap-2 text-dark-400 text-xs">
                    <Clock size={12} />
                    <span>Last confirmed: {timeAgo(report.last_confirmed_at || report.created_at)}</span>
                </div>
            </div>

            {/* Fact-Check Action Buttons */}
            <div className="px-4 py-3 border-t border-white/5">
                <p className="text-[10px] text-dark-500 text-center mb-2 font-medium uppercase tracking-wider">
                    🔍 Fact Check This Report
                </p>
                <div className="flex gap-2">
                    <button
                        onClick={onConfirm}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
              bg-emerald-500/10 border border-emerald-500/20 text-emerald-400
              hover:bg-emerald-500/20 hover:border-emerald-500/30
              active:scale-[0.97] transition-all duration-200 text-sm font-medium"
                    >
                        <ThumbsUp size={14} />
                        It's Real
                    </button>
                    <button
                        onClick={onDispute}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
              bg-red-500/10 border border-red-500/20 text-red-400
              hover:bg-red-500/20 hover:border-red-500/30
              active:scale-[0.97] transition-all duration-200 text-sm font-medium"
                    >
                        <ThumbsDown size={14} />
                        It's Fake
                    </button>
                </div>
            </div>
        </div>
    );
}
