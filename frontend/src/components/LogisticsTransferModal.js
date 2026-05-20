import React, { useEffect, useMemo, useState } from 'react';
import { getSimContext, transferOwnership } from '../services/apiService';
import { getNextRole } from '../utils/supplyChain';
import { toast } from 'react-toastify';
import './TransferOwnershipModal.css';

/**
 * Logistics transfer: full recipient ledger ID + mandatory tracking reference.
 */
const LogisticsTransferModal = ({ batch, onClose, onSuccess }) => {
    const [orgs, setOrgs] = useState([]);
    const [recipient, setRecipient] = useState('');
    const [trackingNumber, setTrackingNumber] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let cancel = false;
        getSimContext()
            .then((ctx) => {
                if (!cancel) setOrgs(ctx.organizations || []);
            })
            .catch(() => {
                if (!cancel) setOrgs([]);
            });
        return () => {
            cancel = true;
        };
    }, []);

    const suggestion = useMemo(() => getNextRole(batch?.owner), [batch]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newOwner = recipient.trim();
        const track = trackingNumber.trim();

        if (!newOwner) {
            toast.error('Recipient ledger identity is required (e.g. Distributor_Central).');
            return;
        }
        if (!track) {
            toast.error('Logistics tracking number is required.');
            return;
        }

        setSubmitting(true);
        try {
            await transferOwnership(batch.batchId, newOwner, { trackingNumber: track });
            toast.success(`Transferred to ${newOwner} — tracking ${track} recorded`);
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
                aria-labelledby="ltm-title"
                onClick={(ev) => ev.stopPropagation()}
            >
                <header className="tom-header">
                    <h2 id="ltm-title">Initiate transfer &amp; logistics</h2>
                    <button type="button" className="tom-close" onClick={onClose} aria-label="Close">
                        ×
                    </button>
                </header>

                <p className="tom-batch">{batch.batchId} — {batch.name}</p>
                <p className="tom-current">
                    Current custodian: <strong>{batch.owner}</strong>
                </p>

                <form className="tom-form" onSubmit={handleSubmit}>
                    {suggestion && (
                        <p className="tom-hint">
                            Expected next Fabric role hint: <strong>{suggestion}</strong>_(organization). Ledger must
                            match your endorsement policy configuration.
                        </p>
                    )}

                    <label className="tom-label" htmlFor="ltm-recipient">
                        Next recipient organization (ledger owner string)
                    </label>
                    <input
                        id="ltm-recipient"
                        className="tom-input"
                        placeholder="e.g. Distributor_CentralWarehousing"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        disabled={submitting}
                        list="registered-recipients"
                    />
                    <datalist id="registered-recipients">
                        {orgs.map((o) => (
                            <option key={o.id} value={o.ownerLedgerId}>
                                {o.name}
                            </option>
                        ))}
                    </datalist>

                    <label className="tom-label" htmlFor="ltm-track">
                        Logistics tracking number *
                    </label>
                    <input
                        id="ltm-track"
                        className="tom-input"
                        placeholder="Shipment / airway bill reference"
                        value={trackingNumber}
                        onChange={(e) => setTrackingNumber(e.target.value)}
                        disabled={submitting}
                        autoComplete="off"
                    />

                    <div className="tom-actions">
                        <button type="button" className="tom-btn tom-btn--ghost" onClick={onClose} disabled={submitting}>
                            Cancel
                        </button>
                        <button type="submit" className="tom-btn tom-btn--primary" disabled={submitting}>
                            {submitting ? 'Committing ledger…' : 'Submit logistics transfer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LogisticsTransferModal;
