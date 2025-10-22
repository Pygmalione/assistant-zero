import { convertToCoreMessages } from 'ai';
import { NextRequest } from 'next/server';

const AGENT_ZERO_API_URL = process.env.AGENT_ZERO_API_URL || 'http://agent-zero-core:80';

export const runtime = 'edge';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    // Convert messages to the format Agent Zero expects
    const coreMessages = convertToCoreMessages(messages);
    const lastMessage = coreMessages[coreMessages.length - 1];

    // Stream response from Agent Zero
    const response = await fetch(`${AGENT_ZERO_API_URL}/api/v1/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        message: lastMessage.content,
        stream: true,
        context: coreMessages.slice(0, -1), // Previous messages as context
      }),
    });

    if (!response.ok) {
      throw new Error(`Agent Zero API error: ${response.status} ${response.statusText}`);
    }

    // Check if Agent Zero supports streaming
    const contentType = response.headers.get('content-type');

    if (contentType?.includes('text/event-stream') || contentType?.includes('application/x-ndjson')) {
      // Stream the response directly
      return new Response(response.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    } else {
      // Non-streaming response - convert to stream
      const data = await response.json();
      const text = data.response || data.message || JSON.stringify(data);

      // Create a simple SSE stream for non-streaming responses
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        start(controller) {
          // Send the text as SSE
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`));
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }
  } catch (error) {
    console.error('Chat API error:', error);

    return new Response(
      JSON.stringify({
        error: 'Failed to communicate with Agent Zero',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

// Health check endpoint
export async function GET() {
  try {
    const response = await fetch(`${AGENT_ZERO_API_URL}/health`, {
      method: 'GET',
      cache: 'no-store',
    });

    const isHealthy = response.ok;

    return Response.json({
      status: isHealthy ? 'healthy' : 'degraded',
      agentZero: {
        url: AGENT_ZERO_API_URL,
        reachable: isHealthy,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return Response.json(
      {
        status: 'unhealthy',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
