#!/bin/bash
# AssistantZero - One-Command Deployment Script for VPS3 Coolify

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
VPS_HOST="marianna@167.235.117.188"
DEPLOY_DIR="/tmp/assistantzero-deploy"
ARCHIVE_NAME="assistantzero.tar.gz"

echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  AssistantZero - Deployment to VPS3 Coolify${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo ""

# Step 1: Build archive
echo -e "${YELLOW}[1/6]${NC} Creating deployment archive..."
tar -czf "$ARCHIVE_NAME" \
    --exclude=node_modules \
    --exclude=.next \
    --exclude=.git \
    --exclude=*.tar.gz \
    .
echo -e "${GREEN}✓${NC} Archive created: $ARCHIVE_NAME"

# Step 2: Upload to VPS3
echo -e "${YELLOW}[2/6]${NC} Uploading to VPS3..."
scp "$ARCHIVE_NAME" "$VPS_HOST:/tmp/"
echo -e "${GREEN}✓${NC} Upload complete"

# Step 3: Extract on VPS3
echo -e "${YELLOW}[3/6]${NC} Extracting on VPS3..."
ssh "$VPS_HOST" "mkdir -p $DEPLOY_DIR && tar -xzf /tmp/$ARCHIVE_NAME -C $DEPLOY_DIR"
echo -e "${GREEN}✓${NC} Extracted to $DEPLOY_DIR"

# Step 4: Build and deploy
echo -e "${YELLOW}[4/6]${NC} Building and deploying containers..."
ssh "$VPS_HOST" "cd $DEPLOY_DIR && docker-compose down || true && docker-compose up -d --build"
echo -e "${GREEN}✓${NC} Deployment complete"

# Step 5: Verify deployment
echo -e "${YELLOW}[5/6]${NC} Verifying deployment..."
sleep 5

# Check container status
CONTAINER_STATUS=$(ssh "$VPS_HOST" "docker ps --filter name=assistantzero --format '{{.Status}}'")
if [[ $CONTAINER_STATUS == *"Up"* ]]; then
    echo -e "${GREEN}✓${NC} Container is running: $CONTAINER_STATUS"
else
    echo -e "${RED}✗${NC} Container is not running properly"
    echo -e "${YELLOW}Showing logs:${NC}"
    ssh "$VPS_HOST" "docker logs assistantzero --tail 50"
    exit 1
fi

# Check health endpoint
echo -e "${YELLOW}[6/6]${NC} Testing health endpoint..."
sleep 10
HEALTH_STATUS=$(ssh "$VPS_HOST" "curl -s http://localhost:3000/api/health | jq -r '.status' 2>/dev/null || echo 'error'")
if [[ $HEALTH_STATUS == "healthy" ]] || [[ $HEALTH_STATUS == "degraded" ]]; then
    echo -e "${GREEN}✓${NC} Health check passed: $HEALTH_STATUS"
else
    echo -e "${YELLOW}⚠${NC} Health check returned: $HEALTH_STATUS (may need time to start)"
fi

# Cleanup local archive
rm -f "$ARCHIVE_NAME"

echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Deployment Complete!${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo ""
echo -e "📱 Application URL: ${GREEN}https://assistantzero.sophitech.pl${NC}"
echo -e "🔍 Health Check:    ${GREEN}https://assistantzero.sophitech.pl/api/health${NC}"
echo -e "📊 View Logs:       ${YELLOW}ssh $VPS_HOST 'docker logs -f assistantzero'${NC}"
echo -e "🔄 Restart:         ${YELLOW}ssh $VPS_HOST 'docker restart assistantzero'${NC}"
echo ""
echo -e "${YELLOW}Note:${NC} If using Coolify, the container may be managed by Coolify."
echo -e "      Visit https://panel.sophitech.pl for centralized management."
echo ""
