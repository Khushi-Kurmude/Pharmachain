import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import './GlobalSearch.css';

const MAX_RESULTS = 80;

/**
 * Prefer manufacturer-name matches first, then other fields; return capped list with metadata.
 */
function filterBatchesManufacturerAware(batches, rawQuery) {
    const q = (rawQuery || '').trim().toLowerCase();
    if (!q) return { rows: [], manufacturerMatches: 0 };

    const byField = batches.filter(
        (batch) =>
            batch.batchId?.toLowerCase().includes(q) ||
            batch.name?.toLowerCase().includes(q) ||
            batch.manufacturer?.toLowerCase().includes(q)
    );

    const manufacturerMatches = byField.filter((b) =>
        (b.manufacturer || '').toLowerCase().includes(q)
    ).length;

    const sorted = [...byField].sort((a, b) => {
        const am =
            Number((a.manufacturer || '').toLowerCase().includes(q)) * 3 +
            Number(String(a.manufacturer || '').toLowerCase() === q) * 2;
        const bm =
            Number((b.manufacturer || '').toLowerCase().includes(q)) * 3 +
            Number(String(b.manufacturer || '').toLowerCase() === q) * 2;
        if (bm !== am) return bm - am;
        return (a.batchId || '').localeCompare(b.batchId || '');
    });

    return {
        rows: sorted.slice(0, MAX_RESULTS),
        manufacturerMatches
    };
}

const GlobalSearch = ({ batches, onSelectBatch, onQueryChange }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const searchRef = useRef(null);

    const meta = useMemo(() => filterBatchesManufacturerAware(batches || [], searchTerm), [batches, searchTerm]);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setSuggestions([]);
            return;
        }
        setSuggestions(meta.rows);
    }, [searchTerm, meta.rows]);

    useEffect(() => {
        onQueryChange?.(searchTerm);
    }, [searchTerm, onQueryChange]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectSuggestion = (batch) => {
        setSearchTerm('');
        setShowSuggestions(false);
        onSelectBatch(batch);
    };

    const q = searchTerm.trim();

    return (
        <div className="global-search" ref={searchRef}>
            <div className="global-search-heading">
                <h2>Manufacturer catalogue lookup</h2>
                <span className="global-search-sub">
                    Type a registrant legal name — every tied batch renders here (manufacturer-aligned rows surface
                    first).
                </span>
            </div>
            <div className="search-container">
                <Search className="search-icon" size={22} strokeWidth={2} aria-hidden />
                <input
                    type="search"
                    className="search-input"
                    placeholder="Manufacturer, batch ID, or product denomination…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => setShowSuggestions(true)}
                    autoComplete="off"
                    aria-label="Manufacturing partner and batch catalogue search"
                />
                {searchTerm && (
                    <button
                        type="button"
                        className="clear-search"
                        onClick={() => setSearchTerm('')}
                        aria-label="Clear search"
                    >
                        <X size={20} strokeWidth={2} />
                    </button>
                )}
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <div className="suggestions-dropdown suggestions-dropdown--scroll">
                    <div className="suggestions-toolbar">
                        <span>
                            {suggestions.length} batch{suggestions.length === 1 ? '' : 'es'} linked to this query
                        </span>
                        {q && meta.manufacturerMatches > 0 ? (
                            <span className="suggestions-toolbar__accent">
                                {meta.manufacturerMatches} manufacturer field match
                                {meta.manufacturerMatches === 1 ? '' : 'es'}
                            </span>
                        ) : null}
                    </div>
                    {suggestions.map((batch) => (
                        <div
                            key={batch.batchId}
                            className="suggestion-item"
                            onClick={() => handleSelectSuggestion(batch)}
                        >
                            <div className="suggestion-main">
                                <span className="suggestion-id">{batch.batchId}</span>
                                <span className="suggestion-name">{batch.name}</span>
                            </div>
                            <div className="suggestion-meta">{batch.manufacturer}</div>
                        </div>
                    ))}
                </div>
            )}

            {showSuggestions && q && suggestions.length === 0 && (
                <div className="suggestions-dropdown">
                    <div className="no-suggestions">No catalogue rows match &quot;{q}&quot;</div>
                </div>
            )}
        </div>
    );
};

export default GlobalSearch;
