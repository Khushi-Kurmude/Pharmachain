import React from 'react';
import './HistoryTimeline.css';

const HistoryTimeline = ({ history }) => {
    if (!history || history.length === 0) {
        return <div className="no-history">No transaction history available</div>;
    }

    const formatTimestamp = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <div className="history-timeline">
            {history.map((record, index) => (
                <div key={`${record.txId || 'tx'}-${index}`} className="timeline-item">
                    <div className="timeline-marker">
                        <div className="timeline-dot"></div>
                        {index < history.length - 1 && <div className="timeline-line"></div>}
                    </div>

                    <div className="timeline-content">
                        <div className="timeline-header">
                            <span className="timeline-index">Ledger change {index + 1}</span>
                            <time className="timeline-timestamp" dateTime={record.timestamp}>
                                {formatTimestamp(record.timestamp)}
                            </time>
                        </div>

                        <div className="timeline-body">
                            <div className="transaction-id">
                                <span className="tx-label">Blockchain transaction ID</span>
                                <code className="tx-id" title={record.txId}>
                                    {record.txId}
                                </code>
                            </div>

                            {record.value && (
                                <div className="batch-details">
                                    <div className="detail-row">
                                        <span className="detail-label">Batch ID</span>
                                        <span className="detail-value">{record.value.batchId}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Medicine</span>
                                        <span className="detail-value">{record.value.name}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Manufacturer</span>
                                        <span className="detail-value">{record.value.manufacturer}</span>
                                    </div>
                                    {record.value.composition ? (
                                        <div className="detail-row composition-row">
                                            <span className="detail-label">Composition</span>
                                            <span className="detail-value">{record.value.composition}</span>
                                        </div>
                                    ) : null}
                                    {(record.value.totalStock != null || record.value.remainingStock != null) && (
                                        <div className="detail-row">
                                            <span className="detail-label">Inventory snapshot</span>
                                            <span className="detail-value">
                                                {record.value.remainingStock != null
                                                    ? `${Number(record.value.remainingStock).toLocaleString()} remaining`
                                                    : '—'}
                                                {record.value.totalStock != null
                                                    ? ` · ${Number(record.value.totalStock).toLocaleString()} total`
                                                    : ''}
                                            </span>
                                        </div>
                                    )}
                                    {record.value.lifecycleStatus === 'archived' && (
                                        <div className="archive-indicator">
                                            <strong>Archived / withdrawn from circulation</strong>
                                            {record.value.archiveReason ? (
                                                <p className="archive-reason">Rationale: {record.value.archiveReason}</p>
                                            ) : null}
                                            {record.value.archivedAt ? (
                                                <p className="archive-time">
                                                    Archived at:{' '}
                                                    {new Date(record.value.archivedAt).toLocaleString()}
                                                </p>
                                            ) : null}
                                        </div>
                                    )}
                                    <div className="detail-row">
                                        <span className="detail-label">Manufacturing date</span>
                                        <span className="detail-value">{record.value.mfgDate}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Expiry date</span>
                                        <span className="detail-value">{record.value.expDate}</span>
                                    </div>
                                    <div className="detail-row owner-row">
                                        <span className="detail-label">Custodian</span>
                                        <span className="detail-value owner-value">{record.value.owner}</span>
                                    </div>
                                </div>
                            )}

                            {record.isDelete && (
                                <div className="delete-indicator">This revision represents a tombstone delete event</div>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default HistoryTimeline;
