import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getAllBatches } from '../services/apiService';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import InventoryByOwnerChart from '../components/charts/InventoryByOwnerChart';
import SearchHistory from '../components/SearchHistory';
import GlobalSearch from '../components/GlobalSearch';
import BatchDetailsModal from '../components/BatchDetailsModal';
import './PageShell.css';

function DashboardPage() {
    const [batches, setBatches] = useState([]);
    const [lookupBatch, setLookupBatch] = useState(null);

    useEffect(() => {
        getAllBatches()
            .then((r) => setBatches(r.batches || []))
            .catch((e) => toast.error(e.message || 'Could not load dashboard metrics'));
    }, []);

    return (
        <div className="page-shell enterprise-page-shell">
            <header className="page-hero">
                <h1>Overview dashboard</h1>
                <p className="page-hero-sub">
                    Executive metrics for registered stock, corridor movement, regulatory alerts, and provenance lookup.
                </p>
                <ul className="env-trust-strip" aria-label="Environment posture">
                    <li>Production environment</li>
                    <li>Encrypted ledger access</li>
                    <li>Regulatory compliance monitor</li>
                </ul>
            </header>
            <AnalyticsDashboard batches={batches} />
            <div className="page-section">
                <GlobalSearch batches={batches} onSelectBatch={(b) => setLookupBatch(b)} />
            </div>
            <div className="page-section">
                <InventoryByOwnerChart batches={batches} />
            </div>
            <div className="page-section">
                <SearchHistory layout="dashboard" />
            </div>
            {lookupBatch && (
                <BatchDetailsModal batch={lookupBatch} onClose={() => setLookupBatch(null)} />
            )}
        </div>
    );
}

export default DashboardPage;
