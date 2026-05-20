'use strict';

/** Shared Fabric stub/context factory for chaincode tests */
function createMockContext() {
    const stub = {
        putState: jest.fn(),
        getState: jest.fn(),
        deleteState: jest.fn(),
        getStateByRange: jest.fn(),
        getHistoryForKey: jest.fn(),
        createCompositeKey: jest.fn(),
        splitCompositeKey: jest.fn(),
        getQueryResult: jest.fn(),
        getTxID: jest.fn(() => 'mock-tx-id'),
        getTxTimestamp: jest.fn(() => ({
            seconds: { low: Math.floor(Date.now() / 1000) }
        }))
    };

    const ctx = {
        stub,
        clientIdentity: {
            getMSPID: jest.fn(() => 'Org1MSP'),
            getID: jest.fn(() => 'x509::/CN=user1::/CN=ca.org1.example.com')
        }
    };

    return ctx;
}

module.exports = { createMockContext };
