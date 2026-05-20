'use strict';

const express = require('express');
const demoState = require('../demoState');

const router = express.Router();

router.get('/sim/context', (req, res) => {
    const summary = demoState.getSummary();
    res.status(200).json({
        environment: 'production_compliance_layer',
        organizations: summary.organizations,
        recalls: summary.recalls,
        logisticsByBatch: summary.logisticsByBatch,
        recallsBatchIds: summary.recalls.map((r) => r.batchId)
    });
});

router.post('/sim/organizations', (req, res, next) => {
    try {
        const org = demoState.addOrganization(req.body || {});
        res.status(201).json({ success: true, organization: org });
    } catch (e) {
        next(e);
    }
});

router.post('/sim/recalls', (req, res, next) => {
    try {
        const { batchId, reason } = req.body;
        if (!batchId || String(batchId).trim() === '') {
            const err = new Error('batchId required');
            err.name = 'ValidationError';
            throw err;
        }
        demoState.flagRecall(batchId, reason);
        res.status(200).json({
            success: true,
            message: `Batch ${batchId} flagged for recall under regulatory compliance monitoring.`,
            recalls: demoState.getSummary().recalls
        });
    } catch (e) {
        next(e);
    }
});

router.delete('/sim/recalls/:batchId', (req, res) => {
    demoState.releaseRecall(req.params.batchId);
    res.status(200).json({ success: true, recalls: demoState.getSummary().recalls });
});

module.exports = router;
