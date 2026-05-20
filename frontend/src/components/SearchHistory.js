import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';
import { getHistory } from '../services/apiService';
import HistoryTimeline from './HistoryTimeline';
import './SearchHistory.css';

const SearchHistory = ({ layout = 'default' }) => {
    const [batchId, setBatchId] = useState('');
    const [history, setHistory] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchedNorm, setSearchedNorm] = useState('');

    const handleSearch = async (e) => {
        e.preventDefault();

        setHistory(null);
        setError(null);
        setSearchedNorm('');

        const trimmed = batchId.trim();
        if (!trimmed) {
            setError('Please enter a batch ID');
            return;
        }

        setLoading(true);
        setSearchedNorm(trimmed);
        try {
            const result = await getHistory(trimmed);
            const rows = result.history || [];
            setHistory(rows);
            if (rows.length > 0) {
                toast.success(`Loaded ${rows.length} immutable ledger snapshot(s)`);
            }
        } catch (err) {
            toast.error(err.message || 'Failed to retrieve batch history');
            setError(err.message || 'Failed to retrieve batch history');
        } finally {
            setLoading(false);
        }
    };

    const noMatch = searchedNorm && !loading && !error && history && history.length === 0;

    return (
        <div
            className={`search-history-container enterprise-card ${
                layout === 'dashboard' ? 'search-history--dashboard' : ''
            }`}
        >
            <h2>{layout === 'dashboard' ? 'Search history lookup' : 'Standalone history lookup'}</h2>
            <p className="search-history-lead">
                Encrypted ledger access — query Hyperledger key-level history by batch identifier. Entries below reconcile
                to Fabric explorer transaction anchors.
            </p>

            <form onSubmit={handleSearch} className="search-form">
                <div className="search-input-group">
                    <input
                        type="text"
                        value={batchId}
                        onChange={(e) => setBatchId(e.target.value)}
                        placeholder="Batch ID (e.g. PH-BATCH-202B, BATCH001)"
                        className="search-input"
                        aria-label="Batch ID"
                    />
                    <button type="submit" className="search-button" disabled={loading}>
                        {loading ? (
                            <>
                                <span className="sh-btn-spinner" aria-hidden />
                                Loading…
                            </>
                        ) : (
                            'Load history'
                        )}
                    </button>
                </div>
            </form>

            {error && !noMatch && <div className="alert alert-error">{error}</div>}

            {noMatch && (
                <div className="no-match-banner" role="status">
                    <span className="no-match-banner__icon" aria-hidden>
                        <AlertTriangle size={28} strokeWidth={2} />
                    </span>
                    <div className="no-match-banner__text">
                        <strong>No match found</strong>
                        <p>
                            Batch ID <code className="no-match-banner__code">{searchedNorm}</code> returned no immutable
                            key history — it may never have been endorsed onto this channel state store.
                        </p>
                    </div>
                </div>
            )}

            {loading && (
                <div className="sh-loading-banner" role="status">
                    <div className="sh-spinner" />
                    Fetching history from the API…
                </div>
            )}

            {history && history.length > 0 && (
                <div className="history-results">
                    <h3>Audit trail — {searchedNorm || batchId}</h3>
                    <HistoryTimeline history={history} />
                </div>
            )}
        </div>
    );
};

export default SearchHistory;
