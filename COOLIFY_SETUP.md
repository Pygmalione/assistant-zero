# Coolify Setup Guide for AssistantZero

This guide walks you through deploying AssistantZero via Coolify panel on VPS3.

## Quick Setup (Coolify Panel)

### 1. Access Coolify Panel

- URL: https://panel.sophitech.pl
- Login with your credentials

### 2. Create New Application

1. Click **"+ New"** → **"Application"**
2. Choose **"Docker Compose"**
3. Name: `assistantzero`
4. Project: Select existing or create new

### 3. Configure Docker Compose

Paste the following docker-compose configuration:

```yaml
version: '3.8'

services:
  assistantzero:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: assistantzero
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - PORT=3000
      - NEXT_PUBLIC_APP_NAME=AssistantZero
      - NEXT_PUBLIC_APP_DESCRIPTION=AI Assistant powered by Agent Zero
      - AGENT_ZERO_API_URL=http://agent-zero-core:80
      - NEXT_PUBLIC_API_ENDPOINT=/api/chat
      - NEXT_PUBLIC_ENABLE_FILE_UPLOAD=true
      - NEXT_PUBLIC_ENABLE_STREAMING=true
      - NEXT_PUBLIC_MAX_FILE_SIZE=10485760
      - NEXT_TELEMETRY_DISABLED=1
    networks:
      - coolify
      - shared-network
    labels:
      - "coolify.managed=true"
      - "traefik.enable=true"
      - "traefik.http.routers.assistantzero.rule=Host(`assistantzero.sophitech.pl`)"
      - "traefik.http.routers.assistantzero.entrypoints=websecure"
      - "traefik.http.routers.assistantzero.tls=true"
      - "traefik.http.routers.assistantzero.tls.certresolver=letsencrypt"
      - "traefik.http.services.assistantzero.loadbalancer.server.port=3000"

networks:
  coolify:
    external: true
  shared-network:
    external: true
```

### 4. Upload Source Files

**Option A: Git Repository (Recommended)**

1. Push your code to a Git repository (GitHub, GitLab, etc.)
2. In Coolify: **Source** → **Git Repository**
3. Paste repository URL
4. Select branch (e.g., `main`)
5. Set build path: `/`

**Option B: Direct Upload**

1. In Coolify: **Source** → **Upload**
2. Upload the deployment archive
3. Set build context: `/`

### 5. Configure Domain

1. **Domains** section → Add domain
2. Enter: `assistantzero.sophitech.pl`
3. Enable **HTTPS** (Let's Encrypt auto-configured)
4. Save

### 6. Network Configuration

1. **Networks** section
2. Ensure both networks are attached:
   - `coolify` (for Traefik routing)
   - `shared-network` (for Agent Zero connection)

### 7. Deploy

1. Click **"Deploy"** button
2. Monitor build logs in real-time
3. Wait for deployment to complete (3-5 minutes)

### 8. Verify Deployment

- **Container Status**: Should show "Running" with green indicator
- **Health Check**: Visit `https://assistantzero.sophitech.pl/api/health`
- **Application**: Visit `https://assistantzero.sophitech.pl`

## Environment Variables (Advanced)

For production deployment, configure these in Coolify's **Environment Variables** section:

### Required Variables

```bash
NODE_ENV=production
PORT=3000
AGENT_ZERO_API_URL=http://agent-zero-core:80
```

### Optional Variables

```bash
# Application Branding
NEXT_PUBLIC_APP_NAME=AssistantZero
NEXT_PUBLIC_APP_DESCRIPTION=AI Assistant powered by Agent Zero

# Features
NEXT_PUBLIC_ENABLE_FILE_UPLOAD=true
NEXT_PUBLIC_ENABLE_STREAMING=true
NEXT_PUBLIC_MAX_FILE_SIZE=10485760

# Authentication (if enabled)
NEXTAUTH_URL=https://assistantzero.sophitech.pl
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>

# Telemetry
NEXT_TELEMETRY_DISABLED=1
```

## Post-Deployment Checks

### 1. Container Logs

In Coolify panel:
- Navigate to **Logs** tab
- Monitor for errors
- Check for successful startup messages

### 2. Test Agent Zero Connection

```bash
# SSH to VPS3
ssh marianna@167.235.117.188

# Test from container
docker exec assistantzero wget -qO- http://agent-zero-core:80/
```

### 3. Test Traefik Routing

```bash
# Check if domain resolves
curl -I https://assistantzero.sophitech.pl

# Should return 200 OK or 3xx redirect
```

### 4. Health Endpoint

```bash
curl https://assistantzero.sophitech.pl/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2025-10-22T...",
  "services": {
    "agentZero": {
      "url": "http://agent-zero-core:80",
      "status": "up"
    }
  }
}
```

## Troubleshooting

### Issue: Container keeps restarting

**Solution:**
1. Check logs in Coolify panel
2. Verify all environment variables are set
3. Ensure networks exist:
   ```bash
   ssh marianna@167.235.117.188 'docker network ls'
   ```

### Issue: 502 Bad Gateway

**Solution:**
1. Verify container is running: `docker ps | grep assistantzero`
2. Check Traefik labels are correct
3. Restart Traefik proxy:
   ```bash
   docker restart coolify-proxy
   ```

### Issue: Can't connect to Agent Zero

**Solution:**
1. Verify Agent Zero is running:
   ```bash
   docker ps | grep agent-zero-core
   ```
2. Check both containers are on `shared-network`:
   ```bash
   docker network inspect shared-network
   ```
3. Test connectivity:
   ```bash
   docker exec assistantzero ping -c 3 agent-zero-core
   ```

### Issue: SSL Certificate errors

**Solution:**
1. Wait 1-2 minutes for Let's Encrypt to provision
2. Check Traefik logs: `docker logs coolify-proxy`
3. Verify DNS points to VPS3: `dig assistantzero.sophitech.pl`

## Updating the Application

### Method 1: Git-based (Recommended)

1. Push changes to Git repository
2. In Coolify panel → Click **"Redeploy"**
3. Monitor build logs

### Method 2: Manual Upload

1. Create new deployment archive
2. Upload to Coolify
3. Click **"Redeploy"**

## Rollback

If deployment fails:

1. In Coolify panel → **Deployments** tab
2. Select previous successful deployment
3. Click **"Redeploy"**

## Monitoring

### Resource Usage

In Coolify panel → **Resources** tab:
- CPU usage
- Memory usage
- Network I/O

### Logs

In Coolify panel → **Logs** tab:
- Real-time streaming
- Search and filter
- Download logs

### Alerts (Configure in Coolify)

1. **Deployments** → **Settings** → **Notifications**
2. Configure Discord/Slack/Email alerts
3. Get notified on:
   - Deployment failures
   - Container restarts
   - Health check failures

## Performance Optimization

### 1. Enable Compression

Already configured in Traefik labels:
```yaml
traefik.http.middlewares.assistantzero-compress.compress=true
```

### 2. Resource Limits

Add to docker-compose:
```yaml
services:
  assistantzero:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 512M
```

### 3. Health Check Tuning

Adjust intervals in docker-compose:
```yaml
healthcheck:
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 40s
```

## Backup and Restore

### Backup Configuration

```bash
# SSH to VPS3
ssh marianna@167.235.117.188

# Backup docker-compose and env
cd /data/coolify/services/<uuid>/
tar -czf assistantzero-backup-$(date +%Y%m%d).tar.gz docker-compose.yml .env
```

### Restore

1. Upload backup to Coolify
2. Extract configuration
3. Redeploy

## Support

- **Coolify Docs**: https://coolify.io/docs
- **VPS3 Access**: `ssh marianna@167.235.117.188`
- **Coolify Panel**: https://panel.sophitech.pl

---

**Last Updated**: 2025-10-22
