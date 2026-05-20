import React from 'react';
import './InventorySkeleton.css';

const InventorySkeleton = ({ cards = 6 }) => (
    <div className="inv-skel-grid">
        {Array.from({ length: cards }).map((_, i) => (
            <div key={i} className="inv-skel-card">
                <div className="inv-skel-line inv-skel-line--lg" />
                <div className="inv-skel-line inv-skel-line--sm" />
                <div className="inv-skel-line inv-skel-line--mid" />
                <div className="inv-skel-block" />
            </div>
        ))}
    </div>
);

export default InventorySkeleton;
