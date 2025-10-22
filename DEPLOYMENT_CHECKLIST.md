# AssistantZero Deployment Checklist

## Pre-Deployment Verification

### ✅ Build Status
- [x] TypeScript compilation successful
- [x] ESLint checks passed
- [x] No resource fork files
- [x] Dependencies installed correctly
- [x] Standalone output generated

### ✅ Code Quality
- [x] All Assistant-UI components migrated to v0.5.100 API
- [x] Runtime adapter implements correct interface
- [x] ESLint errors resolved
- [x] Type errors resolved

### 📦 Build Output
```
Route (app)                    Size  First Load JS
┌ ○ /                       67.7 kB      169 kB
├ ○ /_not-found              990 B       103 kB
├ ƒ /api/chat                127 B       102 kB
└ ƒ /api/health              127 B       102 kB
```

## Docker Deployment Steps

### 1. Environment Variables
Create `.env.production` file:
```env
AGENT_ZERO_API_URL=http://agent-zero-core:80
NEXT_PUBLIC_APP_NAME=AssistantZero
NEXT_PUBLIC_APP_DESCRIPTION=AI Assistant powered by Agent Zero
NODE_ENV=production
```

### 2. Build Docker Image
```bash
docker build -t assistantzero:latest -f Dockerfile .
```

### 3. Test Locally (Optional)
```bash
docker run -p 3000:3000 \
  -e AGENT_ZERO_API_URL=http://agent-zero-core:80 \
  assistantzero:latest
```

Then visit: http://localhost:3000

### 4. Deploy to VPS3 via Coolify

**Repository:** Push to Git
**Coolify Configuration:**
- Build Type: Dockerfile
- Port: 3000
- Environment Variables: Add all from step 1
- Health Check: `/api/health`
- Domain: assistantzero.sophitech.pl

### 5. Post-Deployment Testing

- [ ] Application loads at https://assistantzero.sophitech.pl
- [ ] Health check responds: `/api/health`
- [ ] Chat interface displays correctly
- [ ] Messages can be sent
- [ ] Streaming responses work
- [ ] Markdown rendering works
- [ ] Error handling for API failures
- [ ] Mobile view responsive
- [ ] Performance acceptable (First Contentful Paint < 2s)

## Monitoring

### Logs to Check
```bash
# On VPS3
ssh marianna@167.235.117.188
docker logs -f <container-name>
```

### Health Check
```bash
curl https://assistantzero.sophitech.pl/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "agentZero": {
    "url": "http://agent-zero-core:80",
    "reachable": true
  },
  "timestamp": "2025-10-22T..."
}
```

## Rollback Plan

If issues occur:
1. Check logs in Coolify panel
2. Verify Agent Zero API is running
3. Check environment variables are set
4. Rollback to previous deployment in Coolify

## Performance Optimization

Already implemented:
- ✅ Standalone output for smaller Docker image
- ✅ Edge runtime for API routes
- ✅ Static page generation
- ✅ CSS optimization enabled
- ✅ Image optimization configured

## Security

Already implemented:
- ✅ X-Content-Type-Options: nosniff
- ✅ X-Frame-Options: DENY
- ✅ X-XSS-Protection: 1; mode=block
- ✅ Referrer-Policy: strict-origin-when-cross-origin

## Support

**Files to Reference:**
- Build summary: `/BUILD_FIX_SUMMARY.md`
- This checklist: `/DEPLOYMENT_CHECKLIST.md`
- Configuration: `/next.config.ts`
- Docker setup: `/Dockerfile`

**Common Issues:**
1. **Agent Zero not reachable:** Check AGENT_ZERO_API_URL and network
2. **Streaming not working:** Verify SSE headers in response
3. **Build fails:** Clear .next and node_modules, reinstall
4. **Type errors:** Check @assistant-ui/react version matches (0.5.100)

---

**Status:** Ready for deployment! 🚀
