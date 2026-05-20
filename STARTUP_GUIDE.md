# 🚀 Medicine Supply Chain - Startup Guide

## Why Multiple Steps Are Needed

The Medicine Supply Chain project consists of **3 main components** that need to run together:

1. **🐳 Hyperledger Fabric Network** (Docker containers)
2. **🔧 API Server** (Node.js backend on port 3001)
3. **🌐 Frontend** (React app on port 3000)

### The Challenge:
- **Docker containers stop** when you restart your computer
- **Node.js processes terminate** when you close terminals
- **All 3 components must be running** for the app to work

---

## ✅ NEW: One-Command Startup (Recommended)

I've created a **complete startup script** that handles everything:

```bash
./start-project.sh
```

This script will:
- ✅ Check Docker is running
- ✅ Start all Fabric containers
- ✅ Start API server in background
- ✅ Start frontend in background
- ✅ Wait for everything to be ready
- ✅ Show you the URLs to access

### To Stop Everything:
```bash
./stop-project.sh
```

---

## 🔧 Manual Steps (If Needed)

If the automated script doesn't work, here's what each step does:

### Step 1: Start Docker Containers
```bash
docker start $(docker ps -a -q)
```
**Why needed:** Restarts the Hyperledger Fabric blockchain network

### Step 2: Start API Server
```bash
cd /Users/khushikurmude/Desktop/pharmachain-project/api
npm start
```
**Why needed:** Starts the backend server that connects to the blockchain

### Step 3: Start Frontend (New Terminal)
```bash
cd /Users/khushikurmude/Desktop/pharmachain-project/frontend
npm start
```
**Why needed:** Starts the React web application

---

## 🎯 Quick Status Check

Run these commands to check if everything is working:

```bash
# Check Docker containers
docker ps | grep -E "(peer|orderer|ca)"

# Check API health
curl http://localhost:3001/health

# Check frontend (should open in browser)
open http://localhost:3000
```

---

## 🛠️ Troubleshooting

### Problem: "Docker containers not found"
**Solution:** You need to set up the Fabric network first:
```bash
cd ~/fabric/fabric-samples/test-network
./network.sh up createChannel -c mychannel -ca
```

### Problem: "Port already in use"
**Solution:** Kill existing processes:
```bash
lsof -ti:3000 | xargs kill -9  # Kill frontend
lsof -ti:3001 | xargs kill -9  # Kill API
```

### Problem: "Cannot connect to blockchain"
**Solution:** Restart Fabric network:
```bash
docker restart $(docker ps -q)
```

---

## 📁 Alternative Scripts

The project includes several startup options:

| Script | Purpose | When to Use |
|--------|---------|-------------|
| `./start-project.sh` | **Complete startup** | ✅ **Recommended** - Use this! |
| `./scripts/start-all.sh` | Original script | If you prefer the old method |
| Manual steps | Step-by-step | For troubleshooting |

---

## 🎉 What You'll See When Running

### Terminal Output:
```
🚀 Starting Medicine Supply Chain Project
✅ Docker is running
✅ Fabric network containers started
✅ API server started (PID: 12345)
✅ Frontend started (PID: 12346)
✅ Medicine Supply Chain Project Started!

🌐 Frontend:     http://localhost:3000
🔧 API Server:   http://localhost:3001
```

### In Your Browser:
- **Frontend**: http://localhost:3000 - The main application
- **API Health**: http://localhost:3001/health - Backend status

---

## 💡 Pro Tips

1. **Bookmark the URLs**: Save http://localhost:3000 in your browser
2. **Use the automated script**: `./start-project.sh` handles everything
3. **Check logs**: If something fails, check `api.log` and `frontend.log`
4. **Keep Docker running**: Don't quit Docker Desktop while using the app

---

## 🔄 Development Workflow

For daily development:

```bash
# Morning startup
./start-project.sh

# Work on your code...

# Evening shutdown
./stop-project.sh
```

That's it! No more manual steps needed. 🎉