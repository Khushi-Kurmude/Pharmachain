import React from 'react';
import { useNavigate } from 'react-router-dom';
import AddMedicine from '../components/AddMedicine';
import './PageShell.css';

function CreateBatchPage() {
    const navigate = useNavigate();

    return (
        <div className="page-shell enterprise-page-shell">
            <header className="page-hero">
                <h1>Create new batch</h1>
                <p className="page-hero-sub">
                    Enterprise intake form with schema validation before the Fabric <code>CreateBatch</code> endorsement
                    flow runs.
                </p>
            </header>
            <div className="page-narrow">
                <AddMedicine onSuccessNavigate={() => navigate('/inventory')} />
            </div>
        </div>
    );
}

export default CreateBatchPage;
