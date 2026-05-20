'use strict';

const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
const stateFile = path.join(dataDir, 'demo-state.json');

const defaultState = () => ({
    organizations: [],
    recalls: [],
    logisticsByBatch: {}
});

let state = defaultState();

function load() {
    try {
        if (fs.existsSync(stateFile)) {
            state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
        }
    } catch (e) {
        console.warn('[demo-state] Could not load file, starting empty:', e.message);
        state = defaultState();
    }
    state.organizations = state.organizations || [];
    state.recalls = state.recalls || [];
    state.logisticsByBatch = state.logisticsByBatch || {};
}

function persist() {
    try {
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf8');
    } catch (e) {
        console.warn('[demo-state] Persist failed:', e.message);
    }
}

load();

function addOrganization(payload) {
    const org = {
        id: payload.id || `ORG_${Date.now()}`,
        name: payload.name || 'Organization',
        ownerLedgerId: String(payload.ownerLedgerId || '').trim(),
        role: payload.role || 'Manufacturer',
        registeredAt: new Date().toISOString()
    };
    if (!org.ownerLedgerId) {
        throw new Error('ownerLedgerId is required for organization registration');
    }
    state.organizations.push(org);
    persist();
    return org;
}

function flagRecall(batchId, reason) {
    const bid = String(batchId).trim();
    const exists = state.recalls.some((r) => r.batchId === bid);
    if (!exists) {
        state.recalls.push({
            batchId: bid,
            reason: reason || 'System-wide recall',
            flaggedAt: new Date().toISOString()
        });
        persist();
    }
    return state.recalls;
}

function releaseRecall(batchId) {
    state.recalls = state.recalls.filter((r) => r.batchId !== String(batchId).trim());
    persist();
}

function recordLogistics(batchId, trackingNumber, newOwnerHint) {
    const bid = String(batchId).trim();
    state.logisticsByBatch[bid] = {
        trackingNumber: String(trackingNumber || '').trim(),
        transferredToOwner: String(newOwnerHint || '').trim(),
        updatedAt: new Date().toISOString()
    };
    persist();
}

function getSummary() {
    return {
        organizations: [...state.organizations],
        recalls: [...state.recalls],
        logisticsByBatch: { ...state.logisticsByBatch }
    };
}

function isRecalled(batchId) {
    return state.recalls.some((r) => r.batchId === String(batchId).trim());
}

module.exports = {
    addOrganization,
    flagRecall,
    releaseRecall,
    recordLogistics,
    getSummary,
    isRecalled
};
