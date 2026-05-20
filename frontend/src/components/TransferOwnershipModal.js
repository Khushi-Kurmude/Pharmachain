import React, { useMemo, useState } from 'react';
import { transferOwnership } from '../services/apiService';
import { toast } from 'react-toastify';
import { getNextRole, formatOwner } from '../utils/supplyChain';
import './TransferOwnershipModal.css';

const TransferOwnershipModal = ({ batch, onClose, onSuccess }) => {
    const [partyId, setPartyId] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const nextRole = useMemo(() => getNextRole(batch?.owner), [batch]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const id = partyId.trim();
        if (!nextRole) {
            toast.error('This batch is already at the end of the supply chain.');
            return;
        }
        if (!id) {
            toast.error('Enter a party or location identifier.');
            return;
        }

        const newOwner = formatOwner(nextRole, id);
        setSubmitting(true);
        try {
            await transferOwnership(batch.batchId, newOwner);
            toast.success(`Ownership transferred to ${newOwner}`);
            onSuccess?.();
            onClose();
        } catch (err) {
            toast.error(err.message || 'Transfer failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="tom-overlay" role="presentation" onClick={onClose}>
            <div
                className="tom-modal dashboard-card-shadow"
                role="dialog"
                aria-labelledby="tom-title"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="tom-header">
                    <h2 id="tom-title">Transfer ownership</h2>
                    <button type="button" className="tom-close" onClick={onClose} aria-label="Close">
                        ×
                    </button>
                </header>

                <p className="tom-batch">{batch.batchId} — {batch.name}</p>
                <p className="tom-current">
                    Current owner: <strong>{batch.owner}</strong>
                </p>

                {!nextRole ? (
                    <p className="tom-hint tom-hint--warn">
                        Cannot transfer: batch is already with the Customer (last step).
                    </p>
                ) : (
                    <form onSubmit={handleSubmit} className="tom-form">
                        <p className="tom-hint">
                            Next step in chain: <strong>{nextRole}</strong>. Enter who receives the batch — the ledger
                            owner will be <code>{nextRole}_&lt;your id&gt;</code>.
                        </p>
                        <label className="tom-label" htmlFor="tom-party">
                            Party / location ID
                        </label>
                        <input
                            id="tom-party"
                            className="tom-input"
                            placeholder={nextRole === 'Distributor' ? 'e.g. Central' : nextRole === 'Retailer' ? 'e.g. PharmaPlus' : 'e.g. JohnDoe'}
                            value={partyId}
                            onChange={(e) => setPartyId(e.target.value)}
                            disabled={submitting}
                            autoComplete="off"
                        />
                        {partyId.trim() && (
                            <p className="tom-preview">
                                New owner preview:{' '}
                                <strong>{formatOwner(nextRole, partyId)}</strong>
                            </p>
                        )}
                        <div className="tom-actions">
                            <button type="button" className="tom-btn tom-btn--ghost" onClick={onClose} disabled={submitting}>
                                Cancel
                            </button>
                            <button type="submit" className="tom-btn tom-btn--primary" disabled={submitting}>
                                {submitting ? 'Submitting…' : 'Confirm transfer'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default TransferOwnershipModal;
