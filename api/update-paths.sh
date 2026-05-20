#!/bin/bash

# Update connection-profile.json with correct paths for your system

USER_HOME="$HOME"
FABRIC_PATH="$USER_HOME/fabric/fabric-samples/test-network"

echo "Updating connection-profile.json with your paths..."
echo "Fabric path: $FABRIC_PATH"

# Backup original
cp connection-profile.json connection-profile.json.backup

# Update paths in connection-profile.json
sed -i.bak "s|../fabric-network|$FABRIC_PATH|g" connection-profile.json

echo "✅ Updated connection-profile.json"
echo "   Backup saved as: connection-profile.json.backup"
