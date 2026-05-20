import React, { useState } from 'react';
import AllBatches from '../components/AllBatches';
import { OPERATIONAL } from '../utils/batchDerived';
import './PageShell.css';

function InventoryPage() {
    const [q, setQ] = useState('');
    const [mf, setMf] = useState('');
    const [med, setMed] = useState('');
    const [status, setStatus] = useState('');

    return (
        <div className="page-shell enterprise-page-shell">
            <header className="page-hero">
                <h1>Inventory management</h1>
                <p className="page-hero-sub">
                    Card-based custody registry with multi-axis filters, expiry intelligence, and one-click audit export.
                </p>
            </header>

            <div className="inventory-toolbar enterprise-card">
                <div className="toolbar-grid">
                    <label className="toolbar-field">
                        <span>Global search</span>
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Batch ID, product, owner, or manufacturer legal name"
                        />
                    </label>
                    <label className="toolbar-field">
                        <span>Manufacturer</span>
                        <input
                            type="text"
                            value={mf}
                            onChange={(e) => setMf(e.target.value)}
                            placeholder="Manufacturer registered name — lists every linked batch"
                        />
                    </label>
                    <label className="toolbar-field">
                        <span>Medicine name</span>
                        <input type="text" value={med} onChange={(e) => setMed(e.target.value)} placeholder="Contains…" />
                    </label>
                    <label className="toolbar-field">
                        <span>Operational status</span>
                        <select value={status} onChange={(e) => setStatus(e.target.value)}>
                            <option value="">All statuses</option>
                            <option value={OPERATIONAL.IN_TRANSIT}>{OPERATIONAL.IN_TRANSIT}</option>
                            <option value={OPERATIONAL.HELD}>{OPERATIONAL.HELD}</option>
                            <option value={OPERATIONAL.RECALL_PENDING}>{OPERATIONAL.RECALL_PENDING}</option>
                        </select>
                    </label>
                </div>
            </div>

            <AllBatches
                globalSearchTerm={q}
                manufacturerFilter={mf}
                medicineNameFilter={med}
                operationalStatusFilter={status}
                variant="inventory"
            />
        </div>
    );
}

export default InventoryPage;
