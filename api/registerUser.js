'use strict';

const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

async function registerUser(username) {
    try {
        console.log('============= START: Register User ===========');

        const userId = username || process.env.USER_ID || 'appUser';
        console.log(`Registering user: ${userId}`);

        // Load connection profile
        const ccpPath = path.resolve(__dirname, 'connection-profile.json');
        const ccpJSON = await fs.readFile(ccpPath, 'utf8');
        const ccp = JSON.parse(ccpJSON);

        // Get CA info
        const caInfo = ccp.certificateAuthorities['ca.org1.example.com'];
        const caTLSCACerts = await fs.readFile(path.resolve(__dirname, caInfo.tlsCACerts.path));
        const ca = new FabricCAServices(
            caInfo.url,
            { trustedRoots: caTLSCACerts, verify: false },
            caInfo.caName
        );

        // Create wallet
        const walletPath = path.join(__dirname, process.env.WALLET_PATH || 'wallet');
        const wallet = await Wallets.newFileSystemWallet(walletPath);

        // Check if user already exists
        const userIdentity = await wallet.get(userId);
        if (userIdentity) {
            console.log(`User identity "${userId}" already exists in wallet`);
            return;
        }

        // Check if admin exists
        const adminIdentity = await wallet.get('admin');
        if (!adminIdentity) {
            console.error('Admin identity not found. Please run enrollAdmin.js first.');
            process.exit(1);
        }

        // Build admin user object for registrar
        const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
        const adminUser = await provider.getUserContext(adminIdentity, 'admin');

        // Register the user
        let secret;
        try {
            console.log(`Registering user "${userId}" with CA...`);
            secret = await ca.register(
                {
                    enrollmentID: userId,
                    role: 'client',
                    affiliation: 'org1.department1'
                },
                adminUser
            );
        } catch (error) {
            if (error.message.includes('is already registered')) {
                console.log(`User "${userId}" is already registered with CA. Attempting to enroll with default password...`);
                // Try common default passwords
                const defaultPasswords = ['appUserpw', 'userpw', 'password'];
                let enrolled = false;
                
                for (const pwd of defaultPasswords) {
                    try {
                        console.log(`Trying to enroll with password: ${pwd}`);
                        const enrollment = await ca.enroll({
                            enrollmentID: userId,
                            enrollmentSecret: pwd
                        });
                        
                        // Create identity
                        const x509Identity = {
                            credentials: {
                                certificate: enrollment.certificate,
                                privateKey: enrollment.key.toBytes()
                            },
                            mspId: 'Org1MSP',
                            type: 'X.509'
                        };

                        // Store in wallet
                        await wallet.put(userId, x509Identity);
                        console.log(`Successfully enrolled user "${userId}" and stored credentials in wallet`);
                        console.log('============= END: Register User ===========');
                        enrolled = true;
                        return;
                    } catch (enrollError) {
                        console.log(`Failed with password ${pwd}: ${enrollError.message}`);
                    }
                }
                
                if (!enrolled) {
                    throw new Error(`User is already registered but could not enroll with default passwords. You may need to re-register with a new username or reset the CA.`);
                }
            } else {
                throw error;
            }
        }

        // Enroll the user (only if registration succeeded)
        console.log(`Enrolling user "${userId}"...`);
        const enrollment = await ca.enroll({
            enrollmentID: userId,
            enrollmentSecret: secret
        });

        // Create identity
        const x509Identity = {
            credentials: {
                certificate: enrollment.certificate,
                privateKey: enrollment.key.toBytes()
            },
            mspId: 'Org1MSP',
            type: 'X.509'
        };

        // Store in wallet
        await wallet.put(userId, x509Identity);

        console.log(`Successfully registered and enrolled user "${userId}" and stored credentials in wallet`);
        console.log('============= END: Register User ===========');
    } catch (error) {
        console.error(`Failed to register user: ${error.message}`);
        if (error.message.includes('ECONNREFUSED')) {
            console.error('Error: Cannot connect to Certificate Authority. Make sure the Fabric network is running.');
        }
        process.exit(1);
    }
}

if (require.main === module) {
    const username = process.argv[2];
    registerUser(username);
}

module.exports = registerUser;
