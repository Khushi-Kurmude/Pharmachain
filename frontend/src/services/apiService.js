import axios from 'axios';

// Prefer REACT_APP_API_URL (.env.development / build env). Direct calls bypass CRA and avoid HTTP 431
// when the dev server rejects large Cookie headers from the browser.
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 30000,
    withCredentials: false
});

/**
 * Add a new medicine batch to the blockchain
 */
export const addMedicine = async (batchData) => {
    try {
        // Hits http://localhost:3000/add-medicine
        const response = await apiClient.post('/add-medicine', batchData);
        return response.data;
    } catch (error) {
        if (error.response && error.response.data && error.response.data.error) {
            throw new Error(error.response.data.error);
        } else {
            throw new Error(error.message || 'Failed to add medicine batch');
        }
    }
};

/**
 * Get transaction history for a medicine batch
 * REQUIRED by SearchHistory.js
 */
export const getHistory = async (batchId) => {
    try {
        // Hits http://localhost:3000/history/:id
        const response = await apiClient.get(`/history/${batchId}`);
        return response.data;
    } catch (error) {
        if (error.response && error.response.data && error.response.data.error) {
            throw new Error(error.response.data.error);
        } else {
            throw new Error(error.message || 'Failed to retrieve batch history');
        }
    }
};

/**
 * Get all medicine batches
 */
export const getAllBatches = async () => {
    try {
        const response = await apiClient.get('/batches');
        return response.data;
    } catch (error) {
        if (error.response && error.response.data && error.response.data.error) {
            throw new Error(error.response.data.error);
        } else {
            throw new Error(error.message || 'Failed to retrieve batches');
        }
    }
};

/**
 * Transfer ownership of a batch on the ledger
 */
export const transferOwnership = async (batchId, newOwner, options = {}) => {
    try {
        const payload = { batchId, newOwner };
        if (options.trackingNumber) payload.trackingNumber = String(options.trackingNumber).trim();
        const response = await apiClient.post('/transfer-ownership', payload);
        return response.data;
    } catch (error) {
        if (error.response && error.response.data && error.response.data.error) {
            throw new Error(error.response.data.error);
        } else if (error.response && error.response.data && typeof error.response.data.message === 'string') {
            throw new Error(error.response.data.message);
        } else {
            throw new Error(error.message || 'Failed to transfer ownership');
        }
    }
};

/**
 * Delete a medicine batch
 */
export const getSimContext = async () => {
    const response = await apiClient.get('/sim/context');
    return response.data;
};

export const registerSimOrganization = async (payload) => {
    const response = await apiClient.post('/sim/organizations', payload);
    return response.data;
};

export const flagRecall = async (batchId, reason) => {
    const response = await apiClient.post('/sim/recalls', { batchId, reason });
    return response.data;
};

export const clearRecall = async (batchId) => {
    const response = await apiClient.delete(`/sim/recalls/${encodeURIComponent(batchId)}`);
    return response.data;
};

export const archiveBatch = async (batchId, reason) => {
    try {
        const response = await apiClient.post(`/batch/${encodeURIComponent(batchId)}/archive`, {
            reason: String(reason || '').trim()
        });
        return response.data;
    } catch (error) {
        if (error.response && error.response.data && error.response.data.error) {
            throw new Error(error.response.data.error);
        } else {
            throw new Error(error.message || 'Failed to archive batch');
        }
    }
};

export const getArchivedBatches = async () => {
    try {
        const response = await apiClient.get('/batches/archived');
        return response.data;
    } catch (error) {
        if (error.response && error.response.data && error.response.data.error) {
            throw new Error(error.response.data.error);
        } else {
            throw new Error(error.message || 'Failed to retrieve archived batches');
        }
    }
};

const apiServiceDefault = {
    addMedicine,
    getHistory,
    getAllBatches,
    getArchivedBatches,
    getSimContext,
    registerSimOrganization,
    flagRecall,
    clearRecall,
    transferOwnership,
    archiveBatch
};
export default apiServiceDefault;