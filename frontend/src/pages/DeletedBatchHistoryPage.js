import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getArchivedBatches } from '../services/apiService';
import './PageShell.css';
import './DeletedBatchHistoryPage.css';

function DeletedBatchHistoryPage() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            try {
                const r = await getArchivedBatches();
                if (!cancelled) setRows(r.batches || []);
            } catch (e) {
                if (!cancelled) toast.error(e.message || 'Could not load archived batches');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const formatDate = (d) => (d ? new Date(d).toLocaleString() : '—');

    return (
        <div className="page-shell enterprise-page-shell deleted-history-page">
            <header className="page-hero">
                <h1>Deleted batch history</h1>
                <p className="page-hero-sub">
                    Governance dossier for batches withdrawn from production circulation via soft-delete ledger updates.
                    Product composition, dosage form metadata, manufacturer filing, and the regulated removal rationale
                    stay queryable alongside archival timestamps for inspection readiness.
                </p>
            </header>

            {loading ? (
                <div className="enterprise-card archived-loading">Synchronizing archival index from Fabric…</div>
            ) : rows.length === 0 ? (
                <div className="enterprise-card archived-empty">
                    <p>No archived batches on this endorsing peer view.</p>
                </div>
            ) : (
                <div className="archived-grid">
                    {rows.map((b) => (
                        <article key={b.batchId} className="archived-card enterprise-card">
                            <header className="archived-card__head">
                                <h2>{b.batchId}</h2>
                                <span className="archived-pill">Archived</span>
                            </header>
                            <h3 className="archived-med">{b.name}</h3>
                            <p className="archived-mfr">
                                <strong>Manufacturer</strong> — {b.manufacturer}
                            </p>
                            {b.composition ? (
                                <div className="archived-block">
                                    <span className="archived-label">Composition / assay</span>
                                    <p className="archived-composition">{b.composition}</p>
                                </div>
                            ) : null}
                            <div className="archived-grid-mini">
                                <div>
                                    <span className="archived-label">Mfg date</span>
                                    <p>{b.mfgDate}</p>
                                </div>
                                <div>
                                    <span className="archived-label">Expiry</span>
                                    <p>{b.expDate}</p>
                                </div>
                                <div>
                                    <span className="archived-label">Last custodian</span>
                                    <p>{b.owner}</p>
                                </div>
                                <div>
                                    <span className="archived-label">Stock at withdrawal</span>
                                    <p>
                                        {b.remainingStock != null
                                            ? `${Number(b.remainingStock).toLocaleString()} remaining`
                                            : '—'}{' '}
                                        {b.totalStock != null ? `· ${Number(b.totalStock).toLocaleString()} total` : ''}
                                    </p>
                                </div>
                            </div>
                            <div className="archived-block archived-block--reason">
                                <span className="archived-label">Why removed from active circulation</span>
                                <p className="archived-reason">{b.archiveReason || '—'}</p>
                            </div>
                            <p className="archived-foot">
                                <strong>Archived at</strong> {formatDate(b.archivedAt)}
                            </p>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default DeletedBatchHistoryPage;
