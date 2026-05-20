# How to Run the Medicine Supply Chain System

## 🚀 Three Ways to Run This Project

Choose the method that works best for you:

---

## Option 1: Quick Start (Recommended for First Time)

**Best for**: Getting up and running quickly with minimal steps

1. **Install dependencies**:
   ```bash
   ./scripts/install-dependencies.sh
   ```

2. **Start Fabric network**:
   ```bash
   cd ~/fabric/fabric-samples/test-network
   ./network.sh up createChannel -c mychannel -ca
   ```

3. **Deploy chaincode** (see SETUP_GUIDE.md Step 3 for detailed commands)

4. **Setup API**:
   ```bash
   cd api
   cp .env.example .env
   # Edit .env with your paths
   node enrollAdmin.js
   node registerUser.js
   ```

5. **Start services** (in separate terminals):
   ```bash
   # Terminal 1
   cd api && npm start
   
   # Terminal 2
   cd frontend && npm start
   ```

6. **Open browser**: http://localhost:3001

📖 **Full details**: See [QUICK_START.md](QUICK_START.md)

---

## Option 2: Automated Start (After Initial Setup)

**Best for**: After you've done the initial setup once

```bash
# Start everything
./scripts/start-all.sh

# Stop everything
./scripts/stop-all.sh
```

**Prerequisites**: 
- Fabric network must be running
- Chaincode must be deployed
- Identities must be enrolled (done once)

---

## Option 3: Manual Step-by-Step

**Best for**: Understanding each component and troubleshooting

Follow the comprehensive guide: [SETUP_GUIDE.md](SETUP_GUIDE.md)

This includes:
- ✅ Prerequisites installation
- ✅ Fabric network setup
- ✅ Chaincode deployment (detailed)
- ✅ API configuration
- ✅ Identity enrollment
- ✅ Testing instructions
- ✅ Troubleshooting guide

---

## 📋 Prerequisites Checklist

Before running, ensure you have:

- [ ] **Node.js 18+** installed
  ```bash
  node --version  # Should show v18.x.x or higher
  ```

- [ ] **Docker Desktop** running
  ```bash
  docker ps  # Should show running containers
  ```

- [ ] **Hyperledger Fabric 2.5+** installed
  ```bash
  peer version  # Should show version 2.5.x
  ```

- [ ] **Project dependencies** installed
  ```bash
  ls chaincode/node_modules api/node_modules frontend/node_modules
  ```

**Don't have these?** See [SETUP_GUIDE.md](SETUP_GUIDE.md) Section "Prerequisites Installation"

---

## 🎯 What You'll See When Running

### API Server (Terminal 1)
```
Medicine Supply Chain API server running on http://0.0.0.0:3000
Health check available at http://0.0.0.0:3000/health
```

### Frontend (Terminal 2)
```
Compiled successfully!

You can now view medicine-supply-chain-frontend in the browser.

  Local:            http://localhost:3001
  On Your Network:  http://192.168.1.x:3001
```

### Browser (http://localhost:3001)
You'll see:
- 🏥 **Header**: "Medicine Supply Chain"
- 📝 **Form**: Register new medicine batches
- 🔍 **Search**: Query batch history
- 📊 **Timeline**: View transaction history

---

## 🧪 Quick Test

Once everything is running:

### Test 1: Health Check
```bash
curl http://localhost:3000/health
```
Expected: `{"status":"healthy",...}`

### Test 2: Create Batch via API
```bash
curl -X POST http://localhost:3000/add-medicine \
  -H "Content-Type: application/json" \
  -d '{
    "batchId": "TEST001",
    "name": "Test Medicine",
    "manufacturer": "Test Pharma",
    "mfgDate": "2024-01-01",
    "expDate": "2026-01-01",
    "owner": "TestOwner"
  }'
```

### Test 3: Query History
```bash
curl http://localhost:3000/history/TEST001
```

### Test 4: Use Frontend
1. Open http://localhost:3001
2. Fill the form with test data
3. Click "Create Batch"
4. Search for the batch ID
5. View the transaction timeline

---

## 🛑 How to Stop

### Stop Services
```bash
# Option 1: Ctrl+C in each terminal

# Option 2: Use stop script
./scripts/stop-all.sh

# Option 3: Kill by port
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

### Stop Fabric Network
```bash
cd ~/fabric/fabric-samples/test-network
./network.sh down
```

---

## ❓ Common Issues

### Issue: "Cannot find module"
**Solution**: Install dependencies
```bash
./scripts/install-dependencies.sh
```

### Issue: "Blockchain network unavailable"
**Solution**: Start Fabric network
```bash
cd ~/fabric/fabric-samples/test-network
./network.sh up createChannel -c mychannel -ca
```

### Issue: "Failed to enroll admin"
**Solution**: Check Fabric CA is running
```bash
docker ps | grep ca_org1
docker logs ca_org1
```

### Issue: "Port 3000 already in use"
**Solution**: Kill the process
```bash
lsof -ti:3000 | xargs kill -9
```

---

## 📚 Documentation

- **Quick Start**: [QUICK_START.md](QUICK_START.md) - Fast setup guide
- **Complete Setup**: [SETUP_GUIDE.md](SETUP_GUIDE.md) - Detailed instructions
- **Main README**: [README.md](README.md) - Project overview
- **Design Doc**: `.kiro/specs/medicine-supply-chain/design.md` - Architecture
- **Requirements**: `.kiro/specs/medicine-supply-chain/requirements.md` - Specifications

---

## 🎓 Learning Path

1. **First Time**: Follow [QUICK_START.md](QUICK_START.md)
2. **Understanding**: Read [SETUP_GUIDE.md](SETUP_GUIDE.md)
3. **Development**: Explore code in `chaincode/`, `api/`, `frontend/`
4. **Testing**: Run `npm test` in each directory
5. **Customization**: Modify components and redeploy

---

## 💡 Tips

- **Keep terminals organized**: Use separate terminal windows/tabs for API and Frontend
- **Check logs**: Use `docker logs <container>` to debug Fabric issues
- **Test incrementally**: Test each component (chaincode → API → frontend) separately
- **Use sample data**: The chaincode includes 3 sample batches (BATCH001, BATCH002, BATCH003)

---

## 🆘 Need Help?

1. Check the troubleshooting section in [SETUP_GUIDE.md](SETUP_GUIDE.md)
2. Review Fabric logs: `docker logs peer0.org1.example.com`
3. Check API logs in the terminal
4. Verify all prerequisites are installed
5. Ensure all paths in `.env` and `connection-profile.json` are correct

---

**Ready to start?** Choose your option above and let's go! 🚀
