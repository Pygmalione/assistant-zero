#!/bin/bash
# AssistantZero - Deployment Verification Script

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

VPS_HOST="marianna@167.235.117.188"
DOMAIN="assistantzero.sophitech.pl"

echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo -e "${BLUE}  AssistantZero - Deployment Verification${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo ""

# Function to check status
check_status() {
    local test_name=$1
    local command=$2
    local expected=$3

    echo -ne "${YELLOW}[TEST]${NC} $test_name... "

    if eval "$command" | grep -q "$expected"; then
        echo -e "${GREEN}✓ PASS${NC}"
        return 0
    else
        echo -e "${RED}✗ FAIL${NC}"
        return 1
    fi
}

PASSED=0
FAILED=0

# Test 1: Container Running
echo -e "${YELLOW}[1/8]${NC} Container Status"
if ssh "$VPS_HOST" "docker ps --filter name=assistantzero --format '{{.Status}}'" | grep -q "Up"; then
    STATUS=$(ssh "$VPS_HOST" "docker ps --filter name=assistantzero --format '{{.Status}}'")
    echo -e "      ${GREEN}✓${NC} Container is running: $STATUS"
    ((PASSED++))
else
    echo -e "      ${RED}✗${NC} Container is not running"
    ((FAILED++))
fi

# Test 2: Networks
echo -e "${YELLOW}[2/8]${NC} Network Configuration"
NETWORKS=$(ssh "$VPS_HOST" "docker inspect assistantzero 2>/dev/null | jq -r '.[0].NetworkSettings.Networks | keys[]' 2>/dev/null || echo ''")
if echo "$NETWORKS" | grep -q "coolify" && echo "$NETWORKS" | grep -q "shared-network"; then
    echo -e "      ${GREEN}✓${NC} Connected to: coolify, shared-network"
    ((PASSED++))
else
    echo -e "      ${RED}✗${NC} Missing required networks"
    echo -e "      Found: $NETWORKS"
    ((FAILED++))
fi

# Test 3: Agent Zero Connectivity
echo -e "${YELLOW}[3/8]${NC} Agent Zero Connection"
if ssh "$VPS_HOST" "docker exec assistantzero wget -qO- http://agent-zero-core:80/ 2>/dev/null" | grep -q "html\|Redirect"; then
    echo -e "      ${GREEN}✓${NC} Can reach Agent Zero API"
    ((PASSED++))
else
    echo -e "      ${RED}✗${NC} Cannot reach Agent Zero"
    ((FAILED++))
fi

# Test 4: Container Health
echo -e "${YELLOW}[4/8]${NC} Container Health"
HEALTH=$(ssh "$VPS_HOST" "docker inspect --format='{{.State.Health.Status}}' assistantzero 2>/dev/null || echo 'no-healthcheck'")
if [[ "$HEALTH" == "healthy" ]] || [[ "$HEALTH" == "no-healthcheck" ]]; then
    echo -e "      ${GREEN}✓${NC} Health status: $HEALTH"
    ((PASSED++))
else
    echo -e "      ${RED}✗${NC} Health status: $HEALTH"
    ((FAILED++))
fi

# Test 5: Local Health Endpoint
echo -e "${YELLOW}[5/8]${NC} Application Health Endpoint"
if ssh "$VPS_HOST" "curl -sf http://localhost:3000/api/health" | grep -q "status"; then
    echo -e "      ${GREEN}✓${NC} Health endpoint responding"
    ((PASSED++))
else
    echo -e "      ${RED}✗${NC} Health endpoint not responding"
    ((FAILED++))
fi

# Test 6: DNS Resolution
echo -e "${YELLOW}[6/8]${NC} DNS Resolution"
if dig +short "$DOMAIN" | grep -q "167.235.117.188"; then
    echo -e "      ${GREEN}✓${NC} DNS resolves to VPS3"
    ((PASSED++))
else
    IP=$(dig +short "$DOMAIN" | head -1)
    echo -e "      ${YELLOW}⚠${NC} DNS resolves to: $IP (expected: 167.235.117.188)"
    ((FAILED++))
fi

# Test 7: HTTPS Endpoint
echo -e "${YELLOW}[7/8]${NC} HTTPS Accessibility"
if curl -sf -I "https://$DOMAIN" | grep -q "200\|301\|302"; then
    echo -e "      ${GREEN}✓${NC} HTTPS endpoint accessible"
    ((PASSED++))
else
    echo -e "      ${RED}✗${NC} HTTPS endpoint not accessible"
    ((FAILED++))
fi

# Test 8: Public Health Check
echo -e "${YELLOW}[8/8]${NC} Public Health API"
if curl -sf "https://$DOMAIN/api/health" | grep -q "status"; then
    HEALTH_STATUS=$(curl -sf "https://$DOMAIN/api/health" | jq -r '.status' 2>/dev/null || echo "unknown")
    echo -e "      ${GREEN}✓${NC} Public health check: $HEALTH_STATUS"
    ((PASSED++))
else
    echo -e "      ${RED}✗${NC} Public health check failed"
    ((FAILED++))
fi

echo ""
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo -e "${BLUE}  Test Results${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo ""
echo -e "  ${GREEN}Passed:${NC} $PASSED / 8"
echo -e "  ${RED}Failed:${NC} $FAILED / 8"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed! AssistantZero is fully operational.${NC}"
    echo ""
    echo -e "🌐 Access your chatbot at: ${GREEN}https://$DOMAIN${NC}"
    echo ""
    exit 0
else
    echo -e "${YELLOW}⚠ Some tests failed. Check the errors above.${NC}"
    echo ""
    echo -e "${YELLOW}Common fixes:${NC}"
    echo -e "  1. Wait 30-60 seconds for container to fully start"
    echo -e "  2. Check logs: ${BLUE}ssh $VPS_HOST 'docker logs assistantzero'${NC}"
    echo -e "  3. Verify Agent Zero is running: ${BLUE}ssh $VPS_HOST 'docker ps | grep agent-zero'${NC}"
    echo -e "  4. Wait for Let's Encrypt certificate (1-2 minutes after first deploy)"
    echo ""
    exit 1
fi
