# AssistantZero - System Architecture

## Overview

AssistantZero is a modern chatbot interface that provides a beautiful, production-ready UI for Agent Zero AI assistant.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         VPS3 (167.235.117.188)                       │
│                                                                       │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                    Traefik Proxy (coolify-proxy)                │ │
│  │                Port 80/443 - HTTPS Termination                  │ │
│  └────────────────────────────┬───────────────────────────────────┘ │
│                               │ [coolify network]                    │
│                               │                                      │
│  ┌────────────────────────────▼───────────────────────────────────┐ │
│  │              AssistantZero Container (assistantzero)            │ │
│  │                                                                  │ │
│  │  ┌─────────────────────────────────────────────────────────┐  │ │
│  │  │              Next.js 15 App (Port 3000)                  │  │ │
│  │  │                                                           │  │ │
│  │  │  ┌──────────────┐    ┌──────────────┐    ┌───────────┐ │  │ │
│  │  │  │   React UI   │    │  API Routes  │    │  Runtime  │ │  │ │
│  │  │  │ Assistant-UI │───▶│  /api/chat   │───▶│  Edge     │ │  │ │
│  │  │  │  Components  │    │  /api/health │    │  Node 20  │ │  │ │
│  │  │  └──────────────┘    └──────────────┘    └───────────┘ │  │ │
│  │  └─────────────────────────────────────────────────────────┘  │ │
│  │                                                                  │ │
│  └────────────────────────────┬───────────────────────────────────┘ │
│                               │ [shared-network]                     │
│                               │                                      │
│  ┌────────────────────────────▼───────────────────────────────────┐ │
│  │           Agent Zero Container (agent-zero-core)                │ │
│  │                    Port 80 - AI Backend                         │ │
│  │                                                                  │ │
│  │  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    │ │
│  │  │   AI Agent   │───▶│  Python API  │───▶│  Workflows   │    │ │
│  │  │   Engine     │    │   Flask      │    │   & Tools    │    │ │
│  │  └──────────────┘    └──────────────┘    └──────────────┘    │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘

                                    ▲
                                    │
                                    │ HTTPS
                                    │
                        ┌───────────┴──────────┐
                        │   Internet Users     │
                        │                      │
                        │  assistantzero.      │
                        │  sophitech.pl        │
                        └──────────────────────┘
```

## Request Flow

### User Message Flow

```
1. User Browser
   │
   │ HTTPS Request
   ├─▶ POST https://assistantzero.sophitech.pl/
   │
   ▼
2. Traefik Proxy (coolify-proxy)
   │
   │ SSL Termination
   │ Route: Host(`assistantzero.sophitech.pl`)
   ├─▶ HTTP to assistantzero:3000
   │
   ▼
3. Next.js Frontend (assistantzero)
   │
   │ React Component Render
   ├─▶ User types message
   │
   ▼
4. API Route (/api/chat)
   │
   │ POST /api/chat
   │ Body: { messages: [...] }
   ├─▶ Proxy to Agent Zero
   │
   ▼
5. Agent Zero API (agent-zero-core)
   │
   │ HTTP Request: http://agent-zero-core:80/api/v1/chat
   │ Process AI request
   ├─▶ Generate response
   │
   ▼
6. Streaming Response
   │
   │ Server-Sent Events (SSE)
   │ or NDJSON Stream
   ├─▶ Stream back through Next.js
   │
   ▼
7. React UI Update
   │
   │ Real-time message display
   ├─▶ Render markdown
   │   Show typing indicator
   │
   ▼
8. User sees response
   └─▶ Beautiful formatted message
```

## Component Architecture

### Frontend (Next.js)

```
app/
├── layout.tsx                 # Root layout
│   ├─▶ Metadata configuration
│   ├─▶ Global CSS
│   └─▶ Font loading
│
├── page.tsx                   # Main chat page
│   ├─▶ AssistantRuntimeProvider
│   │   └─▶ Runtime from agent-zero-runtime.ts
│   │
│   └─▶ Thread Component
│       ├─▶ ThreadWelcome
│       ├─▶ ThreadMessages
│       │   ├─▶ UserMessage
│       │   └─▶ AssistantMessage
│       │
│       ├─▶ ThreadScrollToBottom
│       └─▶ Composer
│           ├─▶ ComposerInput
│           └─▶ ComposerSend
│
└── api/
    ├── chat/route.ts         # Chat proxy
    │   ├─▶ Convert messages
    │   ├─▶ Fetch from Agent Zero
    │   ├─▶ Stream response
    │   └─▶ Handle errors
    │
    └── health/route.ts       # Health check
        ├─▶ Check Agent Zero
        ├─▶ Return status
        └─▶ Service info
```

### Runtime Integration

```
lib/agent-zero-runtime.ts
│
├─▶ LocalRuntime (Assistant-UI)
│   │
│   ├─▶ adapters.chatCompletion
│   │   │
│   │   ├─▶ POST /api/chat
│   │   │   └─▶ Forward to Agent Zero
│   │   │
│   │   ├─▶ Parse streaming response
│   │   │   ├─▶ SSE format (data: ...)
│   │   │   ├─▶ NDJSON format
│   │   │   └─▶ Raw text
│   │   │
│   │   └─▶ Yield text deltas
│   │       └─▶ type: 'text-delta'
│   │
│   └─▶ initialMessages
│       └─▶ Welcome message
```

## Docker Architecture

### Container Structure

```
assistantzero Container
├── Base Image: node:20-alpine
│
├── Build Process (Multi-stage)
│   │
│   ├─▶ Stage 1: deps
│   │   └─▶ Install dependencies
│   │
│   ├─▶ Stage 2: builder
│   │   ├─▶ Copy source code
│   │   ├─▶ Build Next.js app
│   │   └─▶ Generate standalone output
│   │
│   └─▶ Stage 3: runner
│       ├─▶ Copy built files
│       ├─▶ Create nodejs user
│       └─▶ Expose port 3000
│
├── Runtime
│   ├─▶ Command: node server.js
│   ├─▶ User: nodejs (non-root)
│   └─▶ Environment: production
│
└── Networks
    ├─▶ coolify (Traefik routing)
    └─▶ shared-network (Agent Zero)
```

### Network Topology

```
Docker Networks on VPS3

┌─────────────────────────────────────────────────────────────┐
│  coolify Network (External Access)                          │
│  ┌──────────────────┐         ┌──────────────────┐         │
│  │  coolify-proxy   │────────▶│  assistantzero   │         │
│  │  (Traefik)       │         │  (port 3000)     │         │
│  └──────────────────┘         └──────────────────┘         │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  shared-network (Internal Communication)                     │
│  ┌──────────────────┐         ┌──────────────────┐         │
│  │  assistantzero   │────────▶│  agent-zero-core │         │
│  │  (client)        │         │  (API server)    │         │
│  └──────────────────┘         └──────────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Chat Message Processing

```
┌────────────────────────────────────────────────────────────────┐
│ 1. User Input                                                  │
│    "What can you do?"                                          │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────────────────┐
│ 2. Frontend State Update (React)                               │
│    messages.push({ role: 'user', content: '...' })            │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────────────────┐
│ 3. Runtime Adapter                                             │
│    LocalRuntime.chatCompletion({ messages })                   │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────────────────┐
│ 4. API Route                                                   │
│    POST /api/chat                                              │
│    Body: { messages: [...] }                                   │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────────────────┐
│ 5. Agent Zero API                                              │
│    POST http://agent-zero-core:80/api/v1/chat                  │
│    Body: { message: '...', stream: true }                      │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────────────────┐
│ 6. AI Processing                                               │
│    - Parse intent                                              │
│    - Execute workflows                                         │
│    - Generate response                                         │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     ▼ (Stream)
┌────────────────────────────────────────────────────────────────┐
│ 7. Response Streaming                                          │
│    data: {"delta": "I"}                                        │
│    data: {"delta": " can"}                                     │
│    data: {"delta": " help..."}                                 │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────────────────┐
│ 8. Frontend Rendering                                          │
│    - Parse text deltas                                         │
│    - Update UI incrementally                                   │
│    - Render markdown                                           │
└────────────────────────────────────────────────────────────────┘
```

## Security Architecture

### HTTPS Flow

```
Internet (HTTPS) ──▶ Traefik Proxy
                     │
                     ├─▶ SSL/TLS Termination
                     │   └─▶ Let's Encrypt Certificate
                     │
                     ├─▶ Security Headers
                     │   ├─▶ X-Frame-Options: DENY
                     │   ├─▶ X-Content-Type-Options: nosniff
                     │   └─▶ Strict-Transport-Security
                     │
                     └─▶ HTTP (Internal) ──▶ assistantzero:3000
                                             │
                                             ├─▶ Next.js Security
                                             │   ├─▶ CSRF Protection
                                             │   ├─▶ XSS Prevention
                                             │   └─▶ Input Sanitization
                                             │
                                             └─▶ Container Isolation
                                                 ├─▶ Non-root user
                                                 ├─▶ Network segmentation
                                                 └─▶ Resource limits
```

## Monitoring & Health Checks

```
┌──────────────────────────────────────────────────────────┐
│ External Monitoring                                      │
│                                                          │
│  ┌────────────────────────────────────────────┐         │
│  │ Traefik Health Check                       │         │
│  │ GET /api/health every 30s                  │         │
│  │ Timeout: 10s, Retries: 3                   │         │
│  └────────────────┬───────────────────────────┘         │
│                   │                                       │
│                   ▼                                       │
│  ┌────────────────────────────────────────────┐         │
│  │ Container Health Check                     │         │
│  │ wget http://localhost:3000/api/health      │         │
│  │ Interval: 30s, Start period: 40s           │         │
│  └────────────────┬───────────────────────────┘         │
└───────────────────┼───────────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────────────────────┐
│ Application Health Endpoint                              │
│                                                          │
│  /api/health                                             │
│  {                                                       │
│    "status": "healthy",                                  │
│    "timestamp": "...",                                   │
│    "services": {                                         │
│      "agentZero": {                                      │
│        "url": "http://agent-zero-core:80",               │
│        "status": "up"                                    │
│      }                                                   │
│    },                                                    │
│    "uptime": 12345                                       │
│  }                                                       │
└──────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
Developer Machine                  VPS3 (167.235.117.188)
┌─────────────────┐               ┌─────────────────────────┐
│                 │               │                         │
│  Source Code    │               │  Coolify Platform       │
│  ├─ app/        │               │  ┌───────────────────┐  │
│  ├─ components/ │               │  │  PostgreSQL       │  │
│  ├─ lib/        │    Deploy     │  │  Redis            │  │
│  └─ Dockerfile  │──────────────▶│  │  Coolify Core     │  │
│                 │               │  └───────────────────┘  │
│                 │               │                         │
│  deploy.sh      │               │  Docker Engine          │
│  │              │               │  ├─ Build Image        │
│  ├─ Build tar   │               │  ├─ Run Container      │
│  ├─ Upload      │               │  └─ Configure Networks │
│  ├─ Extract     │               │                         │
│  ├─ Build       │               │  Traefik Proxy          │
│  └─ Verify      │               │  ├─ Route Traffic      │
│                 │               │  ├─ SSL/TLS            │
│                 │               │  └─ Load Balancing     │
└─────────────────┘               └─────────────────────────┘
```

## Performance Characteristics

### Build Pipeline

```
1. Install Dependencies (deps stage)
   ├─▶ npm ci
   └─▶ ~30 seconds

2. Build Application (builder stage)
   ├─▶ Next.js build
   ├─▶ TypeScript compilation
   ├─▶ Tailwind CSS optimization
   └─▶ ~2-3 minutes

3. Create Runtime Image (runner stage)
   ├─▶ Copy standalone output
   ├─▶ Set permissions
   └─▶ ~30 seconds

Total Build Time: ~3-5 minutes
Final Image Size: ~150 MB (optimized)
```

### Runtime Performance

```
Startup Time: 10-20 seconds
Memory Usage: 200-400 MB
CPU Usage: <5% idle, <50% load
Response Time: <100ms (+ AI processing)
Concurrent Users: 100+ (depends on VPS resources)
```

## Technology Stack Details

```
┌─────────────────────────────────────────────────────────┐
│ Frontend Layer                                          │
│ ├─ Framework: Next.js 15 (App Router)                   │
│ ├─ UI Library: React 19                                │
│ ├─ Language: TypeScript 5.7                            │
│ ├─ Styling: Tailwind CSS 3.4                           │
│ ├─ Components: Assistant-UI 0.5, Radix UI              │
│ └─ Markdown: react-markdown 9.0                        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ API Layer                                               │
│ ├─ Runtime: Edge Runtime                               │
│ ├─ AI SDK: Vercel AI SDK 3.4                           │
│ ├─ Streaming: Server-Sent Events (SSE)                 │
│ └─ Proxy: Native fetch API                             │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ Infrastructure Layer                                     │
│ ├─ Runtime: Node.js 20                                 │
│ ├─ Container: Docker (Alpine Linux)                    │
│ ├─ Orchestration: Docker Compose                       │
│ ├─ Proxy: Traefik 3.1                                  │
│ ├─ Platform: Coolify 4                                 │
│ └─ SSL: Let's Encrypt (automatic)                      │
└─────────────────────────────────────────────────────────┘
```

---

**Last Updated**: 2025-10-22
**Version**: 1.0.0
