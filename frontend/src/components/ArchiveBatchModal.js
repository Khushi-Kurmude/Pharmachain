import React, { useState } from 'react';
import { archiveBatch } from '../services/apiService';
import { toast } from 'react-toastify';
import './ArchiveBatchModal.css';

export default function ArchiveBatchModal({ batch, onClose, onSuccess }) {
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        const r = reason.trim();
        if (!r) {
            toast.error('Document why this batch is leaving active circulation.');
            return;
        }
        setLoading(true);
        try {
            await archiveBatch(batch.batchId, r);
            toast.success('Batch archived and removed from active inventory');
            onSuccess?.();
            onClose?.();
        } catch (err) {
            toast.error(err.message || 'Archive failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="abm-overlay" role="presentation" onClick={onClose}>
            <div className="abm-modal enterprise-card" role="dialog" onClick={(e) => e.stopPropagation()}>
                <header className="abm-header">
                    <h2 id="abm-title">Remove from circulation</h2>
                    <button type="button" className="abm-close" onClick={onClose} aria-label="Close">
                        ×
                    </button>
                </header>
                <p className="abm-lead">
                    <strong>{batch.batchId}</strong> — {batch.name}
                </p>
                <p className="abm-note">
                    This issues a ledger update that preserves the immutable history while marking the batch as archived.
                    A regulated removal rationale is required for audit completeness.
                </p>
                <form onSubmit={submit}>
                    <label className="abm-label" htmlFor="archive-reason">
                        Removal rationale (required)
                    </label>
                    <textarea
                        id="archive-reason"
                        className="abm-textarea"
                        rows={4}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g., Voluntary withdrawal per FDA bulletin 202X-042; QA hold on secondary packaging."
                        required
                    />
                    <div className="abm-actions">
                        <button type="button" className="abm-cancel" onClick={onClose} disabled={loading}>
                            Cancel
                        </button>
                        <button type="submit" className="abm-submit" disabled={loading}>
                            {loading ? 'Archiving…' : 'Confirm archive'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
