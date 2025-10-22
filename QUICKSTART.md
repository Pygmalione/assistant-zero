# AssistantZero - Quick Start Guide

Get AssistantZero running in 5 minutes on VPS3 with Coolify.

## Prerequisites

✅ VPS3 access: `ssh marianna@167.235.117.188`
✅ Coolify running on VPS3
✅ Agent Zero running on Docker `shared-network`
✅ DNS configured for `assistantzero.sophitech.pl`

## Option 1: Automated Deployment (Recommended)

```bash
# From this directory
./deploy.sh
```

That's it! The script will:
1. Build deployment archive
2. Upload to VPS3
3. Deploy with Docker Compose
4. Verify health checks
5. Report deployment status

**Time:** ~3-5 minutes

## Option 2: Manual Deployment

### Step 1: Upload to VPS3

```bash
# Create archive
tar -czf assistantzero.tar.gz \
    --exclude=node_modules \
    --exclude=.next \
    --exclude=.git \
    .

# Upload
scp assistantzero.tar.gz marianna@167.235.117.188:/tmp/
```

### Step 2: Deploy on VPS3

```bash
# SSH to VPS3
ssh marianna@167.235.117.188

# Extract and deploy
mkdir -p /tmp/assistantzero-deploy
tar -xzf /tmp/assistantzero.tar.gz -C /tmp/assistantzero-deploy
cd /tmp/assistantzero-deploy
docker-compose up -d --build
```

### Step 3: Verify

```bash
# Check container
docker ps | grep assistantzero

# Check logs
docker logs -f assistantzero

# Test health
curl http://localhost:3000/api/health
```

**Time:** ~5 minutes

## Option 3: Coolify Panel (GUI)

See [COOLIFY_SETUP.md](./COOLIFY_SETUP.md) for detailed steps.

**Time:** ~10 minutes (first time)

## Verification Checklist

After deployment, verify:

### 1. Container Running
```bash
ssh marianna@167.235.117.188 'docker ps | grep assistantzero'
```
✅ Should show "Up" status

### 2. Health Check
```bash
curl https://assistantzero.sophitech.pl/api/health
```
✅ Should return `{"status":"healthy",...}`

### 3. Agent Zero Connection
```bash
ssh marianna@167.235.117.188 'docker exec assistantzero wget -qO- http://agent-zero-core:80/'
```
✅ Should return HTML (not error)

### 4. HTTPS Working
```bash
curl -I https://assistantzero.sophitech.pl
```
✅ Should return `200 OK` or `3xx` redirect

### 5. Web Interface
Open in browser: https://assistantzero.sophitech.pl
✅ Should show AssistantZero chatbot interface

## Troubleshooting

### Container not starting?

```bash
# Check logs
ssh marianna@167.235.117.188 'docker logs assistantzero --tail 100'

# Check networks
ssh marianna@167.235.117.188 'docker network ls'

# Verify agent-zero is running
ssh marianna@167.235.117.188 'docker ps | grep agent-zero-core'
```

### Can't access via domain?

```bash
# Check DNS
dig assistantzero.sophitech.pl

# Check Traefik routing
ssh marianna@167.235.117.188 'docker logs coolify-proxy | grep assistantzero'

# Verify Traefik labels
ssh marianna@167.235.117.188 'docker inspect assistantzero | grep traefik'
```

### Agent Zero connection failing?

```bash
# Ping agent-zero from container
ssh marianna@167.235.117.188 'docker exec assistantzero ping -c 3 agent-zero-core'

# Check shared-network
ssh marianna@167.235.117.188 'docker network inspect shared-network'
```

## Next Steps

1. **Customize Branding**: Edit environment variables in `docker-compose.yml`
2. **Add Authentication**: See README.md for NextAuth setup
3. **Monitor**: Check Coolify panel at https://panel.sophitech.pl
4. **Update**: Run `./deploy.sh` again to deploy changes

## Useful Commands

```bash
# View live logs
ssh marianna@167.235.117.188 'docker logs -f assistantzero'

# Restart container
ssh marianna@167.235.117.188 'docker restart assistantzero'

# Stop container
ssh marianna@167.235.117.188 'docker-compose -f /tmp/assistantzero-deploy/docker-compose.yml down'

# Check resource usage
ssh marianna@167.235.117.188 'docker stats assistantzero --no-stream'
```

## Support

- 📚 Full Documentation: [README.md](./README.md)
- 🐳 Coolify Setup: [COOLIFY_SETUP.md](./COOLIFY_SETUP.md)
- 🔧 VPS3 Access: `ssh marianna@167.235.117.188`
- 🌐 Coolify Panel: https://panel.sophitech.pl

---

**Ready to deploy?** Run `./deploy.sh` now!
