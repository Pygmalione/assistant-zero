# 🚀 Get Started with AssistantZero

Welcome! This guide will help you deploy AssistantZero in less than 5 minutes.

## 📋 What You're Deploying

**AssistantZero** is a production-ready chatbot interface that provides a beautiful UI for your Agent Zero AI assistant.

- **URL**: https://assistantzero.sophitech.pl
- **Platform**: VPS3 with Coolify
- **Technology**: Next.js 15 + React 19 + Assistant-UI
- **Features**: Real-time streaming, mobile responsive, HTTPS enabled

## ⚡ Quick Deploy (3 Minutes)

### Step 1: Navigate to deployment folder

```bash
cd /Users/mariannagagoglewska/.claude/skills/assistantzero-deployment
```

### Step 2: Run deployment script

```bash
./deploy.sh
```

### Step 3: Wait for deployment (3-5 minutes)

The script will automatically:
1. ✅ Build deployment package
2. ✅ Upload to VPS3
3. ✅ Deploy with Docker
4. ✅ Verify health checks
5. ✅ Report status

### Step 4: Access your chatbot

Open in browser: **https://assistantzero.sophitech.pl**

Done! 🎉

## 📖 Documentation Overview

This package includes comprehensive documentation:

| File | Purpose | Read When |
|------|---------|-----------|
| **GET_STARTED.md** | This file - Quick start | Start here |
| **QUICKSTART.md** | 5-minute deployment guide | Alternative methods |
| **README.md** | Complete documentation | Deep dive |
| **COOLIFY_SETUP.md** | Coolify panel guide | Using GUI |
| **DEPLOYMENT_SUMMARY.md** | Package overview | Understanding structure |
| **ARCHITECTURE.md** | System architecture | Technical details |

## 🎯 Choose Your Path

### Path 1: Just Deploy (Fastest)
```bash
./deploy.sh
```
**Time**: 3 minutes
**Best for**: Quick deployment, updates

### Path 2: Understand First
1. Read [DEPLOYMENT_SUMMARY.md](./DEPLOYMENT_SUMMARY.md)
2. Review [ARCHITECTURE.md](./ARCHITECTURE.md)
3. Run `./deploy.sh`

**Time**: 15 minutes
**Best for**: Learning the system

### Path 3: Manual Control
1. Read [QUICKSTART.md](./QUICKSTART.md)
2. Follow manual deployment steps
3. Customize as needed

**Time**: 30 minutes
**Best for**: Custom deployments

### Path 4: Coolify GUI
1. Read [COOLIFY_SETUP.md](./COOLIFY_SETUP.md)
2. Deploy via https://panel.sophitech.pl
3. Monitor in Coolify dashboard

**Time**: 10 minutes
**Best for**: GUI preference, team collaboration

## ✅ Pre-Flight Checklist

Before deploying, verify:

```bash
# 1. VPS3 accessible
ssh marianna@167.235.117.188 'echo "✓ SSH working"'

# 2. Agent Zero running
ssh marianna@167.235.117.188 'docker ps | grep agent-zero-core'

# 3. Networks exist
ssh marianna@167.235.117.188 'docker network ls | grep -E "(coolify|shared)"'

# 4. Coolify running
ssh marianna@167.235.117.188 'docker ps | grep coolify-proxy'
```

All checks passed? Run `./deploy.sh`

## 🔍 Post-Deployment Verification

After deployment, run:

```bash
./verify-deployment.sh
```

This will check:
- ✅ Container running
- ✅ Networks configured
- ✅ Agent Zero connection
- ✅ Health endpoints
- ✅ HTTPS working
- ✅ DNS resolution

All tests should pass (8/8).

## 🛠️ Common Tasks

### View Logs
```bash
ssh marianna@167.235.117.188 'docker logs -f assistantzero'
```

### Restart Container
```bash
ssh marianna@167.235.117.188 'docker restart assistantzero'
```

### Check Health
```bash
curl https://assistantzero.sophitech.pl/api/health
```

### Update Application
```bash
# Make changes locally, then:
./deploy.sh
```

## 🐛 Troubleshooting

### Issue: Deployment failed

**Solution:**
```bash
# Check logs
ssh marianna@167.235.117.188 'docker logs assistantzero --tail 100'

# Verify prerequisites
ssh marianna@167.235.117.188 'docker ps | grep agent-zero-core'
```

### Issue: Can't access via HTTPS

**Solution:**
```bash
# Wait 1-2 minutes for Let's Encrypt
# Check DNS
dig assistantzero.sophitech.pl

# Should return: 167.235.117.188
```

### Issue: Chat not working

**Solution:**
```bash
# Test Agent Zero connection
ssh marianna@167.235.117.188 'docker exec assistantzero ping -c 3 agent-zero-core'

# Check networks
ssh marianna@167.235.117.188 'docker network inspect shared-network'
```

## 📚 File Structure

```
assistantzero-deployment/
├── 📁 app/                    # Next.js application
│   ├── page.tsx              # Main chatbot UI
│   ├── layout.tsx            # Root layout
│   ├── globals.css           # Styling
│   └── api/
│       ├── chat/route.ts     # Chat endpoint
│       └── health/route.ts   # Health check
│
├── 📁 components/            # React components
│   └── assistant-ui/
│       ├── thread.tsx        # Chat thread
│       └── message.tsx       # Message bubbles
│
├── 📁 lib/                   # Utilities
│   ├── agent-zero-runtime.ts # AI integration
│   └── utils.ts              # Helpers
│
├── 📄 Dockerfile             # Container build
├── 📄 docker-compose.yml     # Orchestration
├── 📄 package.json           # Dependencies
├── 📄 next.config.ts         # Next.js config
│
├── 🚀 deploy.sh              # Deployment script
├── 🔍 verify-deployment.sh   # Verification script
│
└── 📚 Documentation/
    ├── GET_STARTED.md        # This file
    ├── QUICKSTART.md         # Quick guide
    ├── README.md             # Full docs
    ├── COOLIFY_SETUP.md      # Coolify guide
    ├── DEPLOYMENT_SUMMARY.md # Overview
    └── ARCHITECTURE.md       # Technical details
```

## 🎨 Customization

### Change App Name
Edit `docker-compose.yml`:
```yaml
environment:
  - NEXT_PUBLIC_APP_NAME=Your Name
```

### Change Theme
Edit `tailwind.config.ts`:
```typescript
colors: {
  primary: 'hsl(221.2 83.2% 53.3%)', // Change this
}
```

### Add Authentication
See [README.md](./README.md) for NextAuth setup

## 📊 What Happens During Deployment

```
┌─────────────────────────────────────────┐
│ 1. Local Build                          │
│    ├─ Create tar.gz archive            │
│    └─ Exclude node_modules, .next      │
│       ⏱️  ~5 seconds                    │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 2. Upload to VPS3                       │
│    └─ SCP to /tmp/                      │
│       ⏱️  ~10 seconds                   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 3. Docker Build                         │
│    ├─ Install dependencies             │
│    ├─ Build Next.js app                │
│    └─ Create production image          │
│       ⏱️  ~3 minutes (first time)       │
│       ⏱️  ~30 seconds (cached)          │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 4. Container Start                      │
│    ├─ Attach to networks               │
│    ├─ Start Node.js server             │
│    └─ Register with Traefik            │
│       ⏱️  ~15 seconds                   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 5. Health Checks                        │
│    ├─ Container health                 │
│    ├─ Agent Zero connection            │
│    └─ HTTPS endpoint                   │
│       ⏱️  ~10 seconds                   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 6. Ready!                               │
│    ✅ https://assistantzero.sophitech.pl │
└─────────────────────────────────────────┘

Total Time: ~3-5 minutes
```

## 🎓 Learning Path

### Beginner
1. Run `./deploy.sh`
2. Open https://assistantzero.sophitech.pl
3. Try chatting with the assistant
4. Check [DEPLOYMENT_SUMMARY.md](./DEPLOYMENT_SUMMARY.md)

### Intermediate
1. Read [README.md](./README.md)
2. Review [ARCHITECTURE.md](./ARCHITECTURE.md)
3. Customize environment variables
4. Modify UI components

### Advanced
1. Study the source code
2. Customize the runtime integration
3. Add new features
4. Contribute improvements

## 🔗 Quick Links

- **Application**: https://assistantzero.sophitech.pl
- **Health Check**: https://assistantzero.sophitech.pl/api/health
- **Coolify Panel**: https://panel.sophitech.pl
- **VPS3 SSH**: `ssh marianna@167.235.117.188`

## 💡 Tips

1. **First deployment**: Takes 3-5 minutes (Docker build)
2. **Subsequent deployments**: ~1 minute (cached layers)
3. **SSL certificate**: Waits 1-2 minutes after first deploy
4. **Logs are your friend**: Always check `docker logs assistantzero`
5. **Verify script**: Run `./verify-deployment.sh` to check all systems

## 🎯 Next Steps

1. **Deploy Now**: Run `./deploy.sh`
2. **Verify**: Run `./verify-deployment.sh`
3. **Test**: Open https://assistantzero.sophitech.pl
4. **Learn**: Read [README.md](./README.md)
5. **Customize**: Edit environment variables
6. **Monitor**: Check Coolify panel

## 📞 Need Help?

- **Documentation**: Check README.md, QUICKSTART.md, COOLIFY_SETUP.md
- **Logs**: `ssh marianna@167.235.117.188 'docker logs assistantzero'`
- **Health**: `curl https://assistantzero.sophitech.pl/api/health`
- **Verification**: `./verify-deployment.sh`

---

## Ready to Deploy?

Run this command now:

```bash
./deploy.sh
```

**Expected output:**
```
═══════════════════════════════════════════════════
  AssistantZero - Deployment to VPS3 Coolify
═══════════════════════════════════════════════════

[1/6] Creating deployment archive...
✓ Archive created: assistantzero.tar.gz
[2/6] Uploading to VPS3...
✓ Upload complete
[3/6] Extracting on VPS3...
✓ Extracted to /tmp/assistantzero-deploy
[4/6] Building and deploying containers...
✓ Deployment complete
[5/6] Verifying deployment...
✓ Container is running: Up 5 seconds (healthy)
[6/6] Testing health endpoint...
✓ Health check passed: healthy

═══════════════════════════════════════════════════
  Deployment Complete!
═══════════════════════════════════════════════════

📱 Application URL: https://assistantzero.sophitech.pl
```

Go ahead - deploy now! 🚀

---

**Last Updated**: 2025-10-22
**Package Version**: 1.0.0
**Status**: Production Ready ✅
