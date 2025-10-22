# AssistantZero - AI Chatbot Interface

Production-ready chatbot interface powered by [Assistant-UI](https://github.com/assistant-ui/assistant-ui) and Agent Zero.

## Features

- **Modern UI**: Built with Next.js 15, React 19, and Tailwind CSS
- **Real-time Streaming**: Live response streaming from Agent Zero
- **Mobile Responsive**: Beautiful interface across all devices
- **File Attachments**: Support for file uploads (configurable)
- **Conversation History**: Persistent chat history
- **Dark Mode Ready**: Full dark mode support
- **Production Optimized**: Docker multi-stage build, optimized bundle size

## Architecture

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│                 │      │                  │      │                 │
│  User Browser   │─────▶│  AssistantZero   │─────▶│   Agent Zero    │
│  (React UI)     │◀─────│  (Next.js API)   │◀─────│   (AI Backend)  │
│                 │      │                  │      │                 │
└─────────────────┘      └──────────────────┘      └─────────────────┘
                                  │
                                  │ (Traefik)
                                  ▼
                         assistantzero.sophitech.pl
```

## Technology Stack

- **Frontend**: Next.js 15 (App Router), React 19
- **UI Components**: Assistant-UI, Radix UI, Tailwind CSS
- **AI Integration**: Vercel AI SDK
- **Deployment**: Docker, Coolify, Traefik
- **TypeScript**: Full type safety

## Quick Start (Development)

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Run development server
npm run dev
```

Visit `http://localhost:3000`

## Deployment on Coolify (VPS3)

### Prerequisites

- VPS3 access: `ssh marianna@167.235.117.188`
- Coolify panel: https://panel.sophitech.pl
- Agent Zero running on `shared-network`
- Domain: `assistantzero.sophitech.pl` (DNS configured)

### One-Command Deployment

1. **Upload to VPS3:**

```bash
# From your local machine
cd assistantzero-deployment
tar -czf assistantzero.tar.gz .
scp assistantzero.tar.gz marianna@167.235.117.188:/tmp/

# SSH to VPS3
ssh marianna@167.235.117.188
```

2. **Deploy with Docker Compose:**

```bash
# On VPS3
cd /tmp
tar -xzf assistantzero.tar.gz -C /tmp/assistantzero-deploy
cd /tmp/assistantzero-deploy

# Build and deploy
docker-compose up -d --build

# Check status
docker logs -f assistantzero
```

3. **Verify Deployment:**

```bash
# Check container status
docker ps | grep assistantzero

# Test health endpoint
curl http://localhost:3000/api/health

# Check Traefik routing
docker logs coolify-proxy | grep assistantzero
```

4. **Access the app:**
   - URL: https://assistantzero.sophitech.pl
   - Should show "Connected" indicator in header

### Coolify Integration

Alternative: Deploy via Coolify panel (GUI method):

1. Login to https://panel.sophitech.pl
2. Create new application → Docker Compose
3. Paste `docker-compose.yml` content
4. Set environment variables from `.env.example`
5. Configure domain: `assistantzero.sophitech.pl`
6. Deploy

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Application port | `3000` |
| `AGENT_ZERO_API_URL` | Agent Zero API endpoint | `http://agent-zero-core:80` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `AssistantZero` |
| `NEXTAUTH_SECRET` | Auth secret (if enabled) | - |
| `NEXT_PUBLIC_ENABLE_FILE_UPLOAD` | Enable file uploads | `true` |
| `NEXT_PUBLIC_ENABLE_STREAMING` | Enable streaming responses | `true` |

## API Endpoints

- `GET /` - Main chatbot interface
- `POST /api/chat` - Chat completion endpoint
- `GET /api/health` - Health check endpoint

## Traefik Configuration

The `docker-compose.yml` includes Traefik labels for:

- HTTPS with Let's Encrypt
- Domain routing: `assistantzero.sophitech.pl`
- Compression middleware
- Health checks

## Networking

The application connects to two Docker networks:

1. **coolify**: Traefik proxy network (HTTP routing)
2. **shared-network**: Agent Zero internal network (API communication)

## Customization

### Modify UI Theme

Edit `tailwind.config.ts` and `app/globals.css` for custom colors.

### Change Agent Zero API

Update `AGENT_ZERO_API_URL` in `.env` or `docker-compose.yml`.

### Add Authentication

Uncomment NextAuth configuration in:
- `docker-compose.yml` (environment variables)
- Create `app/api/auth/[...nextauth]/route.ts`

## Monitoring

```bash
# View logs
docker logs -f assistantzero

# Check resource usage
docker stats assistantzero

# Health check
curl https://assistantzero.sophitech.pl/api/health
```

## Troubleshooting

### Container won't start

```bash
# Check logs
docker logs assistantzero

# Verify networks exist
docker network ls | grep -E "(coolify|shared)"

# Check Agent Zero connectivity
docker exec assistantzero curl -I http://agent-zero-core:80
```

### Traefik routing issues

```bash
# Check Traefik logs
docker logs coolify-proxy | grep assistantzero

# Verify labels
docker inspect assistantzero | jq '.[0].Config.Labels'
```

### Agent Zero connection failed

```bash
# Test from container
docker exec assistantzero wget -O- http://agent-zero-core:80/

# Verify shared-network
docker network inspect shared-network
```

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Type checking
npm run type-check

# Build for production
npm run build

# Start production server
npm start
```

## License

MIT

## Support

For issues, contact: [SophiTech](https://sophitech.pl)

---

**Powered by**: Assistant-UI, Next.js, Agent Zero, Coolify, Traefik
