import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Archive, Package, RefreshCw, Search, Truck } from 'lucide-react';
import { getAllBatches, getSimContext } from '../services/apiService';
import ArchiveBatchModal from './ArchiveBatchModal';
import TransferOwnershipModal from './TransferOwnershipModal';
import LogisticsTransferModal from './LogisticsTransferModal';
import BatchDetailsModal from './BatchDetailsModal';
import SupplyChainStepper from './SupplyChainStepper';
import InventorySkeleton from './InventorySkeleton';
import { toast } from 'react-toastify';
import { deriveOperationalStatus, OPERATIONAL } from '../utils/batchDerived';
import { stockDisplay } from '../utils/batchPresentation';
import './AllBatches.css';

const recalledSetFromSim = (sim) =>
    new Set((sim.recallsBatchIds || sim.recalls?.map((r) => r.batchId) || []).filter(Boolean));

const AllBatches = ({
    onBatchesUpdate,
    globalSearchTerm = '',
    medicineAddedSignal = 0,
    variant = 'inventory',
    manufacturerFilter = '',
    medicineNameFilter = '',
    operationalStatusFilter = '',
    showTransfers = true,
    showDeletes = true
}) => {
    const [batches, setBatches] = useState([]);
    const [sim, setSim] = useState({ recallsBatchIds: [], logisticsByBatch: {}, organizations: [], recalls: [] });
    const [filteredBatches, setFilteredBatches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedBatch, setSelectedBatch] = useState(null);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [showLogisticsModal, setShowLogisticsModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showArchiveModal, setShowArchiveModal] = useState(false);

    const isLogistics = variant === 'logistics';

    const fetchBatches = useCallback(async () => {
        setLoading(true);
        try {
            const result = await getAllBatches();
            const rows = result.batches || [];
            setBatches(rows);
            if (onBatchesUpdate) onBatchesUpdate(rows);

            try {
                const ctx = await getSimContext();
                setSim({
                    recallsBatchIds: ctx.recallsBatchIds || [],
                    logisticsByBatch: ctx.logisticsByBatch || {},
                    organizations: ctx.organizations || [],
                    recalls: ctx.recalls || []
                });
            } catch {
                setSim({ recallsBatchIds: [], logisticsByBatch: {}, organizations: [], recalls: [] });
            }
        } catch (err) {
            toast.error(err.message || 'Failed to load batches');
        } finally {
            setLoading(false);
        }
    }, [onBatchesUpdate]);

    const filterBatches = useCallback(() => {
        let filtered = [...batches];
        const rec = recalledSetFromSim(sim);

        const q = (globalSearchTerm || '').trim().toLowerCase();
        if (q) {
            filtered = filtered.filter(
                (batch) =>
                    batch.batchId?.toLowerCase().includes(q) ||
                    batch.name?.toLowerCase().includes(q) ||
                    batch.manufacturer?.toLowerCase().includes(q) ||
                    batch.owner?.toLowerCase().includes(q)
            );
        }

        const mf = (manufacturerFilter || '').trim().toLowerCase();
        if (mf) {
            filtered = filtered.filter((b) => (b.manufacturer || '').toLowerCase().includes(mf));
        }

        const nf = (medicineNameFilter || '').trim().toLowerCase();
        if (nf) {
            filtered = filtered.filter((b) => (b.name || '').toLowerCase().includes(nf));
        }

        const statusF = (operationalStatusFilter || '').trim();
        if (statusF) {
            filtered = filtered.filter((b) => {
                const op = deriveOperationalStatus(b.owner, rec.has(b.batchId));
                return op === statusF;
            });
        }

        if (isLogistics) {
            filtered = filtered.filter(
                (b) => deriveOperationalStatus(b.owner, rec.has(b.batchId)) === OPERATIONAL.IN_TRANSIT
            );
        }

        if (startDate) {
            filtered = filtered.filter((batch) => {
                const batchDate = new Date(batch.mfgDate);
                return batchDate >= new Date(startDate);
            });
        }

        if (endDate) {
            filtered = filtered.filter((batch) => {
                const batchDate = new Date(batch.mfgDate);
                return batchDate <= new Date(endDate);
            });
        }

        setFilteredBatches(filtered);
    }, [
        batches,
        endDate,
        globalSearchTerm,
        isLogistics,
        manufacturerFilter,
        medicineNameFilter,
        operationalStatusFilter,
        sim,
        startDate
    ]);

    const fetchBatchesRef = useRef(fetchBatches);
    fetchBatchesRef.current = fetchBatches;

    useEffect(() => {
        fetchBatches();
    }, [fetchBatches]);

    useEffect(() => {
        if (medicineAddedSignal > 0) {
            fetchBatchesRef.current();
        }
    }, [medicineAddedSignal]);

    useEffect(() => {
        filterBatches();
    }, [filterBatches]);

    const handleArchiveIntent = (batch) => {
        setSelectedBatch(batch);
        setShowArchiveModal(true);
    };

    const handleTransferClick = (batch) => {
        setSelectedBatch(batch);
        setShowTransferModal(true);
    };

    const handleLogisticsClick = (batch) => {
        setSelectedBatch(batch);
        setShowLogisticsModal(true);
    };

    const handleViewDetails = (batch) => {
        setSelectedBatch(batch);
        setShowDetailsModal(true);
    };

    const handleTransferSuccess = () => {
        setShowTransferModal(false);
        setShowLogisticsModal(false);
        setShowArchiveModal(false);
        fetchBatches();
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

    const isExpiryAlert = (expDate) => {
        if (!expDate) return false;
        const exp = new Date(expDate);
        exp.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const threeMonthsFromNow = new Date(today);
        threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
        return exp <= threeMonthsFromNow;
    };

    const isExpired = (expDate) => {
        if (!expDate) return false;
        const exp = new Date(expDate);
        exp.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return exp < today;
    };

    const getStatusColor = (owner) => {
        const ownerLower = owner?.toLowerCase() || '';
        if (ownerLower.includes('manufacturer')) return '#1a237e';
        if (ownerLower.includes('distributor')) return '#2e7d32';
        if (ownerLower.includes('retailer')) return '#fbc02d';
        if (ownerLower.includes('customer')) return '#7b1fa2';
        return '#666';
    };

    const logisticsLine = (batchId) =>
        sim.logisticsByBatch && sim.logisticsByBatch[batchId] ? sim.logisticsByBatch[batchId] : null;

    const badgeForOperational = (batch) => {
        const rec = recalledSetFromSim(sim);
        const recalled = rec.has(batch.batchId);
        const op = deriveOperationalStatus(batch.owner, recalled);
        let cls = 'op-badge ';
        if (op === OPERATIONAL.RECALL_PENDING) cls += 'op-badge--danger';
        else if (op === OPERATIONAL.IN_TRANSIT) cls += 'op-badge--transit';
        else cls += 'op-badge--held';
        return <span className={cls}>{op}</span>;
    };

    const titleBar = (
        <div className="section-header">
            <h2>{isLogistics ? 'In-transit shipments' : 'Medicine Inventory'}</h2>
            <button type="button" onClick={fetchBatches} className="refresh-btn" disabled={loading}>
                <RefreshCw
                    size={18}
                    strokeWidth={2}
                    className={loading ? 'refresh-btn__icon refresh-btn__icon--spin' : 'refresh-btn__icon'}
                />
                {loading ? 'Loading…' : 'Refresh'}
            </button>
        </div>
    );

    return (
        <div className="all-batches-container">
            {titleBar}

            {!isLogistics && (
                <p className="inventory-hint">
                    Refine batches using supplier filters above. Operational status overlays Fabric custodian +{' '}
                    <strong>regulatory compliance monitoring</strong> signals from the production logistics coordination
                    plane.
                </p>
            )}

            {isLogistics && (
                <p className="inventory-hint logistics-hint">
                    Showing custodian transitions through <strong>distributor</strong> and <strong>retailer</strong>{' '}
                    roles — corridor movement pending downstream delivery with live{' '}
                    <strong>stock-on-hand telemetry</strong> where recorded on-chain.
                </p>
            )}

            {!isLogistics && (
                <div className="filters-card">
                    <div className="filter-row">
                        <div className="date-filter-group">
                            <label>Manufacturing date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="date-input"
                            />
                            <span>to</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="date-input"
                            />
                            {(startDate || endDate) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStartDate('');
                                        setEndDate('');
                                    }}
                                    className="clear-btn"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {loading && <InventorySkeleton cards={variant === 'logistics' ? 3 : 6} />}

            {!loading && filteredBatches.length > 0 && (
                <>
                    <div className="batches-grid">
                        {filteredBatches.map((batch) => {
                            const logistic = logisticsLine(batch.batchId);
                            const stock = stockDisplay(batch);
                            return (
                                <div
                                    key={batch.batchId}
                                    className={`batch-card ${isExpiryAlert(batch.expDate) ? 'expiring-soon' : ''}`}
                                >
                                    {isExpiryAlert(batch.expDate) && (
                                        <div className="expiry-badge">
                                            {isExpired(batch.expDate) ? 'Expired' : 'Expires ≤ 90 days'}
                                        </div>
                                    )}

                                    <div className="batch-header">
                                        <h3 className="batch-id">{batch.batchId}</h3>
                                        <span
                                            className="status-badge"
                                            style={{ backgroundColor: getStatusColor(batch.owner) }}
                                        >
                                            {batch.owner?.split('_')[0] || 'Unknown'}
                                        </span>
                                    </div>

                                    <div className="batch-badges-row">{badgeForOperational(batch)}</div>

                                    <h4 className="batch-name">{batch.name}</h4>
                                    <p className="batch-manufacturer">by {batch.manufacturer}</p>

                                    {stock && (
                                        <div className="batch-stock-strip" role="status">
                                            <span className="batch-stock-strip__main">{stock.headline}</span>
                                            {stock.sub ? (
                                                <span className="batch-stock-strip__sub">{stock.sub}</span>
                                            ) : null}
                                        </div>
                                    )}

                                    {logistic?.trackingNumber && (
                                        <div className="logistics-chip">
                                            <Truck size={14} aria-hidden /> Tracking:{' '}
                                            <strong>{logistic.trackingNumber}</strong>
                                        </div>
                                    )}

                                    <div className="batch-stepper-wrap">
                                        <span className="stepper-caption">Custody timeline</span>
                                        <SupplyChainStepper owner={batch.owner} compact />
                                    </div>

                                    <div className="batch-details">
                                        <div className="detail-item">
                                            <span className="detail-label">Mfg date</span>
                                            <span className="detail-value">{formatDate(batch.mfgDate)}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Expiry</span>
                                            <span className="detail-value">{formatDate(batch.expDate)}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Custodian</span>
                                            <span className="detail-value">{batch.owner}</span>
                                        </div>
                                    </div>

                                    <div className="batch-actions">
                                        <button
                                            type="button"
                                            onClick={() => handleViewDetails(batch)}
                                            className="action-btn view-btn"
                                        >
                                            Audit trail
                                        </button>
                                        {showTransfers &&
                                            (!isLogistics ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleTransferClick(batch)}
                                                    className="action-btn transfer-btn"
                                                >
                                                    Transfer custodian
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => handleLogisticsClick(batch)}
                                                    className="action-btn logistics-btn"
                                                >
                                                    Initiate transfer
                                                </button>
                                            ))}
                                        {showDeletes && !isLogistics && (
                                            <button
                                                type="button"
                                                onClick={() => handleArchiveIntent(batch)}
                                                className="action-btn delete-btn delete-btn--icon"
                                            >
                                                <Archive size={14} strokeWidth={2} aria-hidden />
                                                Archive
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="results-summary">
                        Showing {filteredBatches.length} of {batches.length} batch records
                        {isLogistics && batches.length ? ' • filtered to corridor movement roles' : ''}
                    </div>
                </>
            )}

            {!loading && filteredBatches.length === 0 && batches.length > 0 && (
                <div className="empty-state">
                    <span className="empty-icon" aria-hidden>
                        <Search size={52} strokeWidth={1.5} />
                    </span>
                    <h3>No rows match filters</h3>
                    <p>Adjust filtering rules or broaden your search phrase.</p>
                </div>
            )}

            {!loading && batches.length === 0 && (
                <div className="empty-state">
                    <span className="empty-icon" aria-hidden>
                        <Package size={52} strokeWidth={1.5} />
                    </span>
                    <h3>Ledger inventory is empty</h3>
                    <p>Create your first validated batch via the Fabric gateway.</p>
                </div>
            )}

            {showTransferModal && selectedBatch && (
                <TransferOwnershipModal
                    batch={selectedBatch}
                    onClose={() => setShowTransferModal(false)}
                    onSuccess={handleTransferSuccess}
                />
            )}

            {showLogisticsModal && selectedBatch && (
                <LogisticsTransferModal
                    batch={selectedBatch}
                    onClose={() => setShowLogisticsModal(false)}
                    onSuccess={handleTransferSuccess}
                />
            )}

            {showDetailsModal && selectedBatch && (
                <BatchDetailsModal batch={selectedBatch} onClose={() => setShowDetailsModal(false)} />
            )}

            {showArchiveModal && selectedBatch && (
                <ArchiveBatchModal
                    batch={selectedBatch}
                    onClose={() => setShowArchiveModal(false)}
                    onSuccess={handleTransferSuccess}
                />
            )}
        </div>
    );
};

export default AllBatches;
