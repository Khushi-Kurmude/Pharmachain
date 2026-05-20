'use strict';

const express = require('express');
const router = express.Router();
const FabricClient = require('../fabricClient');
const demoState = require('../demoState');
const path = require('path');

// Initialize Fabric client
const connectionProfilePath = path.resolve(__dirname, '../../connection-profile.json');
const walletPath = path.resolve(__dirname, '../../wallet');
const fabricClient = new FabricClient(connectionProfilePath, walletPath);

// Connect to Fabric network on startup
let isConnected = false;
async function ensureConnection() {
    if (!isConnected) {
        // FIXED: Standard Fabric sample channel name is usually 'mychannel'
        const channelName = process.env.CHANNEL_NAME || 'mychannel';
        
        // FIXED: Change to match the chaincode name we deployed
        const chaincodeName = process.env.CHAINCODE_NAME || 'medicine-supply-chain';
        
        const userId = 'admin';
        
        await fabricClient.connect(userId, channelName, chaincodeName);
        isConnected = true;
    }
}

/**
 * GET /health
 */
router.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', message: 'Medicine API is running' });
});

/**
 * POST /add-medicine
 */
const createBatchHandler = async (req, res, next) => {
    try {
        const {
            batchId,
            name,
            manufacturer,
            mfgDate,
            expDate,
            owner,
            composition,
            totalStock,
            remainingStock
        } = req.body;

        if (!batchId || !name || !manufacturer || !mfgDate || !expDate || !owner) {
            const error = new Error('All fields are required');
            error.name = 'ValidationError';
            throw error;
        }

        await ensureConnection();

        const compositionStr = composition !== undefined && composition !== null ? String(composition) : '';
        const totalStr = totalStock !== undefined && totalStock !== null ? String(totalStock).trim() : '';
        const remStr = remainingStock !== undefined && remainingStock !== null ? String(remainingStock).trim() : '';

        const result = await fabricClient.submitTransaction(
            'CreateBatch',
            batchId,
            name,
            manufacturer,
            mfgDate,
            expDate,
            owner,
            compositionStr,
            totalStr,
            remStr
        );

        res.status(200).json({ success: true, data: JSON.parse(result) });

    } catch (error) {
        console.error(`Fabric Transaction Error: ${error.message}`);
        next(error);
    }
};

router.post('/add-medicine', createBatchHandler);

/**
 * GET /history/:id
 */
router.get('/history/:id', async (req, res, next) => {
    try {
        const batchId = req.params.id;
        await ensureConnection();

        // Call the GetHistory function from our chaincode
        const result = await fabricClient.evaluateTransaction('GetHistory', batchId);
        
        console.log('Raw chaincode result:', result);
        
        // Parse the JSON directly - no trimming needed
        const history = JSON.parse(result);

        res.status(200).json({ batchId, history });

    } catch (error) {
        console.error('Error details:', error.message);
        next(error);
    }
});

/**
 * GET /batches - Get all batches
 */
router.get('/batches', async (req, res, next) => {
    try {
        await ensureConnection();

        // Call the GetAllBatches function from our chaincode
        const result = await fabricClient.evaluateTransaction('GetAllBatches');
        const batches = JSON.parse(result);

        res.status(200).json({ success: true, batches });

    } catch (error) {
        console.error('Error fetching all batches:', error.message);
        next(error);
    }
});

/**
 * POST /batch/:id/archive — soft-remove (ArchiveBatch chaincode)
 */
router.post('/batch/:id/archive', async (req, res, next) => {
    try {
        const batchId = req.params.id;
        const reason = req.body?.reason ?? req.body?.archiveReason ?? '';
        if (!reason || String(reason).trim() === '') {
            const err = new Error('Removal rationale is required');
            err.name = 'ValidationError';
            throw err;
        }

        await ensureConnection();

        const result = await fabricClient.submitTransaction('ArchiveBatch', batchId, String(reason).trim());
        const response = JSON.parse(result);

        res.status(200).json(response);
    } catch (error) {
        console.error('Error archiving batch:', error.message);
        next(error);
    }
});

/**
 * GET /batches/archived — governance view of archived records
 */
router.get('/batches/archived', async (req, res, next) => {
    try {
        await ensureConnection();

        const result = await fabricClient.evaluateTransaction('GetArchivedBatches');
        const batches = JSON.parse(result);

        res.status(200).json({ success: true, batches });
    } catch (error) {
        console.error('Error fetching archived batches:', error.message);
        next(error);
    }
});

/**
 * POST /transfer-ownership — chaincode TransferOwnership
 */
router.post('/transfer-ownership', async (req, res, next) => {
    try {
        const { batchId, newOwner, trackingNumber } = req.body;

        if (!batchId || !newOwner) {
            const error = new Error('batchId and newOwner are required');
            error.name = 'ValidationError';
            throw error;
        }

        await ensureConnection();

        const result = await fabricClient.submitTransaction(
            'TransferOwnership',
            String(batchId).trim(),
            String(newOwner).trim()
        );

        const parsed = JSON.parse(result);
        const tn = trackingNumber ? String(trackingNumber).trim() : '';
        if (tn) {
            demoState.recordLogistics(String(batchId).trim(), tn, parsed.newOwner || String(newOwner).trim());
        }

        res.status(200).json(parsed);
    } catch (error) {
        console.error(`Transfer ownership error: ${error.message}`);
        next(error);
    }
});

module.exports = router;