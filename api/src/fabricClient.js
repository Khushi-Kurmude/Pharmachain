'use strict';

const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');
const { Wallets } = require('fabric-network');
const crypto = require('crypto');
const fs = require('fs').promises;
const path = require('path');

/**
 * FabricClient - Client for interacting with Hyperledger Fabric using Gateway SDK
 */
class FabricClient {
    constructor(connectionProfile, walletPath) {
        this.connectionProfile = connectionProfile;
        this.walletPath = walletPath;
        this.gateway = null;
        this.network = null;
        this.contract = null;
        this.grpcClient = null;
    }

    /**
     * Connect to the Fabric network
     * @param {string} identity - User identity name
     * @param {string} channelName - Channel name
     * @param {string} chaincodeName - Chaincode name
     */
    async connect(identity, channelName, chaincodeName) {
        try {
            console.log(`Connecting to Fabric network as ${identity}...`);

            // Load identity credentials from wallet
            const credentials = await this.loadIdentity(identity);

            // Create gRPC client
            const peerEndpoint = process.env.PEER_ENDPOINT || 'localhost:7051';
            const peerHostAlias = process.env.PEER_HOST_ALIAS || 'peer0.org1.example.com';
            
            // Load TLS certificate
            const tlsCertPath = process.env.TLS_CERT_PATH;
            const tlsRootCert = await fs.readFile(tlsCertPath);
            const tlsCredentials = grpc.credentials.createSsl(tlsRootCert);

            this.grpcClient = new grpc.Client(peerEndpoint, tlsCredentials, {
                'grpc.ssl_target_name_override': peerHostAlias
            });

            // Connect to gateway
            this.gateway = connect({
                client: this.grpcClient,
                identity: credentials.identity,
                signer: credentials.signer,
                evaluateOptions: () => {
                    return { deadline: Date.now() + 5000 }; // 5 second timeout
                },
                endorseOptions: () => {
                    return { deadline: Date.now() + 15000 }; // 15 second timeout
                },
                submitOptions: () => {
                    return { deadline: Date.now() + 5000 }; // 5 second timeout
                },
                commitStatusOptions: () => {
                    return { deadline: Date.now() + 60000 }; // 1 minute timeout
                }
            });

            // Get network and contract
            this.network = this.gateway.getNetwork(channelName);
            this.contract = this.network.getContract(chaincodeName);

            console.log(`Successfully connected to Fabric network`);
        } catch (error) {
            console.error(`Failed to connect to Fabric network: ${error.message}`);
            throw new Error(`Fabric network unavailable: ${error.message}`);
        }
    }

    /**
     * Load identity credentials from wallet
     * @param {string} identityLabel - Identity label in wallet
     * @returns {Object} Identity and signer
     */
    async loadIdentity(identityLabel) {
        try {
            // Create wallet instance
            const wallet = await Wallets.newFileSystemWallet(this.walletPath);
            
            // Get identity from wallet
            const identity = await wallet.get(identityLabel);
            if (!identity) {
                throw new Error(`Identity "${identityLabel}" not found in wallet`);
            }

            // Extract credentials
            const certificate = Buffer.from(identity.credentials.certificate, 'utf8');
            const privateKeyPem = identity.credentials.privateKey;
            const mspId = identity.mspId;

            // Create identity and signer for Gateway SDK
            const gatewayIdentity = { mspId, credentials: certificate };
            const privateKey = crypto.createPrivateKey(privateKeyPem);
            const signer = signers.newPrivateKeySigner(privateKey);

            return { identity: gatewayIdentity, signer };
        } catch (error) {
            throw new Error(`Failed to load identity: ${error.message}`);
        }
    }

    /**
     * Submit a transaction (write operation)
     * @param {string} functionName - Chaincode function name
     * @param  {...any} args - Function arguments
     * @returns {Promise<string>} Transaction result
     */
    async submitTransaction(functionName, ...args) {
        try {
            if (!this.contract) {
                throw new Error('Not connected to Fabric network');
            }

            console.log(`Submitting transaction: ${functionName}`);
            const result = await this.contract.submitTransaction(functionName, ...args);
            
            // Convert Uint8Array to string properly
            if (result instanceof Uint8Array) {
                return Buffer.from(result).toString('utf8');
            }
            return result.toString('utf8');
        } catch (error) {
            console.error(`Transaction submission failed: ${error.message}`);
            
            // Check for network unavailability
            if (error.message.includes('UNAVAILABLE') || error.message.includes('ECONNREFUSED')) {
                throw new Error('Blockchain network unavailable');
            }
            
            // Re-throw chaincode errors
            throw error;
        }
    }

    /**
     * Evaluate a transaction (read-only query)
     * @param {string} functionName - Chaincode function name
     * @param  {...any} args - Function arguments
     * @returns {Promise<string>} Query result
     */
    async evaluateTransaction(functionName, ...args) {
        try {
            if (!this.contract) {
                throw new Error('Not connected to Fabric network');
            }

            console.log(`Evaluating transaction: ${functionName}`);
            const result = await this.contract.evaluateTransaction(functionName, ...args);
            
            // Convert Uint8Array to string properly
            if (result instanceof Uint8Array) {
                return Buffer.from(result).toString('utf8');
            }
            return result.toString('utf8');
        } catch (error) {
            console.error(`Transaction evaluation failed: ${error.message}`);
            
            // Check for network unavailability
            if (error.message.includes('UNAVAILABLE') || error.message.includes('ECONNREFUSED')) {
                throw new Error('Blockchain network unavailable');
            }
            
            // Re-throw chaincode errors
            throw error;
        }
    }

    /**
     * Disconnect from the Fabric network
     */
    async disconnect() {
        try {
            if (this.gateway) {
                this.gateway.close();
                this.gateway = null;
            }
            if (this.grpcClient) {
                this.grpcClient.close();
                this.grpcClient = null;
            }
            this.network = null;
            this.contract = null;
            console.log('Disconnected from Fabric network');
        } catch (error) {
            console.error(`Error during disconnect: ${error.message}`);
        }
    }
}

module.exports = FabricClient;
