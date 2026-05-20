import React from 'react';
import AllBatches from '../components/AllBatches';
import './PageShell.css';

function LogisticsPage() {
    return (
        <div className="page-shell enterprise-page-shell">
            <header className="page-hero">
                <h1>Transfer &amp; logistics</h1>
                <p className="page-hero-sub">
                    Focus on mid-chain movement. Initiate custody transfers with mandatory carrier references and review
                    corridor timelines for every in-flight batch.
                </p>
            </header>
            <AllBatches variant="logistics" showDeletes={false} globalSearchTerm="" />
        </div>
    );
}

export default LogisticsPage;
