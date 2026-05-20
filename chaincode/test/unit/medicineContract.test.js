'use strict';

// eslint-disable-next-line no-unused-vars
const { Context } = require('fabric-contract-api');
// eslint-disable-next-line no-unused-vars
const { ChaincodeStub } = require('fabric-shim');
const MedicineContract = require('../../lib/medicineContract');
const { createMockContext } = require('../helpers/mockContext');

describe('MedicineContract', () => {
    let contract;
    let ctx;

    beforeEach(() => {
        contract = new MedicineContract();
        ctx = createMockContext();
    });

    describe('InitLedger', () => {
        it('should initialize the ledger without errors', async () => {
            await expect(contract.InitLedger(ctx)).resolves.not.toThrow();
        });

        it('should add sample batches to the ledger', async () => {
            await contract.InitLedger(ctx);
            
            // Verify putState was called for each sample batch
            expect(ctx.stub.putState).toHaveBeenCalledTimes(3);
            
            // Verify the sample batches were added with correct structure
            const calls = ctx.stub.putState.mock.calls;
            
            // Check first batch
            expect(calls[0][0]).toBe('BATCH001');
            const batch1 = JSON.parse(calls[0][1].toString());
            expect(batch1.batchId).toBe('BATCH001');
            expect(batch1.name).toBe('Aspirin 500mg');
            expect(batch1.manufacturer).toBe('PharmaCorp');
            expect(batch1.owner).toBe('Manufacturer_PharmaCorp');
            expect(batch1.createdAt).toBeDefined();
            expect(batch1.updatedAt).toBeDefined();
            expect(batch1.lifecycleStatus).toBe('active');
            expect(typeof batch1.totalStock).toBe('number');
            expect(typeof batch1.remainingStock).toBe('number');
            expect(batch1.composition).toBeDefined();
            
            // Check second batch
            expect(calls[1][0]).toBe('BATCH002');
            const batch2 = JSON.parse(calls[1][1].toString());
            expect(batch2.batchId).toBe('BATCH002');
            expect(batch2.name).toBe('Ibuprofen 200mg');
            expect(batch2.manufacturer).toBe('MediCorp');
            
            // Check third batch
            expect(calls[2][0]).toBe('BATCH003');
            const batch3 = JSON.parse(calls[2][1].toString());
            expect(batch3.batchId).toBe('BATCH003');
            expect(batch3.name).toBe('Paracetamol 650mg');
            expect(batch3.manufacturer).toBe('HealthPharma');
        });

        it('should add batches with valid date formats', async () => {
            await contract.InitLedger(ctx);
            
            const calls = ctx.stub.putState.mock.calls;
            
            for (const call of calls) {
                const batch = JSON.parse(call[1].toString());
                
                // Verify dates are valid ISO 8601 strings
                expect(batch.mfgDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
                expect(batch.expDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
                expect(batch.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
                expect(batch.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
                
                // Verify expiry date is after manufacturing date
                expect(new Date(batch.expDate) > new Date(batch.mfgDate)).toBe(true);
            }
        });
    });

    describe('CreateBatch', () => {
        it('should create a batch successfully with valid inputs', async () => {
            ctx.stub.getState.mockResolvedValue(Buffer.from(''));
            
            const result = await contract.CreateBatch(
                ctx,
                'BATCH001',
                'Aspirin',
                'PharmaCorp',
                '2024-01-15',
                '2026-01-15',
                'Manufacturer_A'
            );
            
            expect(result).toBeDefined();
            expect(typeof result).toBe('string');
            
            const response = JSON.parse(result);
            expect(response.success).toBe(true);
            expect(response.batchId).toBe('BATCH001');
            expect(ctx.stub.putState).toHaveBeenCalled();
        });

        it('should reject batch creation with missing fields', async () => {
            await expect(
                contract.CreateBatch(ctx, '', 'Aspirin', 'PharmaCorp', '2024-01-15', '2026-01-15', 'Owner1')
            ).rejects.toThrow('All fields are required');
        });

        it('should reject batch creation with whitespace-only fields', async () => {
            await expect(
                contract.CreateBatch(ctx, '   ', 'Aspirin', 'PharmaCorp', '2024-01-15', '2026-01-15', 'Owner1')
            ).rejects.toThrow('All fields must contain non-empty values');
        });

        it('should reject duplicate batch creation', async () => {
            const existingBatch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp'
            };
            ctx.stub.getState.mockResolvedValue(Buffer.from(JSON.stringify(existingBatch)));
            
            await expect(
                contract.CreateBatch(ctx, 'BATCH001', 'Aspirin', 'PharmaCorp', '2024-01-15', '2026-01-15', 'Owner1')
            ).rejects.toThrow('Batch BATCH001 already exists');
        });

        it('should reject batch creation when expiry date equals manufacturing date', async () => {
            ctx.stub.getState.mockResolvedValue(Buffer.from(''));
            const date = '2024-01-01';
            
            await expect(
                contract.CreateBatch(ctx, 'BATCH001', 'Aspirin', 'PharmaCorp', date, date, 'Owner1')
            ).rejects.toThrow('Expiry date must be after manufacturing date');
        });

        it('should reject batch creation when expiry date is before manufacturing date', async () => {
            ctx.stub.getState.mockResolvedValue(Buffer.from(''));
            
            await expect(
                contract.CreateBatch(ctx, 'BATCH001', 'Aspirin', 'PharmaCorp', '2026-01-01', '2024-01-01', 'Owner1')
            ).rejects.toThrow('Expiry date must be after manufacturing date');
        });

        it('should reject batch creation with invalid date format', async () => {
            ctx.stub.getState.mockResolvedValue(Buffer.from(''));
            
            await expect(
                contract.CreateBatch(ctx, 'BATCH001', 'Aspirin', 'PharmaCorp', 'invalid-date', '2026-01-01', 'Owner1')
            ).rejects.toThrow('Invalid manufacturing date format');
        });

        it('should accept alphanumeric batch IDs including hyphens', async () => {
            ctx.stub.getState.mockResolvedValue(Buffer.from(''));

            const result = await contract.CreateBatch(
                ctx,
                'PH-BATCH-202B',
                'Aspirin',
                'PharmaCorp',
                '2024-01-15',
                '2026-01-15',
                'Manufacturer_A'
            );

            expect(JSON.parse(result).success).toBe(true);

            const put = ctx.stub.putState.mock.calls.find((c) => c[0] === 'PH-BATCH-202B');
            expect(put).toBeTruthy();
            const stored = JSON.parse(put[1].toString());
            expect(stored.batchId).toBe('PH-BATCH-202B');
            expect(stored.totalStock).toBe(100);
        });
    });

    describe('TransferOwnership', () => {
        it('should successfully transfer ownership of an existing batch', async () => {
            // First create a batch
            const batch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A',
                createdAt: '2024-01-15T10:00:00.000Z',
                updatedAt: '2024-01-15T10:00:00.000Z'
            };
            
            // Mock getState to return the existing batch
            ctx.stub.getState.mockResolvedValue(Buffer.from(JSON.stringify(batch)));
            
            const result = await contract.TransferOwnership(
                ctx,
                'BATCH001',
                'Distributor_B'
            );
            
            expect(result).toBeDefined();
            expect(typeof result).toBe('string');
            
            const response = JSON.parse(result);
            expect(response.success).toBe(true);
            expect(response.message).toBe('Ownership transferred successfully');
            expect(response.batchId).toBe('BATCH001');
            expect(response.previousOwner).toBe('Manufacturer_A');
            expect(response.newOwner).toBe('Distributor_B');
            
            // Verify putState was called to update the batch
            expect(ctx.stub.putState).toHaveBeenCalled();
        });

        it('should reject transfer of non-existent batch', async () => {
            ctx.stub.getState.mockResolvedValue(Buffer.from(''));
            
            await expect(
                contract.TransferOwnership(ctx, 'NONEXISTENT', 'NewOwner')
            ).rejects.toThrow('Batch NONEXISTENT does not exist');
        });

        it('should reject transfer with missing batchId', async () => {
            await expect(
                contract.TransferOwnership(ctx, '', 'NewOwner')
            ).rejects.toThrow('All fields are required');
        });

        it('should reject transfer with missing newOwner', async () => {
            await expect(
                contract.TransferOwnership(ctx, 'BATCH001', '')
            ).rejects.toThrow('All fields are required');
        });

        it('should reject transfer with whitespace-only fields', async () => {
            await expect(
                contract.TransferOwnership(ctx, '   ', 'NewOwner')
            ).rejects.toThrow('All fields must contain non-empty values');
            
            await expect(
                contract.TransferOwnership(ctx, 'BATCH001', '   ')
            ).rejects.toThrow('All fields must contain non-empty values');
        });

        it('should reject transfer when batch is archived', async () => {
            const batch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A',
                lifecycleStatus: 'archived',
                createdAt: '2024-01-15T10:00:00.000Z',
                updatedAt: '2024-01-15T10:00:00.000Z'
            };
            ctx.stub.getState.mockResolvedValue(Buffer.from(JSON.stringify(batch)));

            await expect(
                contract.TransferOwnership(ctx, 'BATCH001', 'Distributor_B')
            ).rejects.toThrow('archived');
        });

        it('should update the updatedAt timestamp', async () => {
            const batch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A',
                lifecycleStatus: 'active',
                createdAt: '2024-01-15T10:00:00.000Z',
                updatedAt: '2024-01-15T10:00:00.000Z'
            };
            
            ctx.stub.getState.mockResolvedValue(Buffer.from(JSON.stringify(batch)));
            
            await contract.TransferOwnership(ctx, 'BATCH001', 'Distributor_B');
            
            // Verify putState was called
            expect(ctx.stub.putState).toHaveBeenCalled();
            
            // Get the updated batch from the putState call
            const putStateCall = ctx.stub.putState.mock.calls[0];
            const updatedBatch = JSON.parse(putStateCall[1].toString());
            
            // Verify owner was updated
            expect(updatedBatch.owner).toBe('Distributor_B');
            
            // Verify updatedAt was changed
            expect(updatedBatch.updatedAt).toBeDefined();
            expect(updatedBatch.updatedAt).not.toBe(batch.updatedAt);
            
            // Verify other fields remain unchanged
            expect(updatedBatch.batchId).toBe(batch.batchId);
            expect(updatedBatch.name).toBe(batch.name);
            expect(updatedBatch.manufacturer).toBe(batch.manufacturer);
            expect(updatedBatch.mfgDate).toBe(batch.mfgDate);
            expect(updatedBatch.expDate).toBe(batch.expDate);
            expect(updatedBatch.createdAt).toBe(batch.createdAt);
        });
    });

    describe('QueryBatch', () => {
        it('should successfully retrieve an existing batch', async () => {
            const batch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A',
                createdAt: '2024-01-15T10:00:00.000Z',
                updatedAt: '2024-01-15T10:00:00.000Z'
            };
            ctx.stub.getState.mockResolvedValue(Buffer.from(JSON.stringify(batch)));
            
            const result = await contract.QueryBatch(ctx, 'BATCH001');
            
            expect(result).toBeDefined();
            expect(typeof result).toBe('string');
            
            const retrievedBatch = JSON.parse(result);
            expect(retrievedBatch.batchId).toBe('BATCH001');
            expect(retrievedBatch.name).toBe('Aspirin');
            expect(retrievedBatch.manufacturer).toBe('PharmaCorp');
            expect(retrievedBatch.mfgDate).toBe('2024-01-15');
            expect(retrievedBatch.expDate).toBe('2026-01-15');
            expect(retrievedBatch.owner).toBe('Manufacturer_A');
            expect(retrievedBatch.createdAt).toBeDefined();
            expect(retrievedBatch.updatedAt).toBeDefined();
        });

        it('should throw error when querying non-existent batch', async () => {
            ctx.stub.getState.mockResolvedValue(Buffer.from(''));
            
            await expect(
                contract.QueryBatch(ctx, 'NONEXISTENT')
            ).rejects.toThrow('Batch NONEXISTENT does not exist');
        });

        it('should return batch with correct JSON formatting', async () => {
            const batch = {
                batchId: 'BATCH002',
                name: 'Ibuprofen',
                manufacturer: 'MediCorp',
                mfgDate: '2024-02-01',
                expDate: '2026-02-01',
                owner: 'Distributor_A',
                createdAt: '2024-02-01T12:00:00.000Z',
                updatedAt: '2024-02-01T12:00:00.000Z'
            };
            ctx.stub.getState.mockResolvedValue(Buffer.from(JSON.stringify(batch)));
            
            const result = await contract.QueryBatch(ctx, 'BATCH002');
            
            // Verify it's valid JSON
            expect(() => JSON.parse(result)).not.toThrow();
            
            const parsedBatch = JSON.parse(result);
            expect(parsedBatch).toEqual(batch);
        });
    });

    describe('GetHistory', () => {
        it('should return empty history for non-existent batch', async () => {
            // Mock empty history iterator
            const mockIterator = {
                next: jest.fn().mockResolvedValue({ done: true }),
                close: jest.fn().mockResolvedValue(undefined)
            };
            ctx.stub.getHistoryForKey.mockResolvedValue(mockIterator);
            
            const result = await contract.GetHistory(ctx, 'NONEXISTENT');
            
            expect(result).toBeDefined();
            expect(typeof result).toBe('string');
            
            const history = JSON.parse(result);
            expect(Array.isArray(history)).toBe(true);
            expect(history).toHaveLength(0);
            expect(mockIterator.close).toHaveBeenCalled();
        });

        it('should return history with single transaction', async () => {
            const batch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A',
                createdAt: '2024-01-15T10:00:00.000Z',
                updatedAt: '2024-01-15T10:00:00.000Z'
            };

            // Mock history iterator with one record
            const mockIterator = {
                next: jest.fn()
                    .mockResolvedValueOnce({
                        done: false,
                        value: {
                            txId: 'tx123',
                            timestamp: {
                                seconds: { low: 1705315200 }, // 2024-01-15T10:00:00Z
                                nanos: 0
                            },
                            isDelete: false,
                            value: Buffer.from(JSON.stringify(batch))
                        }
                    })
                    .mockResolvedValueOnce({ done: true }),
                close: jest.fn().mockResolvedValue(undefined)
            };
            ctx.stub.getHistoryForKey.mockResolvedValue(mockIterator);
            
            const result = await contract.GetHistory(ctx, 'BATCH001');
            
            expect(result).toBeDefined();
            expect(typeof result).toBe('string');
            
            const history = JSON.parse(result);
            expect(Array.isArray(history)).toBe(true);
            expect(history).toHaveLength(1);
            expect(history[0].txId).toBe('tx123');
            expect(history[0].timestamp).toBeDefined();
            expect(history[0].isDelete).toBe(false);
            expect(history[0].value).toEqual(batch);
            expect(mockIterator.close).toHaveBeenCalled();
        });

        it('should return history with multiple transactions in chronological order', async () => {
            const batch1 = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A',
                createdAt: '2024-01-15T10:00:00.000Z',
                updatedAt: '2024-01-15T10:00:00.000Z'
            };

            const batch2 = {
                ...batch1,
                owner: 'Distributor_B',
                updatedAt: '2024-01-16T12:00:00.000Z'
            };

            // Mock history iterator with two records
            const mockIterator = {
                next: jest.fn()
                    .mockResolvedValueOnce({
                        done: false,
                        value: {
                            txId: 'tx123',
                            timestamp: {
                                seconds: { low: 1705315200 }, // 2024-01-15T10:00:00Z
                                nanos: 0
                            },
                            isDelete: false,
                            value: Buffer.from(JSON.stringify(batch1))
                        }
                    })
                    .mockResolvedValueOnce({
                        done: false,
                        value: {
                            txId: 'tx456',
                            timestamp: {
                                seconds: { low: 1705409600 }, // 2024-01-16T12:00:00Z
                                nanos: 0
                            },
                            isDelete: false,
                            value: Buffer.from(JSON.stringify(batch2))
                        }
                    })
                    .mockResolvedValueOnce({ done: true }),
                close: jest.fn().mockResolvedValue(undefined)
            };
            ctx.stub.getHistoryForKey.mockResolvedValue(mockIterator);
            
            const result = await contract.GetHistory(ctx, 'BATCH001');
            
            const history = JSON.parse(result);
            expect(history).toHaveLength(2);
            expect(history[0].txId).toBe('tx123');
            expect(history[0].value.owner).toBe('Manufacturer_A');
            expect(history[1].txId).toBe('tx456');
            expect(history[1].value.owner).toBe('Distributor_B');
            expect(mockIterator.close).toHaveBeenCalled();
        });

        it('should format timestamps to ISO 8601 format', async () => {
            const batch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A'
            };

            const mockIterator = {
                next: jest.fn()
                    .mockResolvedValueOnce({
                        done: false,
                        value: {
                            txId: 'tx123',
                            timestamp: {
                                seconds: { low: 1705315200 },
                                nanos: 500000000 // 0.5 seconds
                            },
                            isDelete: false,
                            value: Buffer.from(JSON.stringify(batch))
                        }
                    })
                    .mockResolvedValueOnce({ done: true }),
                close: jest.fn().mockResolvedValue(undefined)
            };
            ctx.stub.getHistoryForKey.mockResolvedValue(mockIterator);
            
            const result = await contract.GetHistory(ctx, 'BATCH001');
            
            const history = JSON.parse(result);
            expect(history[0].timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
        });

        it('should handle deleted records', async () => {
            const mockIterator = {
                next: jest.fn()
                    .mockResolvedValueOnce({
                        done: false,
                        value: {
                            txId: 'tx789',
                            timestamp: {
                                seconds: { low: 1705315200 },
                                nanos: 0
                            },
                            isDelete: true,
                            value: Buffer.from('')
                        }
                    })
                    .mockResolvedValueOnce({ done: true }),
                close: jest.fn().mockResolvedValue(undefined)
            };
            ctx.stub.getHistoryForKey.mockResolvedValue(mockIterator);
            
            const result = await contract.GetHistory(ctx, 'BATCH001');
            
            const history = JSON.parse(result);
            expect(history).toHaveLength(1);
            expect(history[0].isDelete).toBe(true);
            expect(history[0].value).toBeNull();
            expect(mockIterator.close).toHaveBeenCalled();
        });
    });

    describe('ArchiveBatch', () => {
        it('should mark an active batch as archived with rationale', async () => {
            const batch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A',
                lifecycleStatus: 'active',
                createdAt: '2024-01-15T10:00:00.000Z',
                updatedAt: '2024-01-15T10:00:00.000Z'
            };
            ctx.stub.getState.mockResolvedValue(Buffer.from(JSON.stringify(batch)));

            const out = await contract.ArchiveBatch(ctx, 'BATCH001', 'Regulatory withdrawal — adulteration signal');
            const parsed = JSON.parse(out);
            expect(parsed.success).toBe(true);

            const putArg = JSON.parse(ctx.stub.putState.mock.calls[0][1].toString());
            expect(putArg.lifecycleStatus).toBe('archived');
            expect(putArg.archiveReason).toContain('Regulatory withdrawal');
            expect(putArg.archivedAt).toBeDefined();
        });

        it('should reject archive without rationale', async () => {
            const batch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A',
                lifecycleStatus: 'active'
            };
            ctx.stub.getState.mockResolvedValue(Buffer.from(JSON.stringify(batch)));

            await expect(contract.ArchiveBatch(ctx, 'BATCH001', '   ')).rejects.toThrow('rationale');
        });
    });

    describe('DeleteBatch', () => {
        it('should reject permanent deletion', async () => {
            await expect(contract.DeleteBatch(ctx, 'ANY')).rejects.toThrow('ArchiveBatch');
        });
    });

    function mockRangeIterator(rows) {
        const calls = rows.map((obj) => ({
            done: false,
            value: { key: obj.batchId || 'k', value: Buffer.from(JSON.stringify(obj)) }
        }));
        const seq = [...calls, { done: true }];
        let i = 0;
        return {
            next: jest.fn(async () => {
                const v = seq[i];
                i++;
                return v;
            }),
            close: jest.fn(async () => undefined)
        };
    }

    describe('GetAllBatches', () => {
        it('should return only active or legacy batches', async () => {
            const active = { batchId: 'A1', name: 'X', lifecycleStatus: 'active' };
            const archived = { batchId: 'Z1', name: 'Y', lifecycleStatus: 'archived' };
            const legacy = { batchId: 'L1', name: 'Z' };
            const iter = mockRangeIterator([active, archived, legacy]);
            ctx.stub.getStateByRange.mockResolvedValue(iter);

            const result = await contract.GetAllBatches(ctx);
            const list = JSON.parse(result);
            expect(list).toHaveLength(2);
            expect(list.find((b) => b.batchId === 'Z1')).toBeUndefined();

            expect(iter.close).toHaveBeenCalled();
        });
    });

    describe('GetArchivedBatches', () => {
        it('should return archived batches sorted', async () => {
            const a = {
                batchId: 'OLD',
                lifecycleStatus: 'archived',
                archivedAt: '2024-01-01T10:00:00.000Z'
            };
            const b = {
                batchId: 'NEW',
                lifecycleStatus: 'archived',
                archivedAt: '2025-06-01T10:00:00.000Z'
            };
            const iter = mockRangeIterator([a, b]);
            ctx.stub.getStateByRange.mockResolvedValue(iter);

            const result = await contract.GetArchivedBatches(ctx);
            const list = JSON.parse(result);
            expect(list).toHaveLength(2);
            expect(list[0].batchId).toBe('NEW');
            expect(list[1].batchId).toBe('OLD');
        });
    });

    describe('BatchExists', () => {
        it('should return false when batch does not exist', async () => {
            ctx.stub.getState.mockResolvedValue(Buffer.from(''));
            const result = await contract.BatchExists(ctx, 'BATCH001');
            
            expect(typeof result).toBe('boolean');
            expect(result).toBe(false);
        });

        it('should return true when batch exists', async () => {
            const batch = {
                batchId: 'BATCH001',
                name: 'Aspirin',
                manufacturer: 'PharmaCorp',
                mfgDate: '2024-01-15',
                expDate: '2026-01-15',
                owner: 'Manufacturer_A'
            };
            ctx.stub.getState.mockResolvedValue(Buffer.from(JSON.stringify(batch)));
            const result = await contract.BatchExists(ctx, 'BATCH001');
            
            expect(typeof result).toBe('boolean');
            expect(result).toBe(true);
        });
    });
});
