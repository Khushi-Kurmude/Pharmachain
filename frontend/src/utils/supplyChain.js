/** Supply chain roles in order used by the Hyperledger workflow */

export const SUPPLY_CHAIN_STEPS = [
    { role: 'Manufacturer', label: 'Manufacturer' },
    { role: 'Distributor', label: 'Distributor' },
    { role: 'Retailer', label: 'Retailer' },
    { role: 'Customer', label: 'Customer' }
];

/**
 * Infer step index from owner string (e.g. Manufacturer_PharmaCorp).
 * Returns -1 if no known role prefix is found.
 */
export function ownerToStepIndex(owner) {
    if (!owner || typeof owner !== 'string') return -1;
    const o = owner.toLowerCase();
    if (o.startsWith('customer')) return 3;
    if (o.startsWith('retailer')) return 2;
    if (o.startsWith('distributor')) return 1;
    if (o.startsWith('manufacturer')) return 0;
    return -1;
}

/** Next role label in chain, or null if at customer / unknown */
export function getNextRole(owner) {
    const idx = ownerToStepIndex(owner);
    if (idx < 0 || idx >= SUPPLY_CHAIN_STEPS.length - 1) return null;
    return SUPPLY_CHAIN_STEPS[idx + 1].role;
}

export function formatOwner(role, partyId) {
    const id = String(partyId || '').trim();
    const r = String(role || '').trim();
    if (!r || !id) return '';
    return `${r}_${id}`;
}
