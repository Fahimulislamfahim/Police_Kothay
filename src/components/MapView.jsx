import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { REPORT_TYPES, reportService } from '../services/reportService';
import Disclaimer from './Disclaimer';
import FilterBar from './FilterBar';
import FloatingReportButton from './FloatingReportButton';
import Header from './Header';
import ReportCard from './ReportCard';
import ReportModal from './ReportModal';

// Fix default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;

// ─── Custom marker icon creator ──────────────────────────────
function createMarkerIcon(type, status) {
    const config = REPORT_TYPES[type];
    const opacity = status === 'outdated' ? 0.6 : 1;

    return L.divIcon({
        className: '',
        html: `
      <div class="custom-marker ${config.markerClass}" style="width:40px;height:40px;opacity:${opacity};position:relative;">
        ${status !== 'outdated' ? '<div class="marker-pulse"></div>' : ''}
        <span style="font-size:20px;position:relative;z-index:2;">${config.icon}</span>
      </div>
    `,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -44],
    });
}

// ─── Map click handler component ─────────────────────────────
function MapClickHandler({ isClickMode, onMapClick }) {
    useMapEvents({
        click: (e) => {
            if (isClickMode) {
                onMapClick(e.latlng);
            }
        },
    });
    return null;
}

// ─── Fly to location component ───────────────────────────────
function FlyToLocation({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.flyTo(center, 15, { duration: 1 });
        }
    }, [center, map]);
    return null;
}

const toastStyle = {
    background: '#1e1f2e',
    color: '#ecf0f1',
    border: '1px solid rgba(255,255,255,0.1)',
};

// ─── Main MapView ────────────────────────────────────────────
export default function MapView() {
    const [reports, setReports] = useState([]);
    const [filter, setFilter] = useState('all');
    const [isClickMode, setIsClickMode] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [flyTo, setFlyTo] = useState(null);
    const [loading, setLoading] = useState(true);
    const refreshInterval = useRef(null);

    // ─── Load reports ───────────────────────────────────────
    const loadReports = useCallback(async () => {
        try {
            const data = await reportService.getReports(filter);
            setReports(data);
        } catch (err) {
            console.error('Failed to load reports:', err);
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        loadReports();
        refreshInterval.current = setInterval(loadReports, 30000);
        return () => clearInterval(refreshInterval.current);
    }, [loadReports]);

    // ─── Handle map click (no auth needed) ─────────────────
    const handleMapClick = (latlng) => {
        setSelectedLocation(latlng);
        setShowModal(true);
        setIsClickMode(false);
    };

    // ─── Submit report ─────────────────────────────────────
    const handleSubmitReport = async (type) => {
        if (!selectedLocation) return;

        try {
            const newReport = await reportService.createReport({
                latitude: selectedLocation.lat,
                longitude: selectedLocation.lng,
                type,
            });

            setReports(prev => [newReport, ...prev]);
            setShowModal(false);
            setSelectedLocation(null);

            toast.success(`${REPORT_TYPES[type].icon} Report added!`, {
                style: { ...toastStyle, border: '1px solid rgba(16, 185, 129, 0.3)' },
            });
        } catch (err) {
            toast.error(err.message, {
                style: { ...toastStyle, border: '1px solid rgba(239, 68, 68, 0.3)' },
            });
        }
    };

    // ─── Confirm report (fact-check: real) ─────────────────
    const handleConfirm = async (reportId) => {
        try {
            await reportService.confirmReport(reportId);
            await loadReports();
            toast.success('✅ Verified as real!', {
                style: { ...toastStyle, border: '1px solid rgba(16, 185, 129, 0.3)' },
            });
        } catch (err) {
            toast.error(err.message, {
                style: { ...toastStyle, border: '1px solid rgba(239, 68, 68, 0.3)' },
            });
        }
    };

    // ─── Dispute report (fact-check: fake) ─────────────────
    const handleDispute = async (reportId) => {
        try {
            await reportService.disputeReport(reportId);
            await loadReports();
            toast('Marked as fake / gone', {
                icon: '🚫',
                style: { ...toastStyle, border: '1px solid rgba(245, 158, 11, 0.3)' },
            });
        } catch (err) {
            toast.error(err.message, {
                style: { ...toastStyle, border: '1px solid rgba(239, 68, 68, 0.3)' },
            });
        }
    };

    // ─── Use current location ──────────────────────────────
    const handleLocateMe = () => {
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setFlyTo([pos.coords.latitude, pos.coords.longitude]);
                },
                () => {
                    toast.error('Could not get your location', {
                        style: { ...toastStyle, border: '1px solid rgba(239,68,68,0.3)' },
                    });
                }
            );
        }
    };

    // Dhaka center
    const defaultCenter = [23.8103, 90.4125];

    return (
        <div className={`relative w-full h-full ${isClickMode ? 'map-click-mode' : ''}`}>
            {/* Header */}
            <Header onLocateMe={handleLocateMe} reportCount={reports.length} />

            {/* Filter Bar */}
            <FilterBar activeFilter={filter} onFilterChange={setFilter} />

            {/* Map */}
            <MapContainer
                center={defaultCenter}
                zoom={13}
                zoomControl={true}
                attributionControl={false}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    maxZoom={19}
                />
                <MapClickHandler isClickMode={isClickMode} onMapClick={handleMapClick} />
                {flyTo && <FlyToLocation center={flyTo} />}

                {/* Markers */}
                {reports.map((report) => (
                    <Marker
                        key={report.id}
                        position={[report.latitude, report.longitude]}
                        icon={createMarkerIcon(report.type, report._status)}
                    >
                        <Popup maxWidth={340} minWidth={300}>
                            <ReportCard
                                report={report}
                                onConfirm={() => handleConfirm(report.id)}
                                onDispute={() => handleDispute(report.id)}
                            />
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {/* Floating Report Button — no auth check */}
            <FloatingReportButton
                isActive={isClickMode}
                onClick={() => setIsClickMode(!isClickMode)}
            />

            {/* Click mode indicator */}
            {isClickMode && (
                <div className="absolute bottom-24 left-3 right-3 z-[1000] animate-slide-up">
                    <div className="glass-card px-4 py-3 flex items-center gap-3 border-brand-500/20 bg-gradient-to-r from-brand-500/10 to-dark-900/80">
                        <div className="w-2.5 h-2.5 rounded-full bg-brand-400 animate-pulse ring-4 ring-brand-400/20 flex-shrink-0"></div>
                        <span className="text-sm font-medium text-dark-200 flex-1">
                            Tap on the map to report
                        </span>
                        <button
                            onClick={() => setIsClickMode(false)}
                            className="px-3 py-1 rounded-lg text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Report Modal */}
            {showModal && (
                <ReportModal
                    location={selectedLocation}
                    onSubmit={handleSubmitReport}
                    onClose={() => {
                        setShowModal(false);
                        setSelectedLocation(null);
                    }}
                />
            )}

            {/* Disclaimer */}
            <Disclaimer />
        </div>
    );
}
