import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { usePrivileges } from '../context/PrivilegesContext';
import {
    getAllBatches,
    getSimContext,
    registerSimOrganization,
    flagRecall,
    clearRecall
} from '../services/apiService';
import './PageShell.css';

function AdminPage() {
    const { privileged, setPrivileged } = usePrivileges();
    const [orgs, setOrgs] = useState([]);
    const [recalls, setRecalls] = useState([]);
    const [batches, setBatches] = useState([]);
    const [form, setForm] = useState({ name: '', ownerLedgerId: '', role: 'Manufacturer' });
    const [recallForm, setRecallForm] = useState({ batchId: '', reason: '' });

    const load = useCallback(async () => {
        try {
            const [ctx, b] = await Promise.all([getSimContext(), getAllBatches()]);
            setOrgs(ctx.organizations || []);
            setRecalls(ctx.recalls || []);
            setBatches(b.batches || []);
        } catch (e) {
            toast.error(e.message || 'Admin console data failed to load');
        }
    }, []);

    useEffect(() => {
        if (privileged) {
            load();
        }
    }, [privileged, load]);

    const recalledRows = useMemo(() => {
        return recalls.map((r) => {
            const batch = batches.find((x) => x.batchId === r.batchId);
            return { ...r, name: batch?.name, manufacturer: batch?.manufacturer };
        });
    }, [recalls, batches]);

    if (!privileged) {
        return (
            <div className="page-shell enterprise-page-shell">
                <div className="admin-gate enterprise-card">
                    <h1>Security &amp; administration</h1>
                    <p>
                        Manufacturer and network administrators use this space to register downstream organizations and
                        orchestrate recall posture. Enable the elevated session from the top bar to continue under
                        production governance controls.
                    </p>
                    <button type="button" className="admin-gate-btn" onClick={() => setPrivileged(true)}>
                        Enable elevated session
                    </button>
                </div>
            </div>
        );
    }

    const submitOrg = async (e) => {
        e.preventDefault();
        try {
            await registerSimOrganization(form);
            toast.success('Organization registered in production compliance directory');
            setForm({ name: '', ownerLedgerId: '', role: 'Manufacturer' });
            load();
        } catch (err) {
            toast.error(err.message || 'Registration failed');
        }
    };

    const submitRecall = async (e) => {
        e.preventDefault();
        if (!recallForm.batchId.trim()) {
            toast.error('Batch ID is required');
            return;
        }
        try {
            await flagRecall(recallForm.batchId.trim(), recallForm.reason);
            toast.success('Recall posture recorded — regulatory compliance monitor updated');
            setRecallForm({ batchId: '', reason: '' });
            load();
        } catch (err) {
            toast.error(err.message || 'Recall failed');
        }
    };

    return (
        <div className="page-shell enterprise-page-shell">
            <header className="page-hero">
                <h1>Security &amp; administration</h1>
                <p className="page-hero-sub">
                    Production environment controls aligned to manufacturer governance: organization onboarding and
                    lifecycle recall coordination with encrypted ledger access policies.
                </p>
            </header>

            <section className="page-section enterprise-card admin-section">
                <h2>Register organization</h2>
                <p className="page-muted">
                    Persists to the API&apos;s compliance directory for logistics recipient pick-lists—mirrors Fabric MSP
                    enrollment workflows.
                </p>
                <form className="admin-form" onSubmit={submitOrg}>
                    <input
                        placeholder="Display name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                    />
                    <input
                        placeholder="Ledger owner string (e.g. Distributor_Central)"
                        value={form.ownerLedgerId}
                        onChange={(e) => setForm({ ...form, ownerLedgerId: e.target.value })}
                        required
                    />
                    <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                        <option>Manufacturer</option>
                        <option>Distributor</option>
                        <option>Retailer</option>
                    </select>
                    <button type="submit" className="admin-primary">
                        Register
                    </button>
                </form>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Ledger ID</th>
                            <th>Role</th>
                            <th>Registered</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orgs.length === 0 && (
                            <tr>
                                <td colSpan={4} style={{ color: '#9e9e9e' }}>
                                    No organizations yet — register a trading partner to seed logistics lists.
                                </td>
                            </tr>
                        )}
                        {orgs.map((o) => (
                            <tr key={o.id}>
                                <td>{o.name}</td>
                                <td>
                                    <code>{o.ownerLedgerId}</code>
                                </td>
                                <td>{o.role}</td>
                                <td>{new Date(o.registeredAt).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <section className="page-section enterprise-card admin-section">
                <h2>Flagged / recalled posture</h2>
                <p className="page-muted">
                    Regulatory compliance bulletin equivalent. Clearing a flag restores standard inventory signalling
                    downstream across operational dashboards.
                </p>
                <form className="admin-form" onSubmit={submitRecall}>
                    <input
                        placeholder="Batch ID"
                        value={recallForm.batchId}
                        onChange={(e) => setRecallForm({ ...recallForm, batchId: e.target.value })}
                        required
                    />
                    <input
                        placeholder="Regulatory justification / bulletin ID"
                        value={recallForm.reason}
                        onChange={(e) => setRecallForm({ ...recallForm, reason: e.target.value })}
                        required
                    />
                    <button type="submit" className="admin-danger">
                        Initiate recall
                    </button>
                </form>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Batch</th>
                            <th>Product</th>
                            <th>Manufacturer</th>
                            <th>Reason</th>
                            <th>Flagged</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {recalledRows.length === 0 && (
                            <tr>
                                <td colSpan={6} style={{ color: '#9e9e9e' }}>
                                    No active recall flags — inventory filters will not show Recall Pending badges.
                                </td>
                            </tr>
                        )}
                        {recalledRows.map((r) => (
                            <tr key={`${r.batchId}-${r.flaggedAt}`}>
                                <td>
                                    <code>{r.batchId}</code>
                                </td>
                                <td>{r.name || '—'}</td>
                                <td>{r.manufacturer || '—'}</td>
                                <td>{r.reason}</td>
                                <td>{new Date(r.flaggedAt).toLocaleString()}</td>
                                <td>
                                    <button
                                        type="button"
                                        className="admin-linkish"
                                        onClick={async () => {
                                            try {
                                                await clearRecall(r.batchId);
                                                toast.success('Recall flag lifted');
                                                load();
                                            } catch (err2) {
                                                toast.error(err2.message || 'Could not clear');
                                            }
                                        }}
                                    >
                                        Clear flag
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
}

export default AdminPage;
