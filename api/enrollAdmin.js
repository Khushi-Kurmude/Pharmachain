'use strict';

const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

async function enrollAdmin() {
    try {
        console.log('============= START: Enroll Admin ===========');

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

        // Check if admin already exists
        const identity = await wallet.get('admin');
        if (identity) {
            console.log('Admin identity already exists in wallet');
            return;
        }

        // Enroll admin
        console.log('Enrolling admin user...');
        const enrollment = await ca.enroll({
            enrollmentID: 'admin',
            enrollmentSecret: 'adminpw'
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
        await wallet.put('admin', x509Identity);

        console.log('Successfully enrolled admin user and stored credentials in wallet');
        console.log('============= END: Enroll Admin ===========');
    } catch (error) {
        console.error(`Failed to enroll admin user: ${error.message}`);
        if (error.message.includes('ECONNREFUSED')) {
            console.error('Error: Cannot connect to Certificate Authority. Make sure the Fabric network is running.');
        }
        process.exit(1);
    }
}

if (require.main === module) {
    enrollAdmin();
}

module.exports = enrollAdmin;
