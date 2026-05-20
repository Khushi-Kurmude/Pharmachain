'use strict';

const { Contract } = require('fabric-contract-api');

/** Active batches appear in operational inventory lists */
const STATUS_ACTIVE = 'active';
/** Archived batches are retained on-ledger with audit fields */
const STATUS_ARCHIVED = 'archived';

function _normalizeComposition(composition) {
    if (composition === undefined || composition === null) return '';
    return String(composition).trim();
}

function _parsePositiveInt(raw, fallback) {
    const n = parseInt(String(raw), 10);
    if (Number.isNaN(n) || n < 0) return fallback;
    return n;
}

/**
 * MedicineContract - Smart contract for managing medicine batches in the supply chain
 *
 * This contract provides functionality to:
 * - Create new medicine batches
 * - Transfer ownership between supply chain participants
 * - Query batch information
 * - Retrieve complete transaction history
 */
class MedicineContract extends Contract {

    /**
     * Helper to get deterministic transaction timestamp
     */
    _getTxTimestamp(ctx) {
        const txTimestamp = ctx.stub.getTxTimestamp();
        if (txTimestamp && txTimestamp.seconds) {
            const seconds = typeof txTimestamp.seconds === 'object' && txTimestamp.seconds.low !== undefined
                ? txTimestamp.seconds.low
                : txTimestamp.seconds;
            const nanos = typeof txTimestamp.nanos === 'object' && txTimestamp.nanos.low !== undefined
                ? txTimestamp.nanos.low
                : txTimestamp.nanos || 0;
            const milliseconds = seconds * 1000 + Math.floor(nanos / 1000000);
            return new Date(milliseconds).toISOString();
        }
        return new Date().toISOString();
    }

    _validateBatchId(batchId) {
        const id = batchId.trim();
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(id)) {
            throw new Error('Batch ID must be alphanumeric starting with a letter or digit; allowed separators: hyphen, underscore, dot');
        }
        return id;
    }

    _isArchived(batch) {
        return batch.lifecycleStatus === STATUS_ARCHIVED;
    }

    /**
     * InitLedger - Initialize the ledger with optional sample data
     */
    async InitLedger(ctx) {
        console.info('============= START : Initialize Ledger ===========');

        const sampleBatches = [
            {
                batchId: 'BATCH001',
                name: 'Aspirin 500mg',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_PharmaCorp',
                lifecycleStatus: STATUS_ACTIVE,
                composition: 'Acetylsalicylic acid 500 mg; excipients: corn starch, microcrystalline cellulose.',
                totalStock: 10000,
                remainingStock: 8500,
                createdAt: new Date('2024-01-15T10:00:00Z').toISOString(),
                updatedAt: new Date('2024-01-15T10:00:00Z').toISOString()
            },
            {
                batchId: 'BATCH002',
                name: 'Ibuprofen 200mg',
                manufacturer: 'MediCorp',
                mfgDate: '2024-02-01',
                expDate: '2026-02-01',
                owner: 'Manufacturer_MediCorp',
                lifecycleStatus: STATUS_ACTIVE,
                composition: 'Ibuprofen USP 200 mg; gelatin capsule.',
                totalStock: 7500,
                remainingStock: 6200,
                createdAt: new Date('2024-02-01T08:30:00Z').toISOString(),
                updatedAt: new Date('2024-02-01T08:30:00Z').toISOString()
            },
            {
                batchId: 'BATCH003',
                name: 'Paracetamol 650mg',
                manufacturer: 'HealthPharma',
                mfgDate: '2024-03-10',
                expDate: '2026-03-10',
                owner: 'Distributor_Central',
                lifecycleStatus: STATUS_ACTIVE,
                composition: 'Paracetamol (acetaminophen) 650 mg; starch, povidone.',
                totalStock: 5000,
                remainingStock: 4100,
                createdAt: new Date('2024-03-10T14:20:00Z').toISOString(),
                updatedAt: new Date('2024-03-10T14:20:00Z').toISOString()
            }
        ];

        for (const batch of sampleBatches) {
            await ctx.stub.putState(batch.batchId, Buffer.from(JSON.stringify(batch)));
            console.info(`Added sample batch: ${batch.batchId}`);
        }

        console.info('============= END : Initialize Ledger ===========');
    }

    /**
     * CreateBatch — optional trailing args (Fabric strings): composition, totalStockStr, remainingStockStr
     */
    async CreateBatch(ctx, batchId, name, manufacturer, mfgDate, expDate, owner, composition, totalStockStr, remainingStockStr) {
        console.info(`CreateBatch called with batchId: ${batchId}`);

        if (!batchId || !name || !manufacturer || !mfgDate || !expDate || !owner) {
            throw new Error('All fields are required: batchId, name, manufacturer, mfgDate, expDate, owner');
        }

        if (batchId.trim() === '' || name.trim() === '' || manufacturer.trim() === '' ||
            mfgDate.trim() === '' || expDate.trim() === '' || owner.trim() === '') {
            throw new Error('All fields must contain non-empty values');
        }

        batchId = this._validateBatchId(batchId);

        const exists = await this.BatchExists(ctx, batchId);
        if (exists) {
            throw new Error(`Batch ${batchId} already exists`);
        }

        const mfgDateObj = new Date(mfgDate);
        const expDateObj = new Date(expDate);

        if (isNaN(mfgDateObj.getTime())) {
            throw new Error('Invalid manufacturing date format');
        }
        if (isNaN(expDateObj.getTime())) {
            throw new Error('Invalid expiry date format');
        }

        if (expDateObj <= mfgDateObj) {
            throw new Error('Expiry date must be after manufacturing date');
        }

        const comp = _normalizeComposition(composition);
        const hasTotalArg = !(totalStockStr === undefined || totalStockStr === null || String(totalStockStr).trim() === '');
        const hasRemArg = !(remainingStockStr === undefined || remainingStockStr === null || String(remainingStockStr).trim() === '');

        let totalStock = hasTotalArg ? _parsePositiveInt(totalStockStr, 0) : 100;
        if (hasTotalArg && totalStock <= 0) {
            throw new Error('Total stock must be a positive integer');
        }
        let remainingStock = hasRemArg ? _parsePositiveInt(remainingStockStr, totalStock) : totalStock;
        if (remainingStock > totalStock) {
            throw new Error('Remaining stock cannot exceed total stock');
        }

        const timestamp = this._getTxTimestamp(ctx);
        const batch = {
            batchId,
            name: name.trim(),
            manufacturer: manufacturer.trim(),
            mfgDate: mfgDate.trim(),
            expDate: expDate.trim(),
            owner: owner.trim(),
            lifecycleStatus: STATUS_ACTIVE,
            composition: comp,
            totalStock,
            remainingStock,
            createdAt: timestamp,
            updatedAt: timestamp
        };

        await ctx.stub.putState(batchId, Buffer.from(JSON.stringify(batch)));

        console.info(`Batch ${batchId} created successfully`);
        return JSON.stringify({
            success: true,
            message: 'Medicine batch created successfully',
            batchId
        });
    }

    async TransferOwnership(ctx, batchId, newOwner) {
        console.info(`TransferOwnership called for batchId: ${batchId}`);

        if (!batchId || !newOwner) {
            throw new Error('All fields are required: batchId, newOwner');
        }

        if (batchId.trim() === '' || newOwner.trim() === '') {
            throw new Error('All fields must contain non-empty values');
        }

        const exists = await this.BatchExists(ctx, batchId);
        if (!exists) {
            throw new Error(`Batch ${batchId} does not exist`);
        }

        const batchJSON = await ctx.stub.getState(batchId);
        const batch = JSON.parse(batchJSON.toString());

        if (this._isArchived(batch)) {
            throw new Error(`Batch ${batchId} is archived and cannot be transferred`);
        }

        const previousOwner = batch.owner;
        batch.owner = newOwner.trim();
        batch.updatedAt = this._getTxTimestamp(ctx);

        await ctx.stub.putState(batchId, Buffer.from(JSON.stringify(batch)));

        console.info(`Ownership of batch ${batchId} transferred from ${previousOwner} to ${newOwner}`);
        return JSON.stringify({
            success: true,
            message: 'Ownership transferred successfully',
            batchId,
            previousOwner,
            newOwner: batch.owner
        });
    }

    async QueryBatch(ctx, batchId) {
        console.info(`QueryBatch called for batchId: ${batchId}`);

        const exists = await this.BatchExists(ctx, batchId);
        if (!exists) {
            throw new Error(`Batch ${batchId} does not exist`);
        }

        const batchJSON = await ctx.stub.getState(batchId);
        const batch = JSON.parse(batchJSON.toString());

        return JSON.stringify(batch);
    }

    async GetHistory(ctx, batchId) {
        console.info(`GetHistory called for batchId: ${batchId}`);

        const historyIterator = await ctx.stub.getHistoryForKey(batchId);

        const history = [];

        try {
            let result = await historyIterator.next();

            while (!result.done) {
                const record = result.value;

                const txId = record.txId;
                const timestamp = record.timestamp;
                const isDelete = record.isDelete;

                let timestampStr;
                if (timestamp && timestamp.seconds) {
                    const seconds = typeof timestamp.seconds === 'object' && timestamp.seconds.low !== undefined
                        ? timestamp.seconds.low
                        : timestamp.seconds;
                    const nanos = typeof timestamp.nanos === 'object' && timestamp.nanos.low !== undefined
                        ? timestamp.nanos.low
                        : timestamp.nanos || 0;

                    const milliseconds = seconds * 1000 + Math.floor(nanos / 1000000);
                    timestampStr = new Date(milliseconds).toISOString();
                } else {
                    timestampStr = new Date().toISOString();
                }

                let value = null;
                if (!isDelete && record.value && record.value.length > 0) {
                    value = JSON.parse(record.value.toString('utf8'));
                }

                history.push({
                    txId,
                    timestamp: timestampStr,
                    isDelete,
                    value
                });

                result = await historyIterator.next();
            }
        } finally {
            await historyIterator.close();
        }

        console.info(`Retrieved ${history.length} history records for batch ${batchId}`);
        return JSON.stringify(history);
    }

    async GetAllBatches(ctx) {
        console.info('GetAllBatches called');

        const allResults = [];

        const iterator = await ctx.stub.getStateByRange('', '');

        try {
            let result = await iterator.next();

            while (!result.done) {
                const strValue = Buffer.from(result.value.value.toString()).toString('utf8');
                let record;

                try {
                    record = JSON.parse(strValue);
                    const st = record.lifecycleStatus;
                    if (!st || st === STATUS_ACTIVE) {
                        allResults.push(record);
                    }
                } catch (err) {
                    console.log(err);
                }

                result = await iterator.next();
            }
        } finally {
            await iterator.close();
        }

        console.info(`Retrieved ${allResults.length} batches`);
        return JSON.stringify(allResults);
    }

    /**
     * Batches marked archived — full record retained for governance review.
     */
    async GetArchivedBatches(ctx) {
        console.info('GetArchivedBatches called');

        const archived = [];

        const iterator = await ctx.stub.getStateByRange('', '');

        try {
            let result = await iterator.next();

            while (!result.done) {
                const strValue = Buffer.from(result.value.value.toString()).toString('utf8');
                try {
                    const record = JSON.parse(strValue);
                    if (record.lifecycleStatus === STATUS_ARCHIVED) {
                        archived.push(record);
                    }
                } catch (err) {
                    console.log(err);
                }
                result = await iterator.next();
            }
        } finally {
            await iterator.close();
        }

        archived.sort((a, b) => String(b.archivedAt || '').localeCompare(String(a.archivedAt || '')));
        return JSON.stringify(archived);
    }

    /**
     * ArchiveBatch — soft-remove from active circulation; state remains queryable via history / archived APIs.
     */
    async ArchiveBatch(ctx, batchId, reason) {
        console.info(`ArchiveBatch called for batchId: ${batchId}`);

        if (!batchId || batchId.trim() === '') {
            throw new Error('batchId is required');
        }

        const r = reason !== undefined && reason !== null ? String(reason).trim() : '';
        if (!r) {
            throw new Error('Removal rationale is required to archive a batch');
        }

        batchId = batchId.trim();

        const exists = await this.BatchExists(ctx, batchId);
        if (!exists) {
            throw new Error(`Batch ${batchId} does not exist`);
        }

        const batchJSON = await ctx.stub.getState(batchId);
        const batch = JSON.parse(batchJSON.toString());

        if (this._isArchived(batch)) {
            throw new Error(`Batch ${batchId} is already archived`);
        }

        const timestamp = this._getTxTimestamp(ctx);
        batch.lifecycleStatus = STATUS_ARCHIVED;
        batch.archiveReason = r;
        batch.archivedAt = timestamp;
        batch.updatedAt = timestamp;

        await ctx.stub.putState(batchId, Buffer.from(JSON.stringify(batch)));

        console.info(`Batch ${batchId} archived`);
        return JSON.stringify({
            success: true,
            message: 'Batch archived and removed from active inventory',
            batchId
        });
    }

    async DeleteBatch(ctx, batchId) {
        console.info(`DeleteBatch blocked for batchId: ${batchId}`);
        throw new Error('Permanent deletion is disabled. Commit an ArchiveBatch transaction with a regulated removal rationale.');
    }

    async BatchExists(ctx, batchId) {
        console.info(`BatchExists called for batchId: ${batchId}`);
        const batchJSON = await ctx.stub.getState(batchId);
        return batchJSON && batchJSON.length > 0;
    }
}

module.exports = MedicineContract;
