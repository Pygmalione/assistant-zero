# AssistantZero - GitHub Repository Setup

## Repository Information

**GitHub URL:** https://github.com/Pygmalione/assistant-zero

**Description:** AI Chatbot Interface powered by Agent Zero - Next.js 15 + Assistant-UI + Docker deployment

**Visibility:** Public

---

## Repository Structure

```
~/.apps/assistant-zero/
├── .git/                          # Git repository
├── .gitignore                     # Git ignore rules
├── .env.example                   # Environment variables template
├── .dockerignore                  # Docker ignore rules
│
├── app/                           # Next.js 15 app directory
│   ├── api/
│   │   ├── chat/route.ts          # Chat API endpoint
│   │   └── health/route.ts        # Health check endpoint
│   ├── globals.css                # Global styles
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Home page
│
├── components/                    # React components
│   └── assistant-ui/
│       ├── message.tsx            # Message component
│       └── thread.tsx             # Thread component
│
├── lib/                           # Utilities
│   ├── agent-zero-runtime.ts     # Agent Zero integration
│   └── utils.ts                   # Helper functions
│
├── public/                        # Static assets
│   └── manifest.json              # PWA manifest
│
├── ARCHITECTURE.md                # System architecture
├── BUILD_FIX_SUMMARY.md          # Build issues documentation
├── COOLIFY_SETUP.md              # Coolify deployment guide
├── DEPLOYMENT_CHECKLIST.md       # Deployment checklist
├── DEPLOYMENT_STATUS.md          # Current deployment status
├── DEPLOYMENT_SUMMARY.md         # Deployment summary
├── GET_STARTED.md                # Getting started guide
├── QUICKSTART.md                 # Quick start instructions
├── README.md                     # Project readme
│
├── Dockerfile                    # Multi-stage Docker build
├── docker-compose.yml            # Docker compose configuration
├── deploy.sh                     # Deployment script
├── verify-deployment.sh          # Verification script
│
├── package.json                  # Node.js dependencies
├── package-lock.json             # Locked dependencies
├── tsconfig.json                 # TypeScript config
├── next.config.ts                # Next.js config
├── tailwind.config.ts            # Tailwind CSS config
├── postcss.config.mjs            # PostCSS config
└── eslint.config.mjs             # ESLint config
```

---

## Branches

### `main` (default)
- Production-ready code
- Deployed version at https://assistantzero.sophitech.pl
- Protected branch (recommend: require PR reviews)

### `development`
- Active development branch
- Feature development and testing
- Current working branch

---

## Initial Commit

**Commit:** `e622dca`

**Message:**
```
Initial commit: AssistantZero - AI Chatbot Interface

Complete Next.js 15 application with Agent Zero integration:
- Modern UI using Assistant-UI framework (v0.5.100+)
- Docker deployment with multi-stage build
- Traefik reverse proxy configuration
- Health monitoring endpoints
- Real-time chat streaming
- Comprehensive deployment documentation

Status: Deployed and operational at https://assistantzero.sophitech.pl

Key features:
- shadcn/ui-style components
- Agent Zero API integration
- File upload support
- Responsive design
- Production-ready Docker setup
- Coolify deployment guide

Deployment completed: 2025-10-22
```

**Files:** 32 files, 14,016 insertions

---

## Git Workflow

### Working with Branches

```bash
# Switch to development branch
cd ~/.apps/assistant-zero
git checkout development

# Create new feature branch
git checkout -b feature/your-feature-name

# Make changes, commit
git add .
git commit -m "Description of changes"

# Push to GitHub
git push -u origin feature/your-feature-name

# Create pull request via GitHub CLI
gh pr create --base development --title "Feature: Your feature" --body "Description"
```

### Syncing with Remote

```bash
# Pull latest changes
git pull origin development

# Push local changes
git push origin development

# View remote status
git remote -v
git branch -a
```

---

## Deployment Workflow

### Local to GitHub

1. Make changes in `~/.apps/assistant-zero/`
2. Test locally: `npm run dev`
3. Commit and push to `development` branch
4. Create PR to `main` when ready for production

### GitHub to VPS3 (Coolify)

**Option 1: Manual Deploy**
```bash
# On local machine
cd ~/.apps/assistant-zero
./deploy.sh
```

**Option 2: Git-based Deploy (via Coolify)**
1. Configure Coolify to watch GitHub repository
2. Set webhook for automatic deployments on push to `main`
3. Coolify pulls, builds, and deploys automatically

**Option 3: Direct Build**
```bash
# SSH to VPS3
ssh marianna@167.235.117.188

# Navigate to deployment directory
cd /data/coolify/services/a0assistzero000000000000

# Pull latest from GitHub
git pull origin main

# Rebuild and restart
sudo docker compose up -d --build
```

---

## Environment Variables

Required environment variables (see `.env.example`):

```bash
# Application
NODE_ENV=production
PORT=3000
NEXT_PUBLIC_APP_NAME=AssistantZero
NEXT_PUBLIC_APP_DESCRIPTION=AI Assistant powered by Agent Zero

# Agent Zero API
AGENT_ZERO_API_URL=http://agent-zero-core:80
NEXT_PUBLIC_API_ENDPOINT=/api/chat

# Features
NEXT_PUBLIC_ENABLE_FILE_UPLOAD=true
NEXT_PUBLIC_ENABLE_STREAMING=true
NEXT_PUBLIC_MAX_FILE_SIZE=10485760

# Authentication (optional)
NEXTAUTH_URL=https://assistantzero.sophitech.pl
NEXTAUTH_SECRET=<generate-with-openssl>
```

---

## Development Setup

### Prerequisites

- Node.js 20+
- npm or pnpm
- Docker (for containerized testing)

### Local Development

```bash
# Clone repository
git clone https://github.com/Pygmalione/assistant-zero.git
cd assistant-zero

# Install dependencies
npm install

# Create .env.local
cp .env.example .env.local
# Edit .env.local with your values

# Run development server
npm run dev

# Open http://localhost:3000
```

### Build and Test

```bash
# Build production bundle
npm run build

# Test production build locally
npm start

# Run in Docker
docker compose up --build

# Access http://localhost:3000
```

---

## CI/CD Recommendations

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to VPS3

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy via SSH
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd /data/coolify/services/a0assistzero000000000000
            git pull origin main
            sudo docker compose up -d --build
```

### Secrets to Add

In GitHub repository settings → Secrets:
- `VPS_HOST`: 167.235.117.188
- `VPS_USER`: marianna
- `VPS_SSH_KEY`: SSH private key for VPS3

---

## Repository Maintenance

### Regular Tasks

1. **Dependency Updates**
   ```bash
   npm update
   npm audit fix
   git commit -am "Update dependencies"
   git push
   ```

2. **Security Audits**
   ```bash
   npm audit
   npm run lint
   ```

3. **Documentation Updates**
   - Keep README.md current
   - Update DEPLOYMENT_STATUS.md after deploys
   - Document new features in ARCHITECTURE.md

---

## Backup and Recovery

### Repository Backup

```bash
# Clone with full history
git clone --mirror https://github.com/Pygmalione/assistant-zero.git assistant-zero-backup.git

# Archive
tar -czf assistant-zero-backup-$(date +%Y%m%d).tar.gz assistant-zero-backup.git
```

### Restore from GitHub

```bash
# Fresh clone
git clone https://github.com/Pygmalione/assistant-zero.git

# Deploy to VPS3
cd assistant-zero
./deploy.sh
```

---

## Access and URLs

**GitHub Repository:** https://github.com/Pygmalione/assistant-zero

**Live Application:** https://assistantzero.sophitech.pl

**Health Check:** https://assistantzero.sophitech.pl/api/health

**VPS3 Panel:** https://panel.sophitech.pl

---

## Quick Commands

```bash
# Clone repository
git clone https://github.com/Pygmalione/assistant-zero.git

# Local development
cd assistant-zero && npm install && npm run dev

# Build for production
npm run build && npm start

# Deploy to VPS3
./deploy.sh

# Check deployment status
curl -k https://assistantzero.sophitech.pl/api/health

# View logs (VPS3)
ssh marianna@167.235.117.188 'docker logs assistantzero --tail 100'
```

---

**Repository created:** 2025-10-22
**Initial commit:** e622dca
**Current branch:** development
**Status:** Active development
