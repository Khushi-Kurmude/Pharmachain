import { ownerToStepIndex } from './supplyChain';

/**
 * Operational status labels for filtering and badges.
 */
export const OPERATIONAL = {
    IN_TRANSIT: 'In Transit',
    HELD: 'Held',
    RECALL_PENDING: 'Recall Pending'
};

/**
 * @param {string} owner
 * @param {boolean} recalled
 */
export function deriveOperationalStatus(owner, recalled) {
    if (recalled) return OPERATIONAL.RECALL_PENDING;

    const idx = ownerToStepIndex(owner || '');
    if (idx === 1 || idx === 2) {
        return OPERATIONAL.IN_TRANSIT;
    }

    return OPERATIONAL.HELD;
}

/**
 * Aggregate batch counts per supply-chain owner category for analytics chart.
 */
export function inventoryCountsByOwnerCategory(batches) {
    const map = {
        Manufacturer: 0,
        Distributor: 0,
        Retailer: 0,
        Customer: 0,
        Other: 0
    };

    (batches || []).forEach((b) => {
        const idx = ownerToStepIndex(b.owner || '');
        if (idx === 0) map.Manufacturer++;
        else if (idx === 1) map.Distributor++;
        else if (idx === 2) map.Retailer++;
        else if (idx === 3) map.Customer++;
        else map.Other++;
    });

    return [
        { category: 'Manufacturer', count: map.Manufacturer },
        { category: 'Distributor', count: map.Distributor },
        { category: 'Retailer', count: map.Retailer },
        { category: 'Customer', count: map.Customer },
        { category: 'Other', count: map.Other }
    ];
}
