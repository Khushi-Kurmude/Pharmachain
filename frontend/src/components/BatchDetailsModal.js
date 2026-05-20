import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getHistory } from '../services/apiService';
import HistoryTimeline from './HistoryTimeline';
import SupplyChainStepper from './SupplyChainStepper';
import { stockDisplay } from '../utils/batchPresentation';
import './BatchDetailsModal.css';

const BatchDetailsModal = ({ batch, onClose }) => {
    const [history, setHistory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;
        async function load() {
            setLoading(true);
            setError(null);
            try {
                const result = await getHistory(batch.batchId);
                if (!cancelled) {
                    const rows = result.history || [];
                    setHistory(rows);
                    if (rows.length > 0) {
                        toast.success(`Loaded ${rows.length} ledger change(s) for audit trail`);
                    }
                }
            } catch (e) {
                if (!cancelled) {
                    setError(e.message || 'Could not load history');
                    toast.error(e.message || 'Could not load audit trail');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load();
        return () => {
            cancelled = true;
        };
    }, [batch.batchId]);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const stock = stockDisplay(batch);

    return (
        <div className="bdm-overlay" role="presentation" onClick={onClose}>
            <div
                className="bdm-modal dashboard-card-shadow"
                role="dialog"
                aria-labelledby="bdm-title"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="bdm-header">
                    <div>
                        <h2 id="bdm-title">{batch.batchId}</h2>
                        <p className="bdm-sub">{batch.name}</p>
                    </div>
                    <button type="button" className="bdm-close" onClick={onClose} aria-label="Close">
                        ×
                    </button>
                </header>

                <div className="bdm-meta">
                    <div>
                        <span className="bdm-meta-label">Manufacturer</span>
                        <span>{batch.manufacturer}</span>
                    </div>
                    <div>
                        <span className="bdm-meta-label">Mfg date</span>
                        <span>{formatDate(batch.mfgDate)}</span>
                    </div>
                    <div>
                        <span className="bdm-meta-label">Expiry</span>
                        <span>{formatDate(batch.expDate)}</span>
                    </div>
                    <div>
                        <span className="bdm-meta-label">Current owner</span>
                        <span>{batch.owner}</span>
                    </div>
                </div>

                {batch.composition ? (
                    <section className="bdm-section">
                        <h3 className="bdm-section-title">Composition</h3>
                        <p className="bdm-composition">{batch.composition}</p>
                    </section>
                ) : null}

                {stock ? (
                    <section className="bdm-section">
                        <h3 className="bdm-section-title">Inventory position</h3>
                        <p className="bdm-stockline">{stock.headline}</p>
                        {stock.sub ? <p className="bdm-stocksubl">{stock.sub}</p> : null}
                    </section>
                ) : null}

                <section className="bdm-section">
                    <h3 className="bdm-section-title">Chain status</h3>
                    <SupplyChainStepper owner={batch.owner} />
                </section>

                <section className="bdm-section">
                    <h3 className="bdm-section-title">Blockchain audit trail</h3>
                    <p className="bdm-note">
                        Ledger revisions below include formulary lineage, dosage intelligence, custody, and archival
                        markers — anchored by immutable Fabric transaction seals.
                    </p>
                    {loading && (
                        <div className="bdm-loading">
                            <div className="bdm-spinner" />
                            <span>Loading ledger history…</span>
                        </div>
                    )}
                    {!loading && error && <div className="bdm-error">{error}</div>}
                    {!loading && !error && <HistoryTimeline history={history} />}
                </section>
            </div>
        </div>
    );
};

export default BatchDetailsModal;
