import { NextResponse } from 'next/server';

const AGENT_ZERO_API_URL = process.env.AGENT_ZERO_API_URL || 'http://agent-zero-core:80';

export async function GET() {
  try {
    // Check Agent Zero connectivity
    const agentZeroHealth = await fetch(`${AGENT_ZERO_API_URL}/`, {
      method: 'HEAD',
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    }).then(
      (res) => res.ok,
      () => false
    );

    const health = {
      status: agentZeroHealth ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      services: {
        agentZero: {
          url: AGENT_ZERO_API_URL,
          status: agentZeroHealth ? 'up' : 'down',
        },
      },
      uptime: process.uptime(),
    };

    return NextResponse.json(health, {
      status: agentZeroHealth ? 200 : 503,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
