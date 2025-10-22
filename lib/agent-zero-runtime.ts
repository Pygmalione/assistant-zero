import type { ChatModelAdapter } from '@assistant-ui/react';

export function makeAgentZeroRuntime(): ChatModelAdapter {
  return {
    async *run({ messages, abortSignal }) {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages }),
        signal: abortSignal,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(
          error.details || error.error || `HTTP ${response.status}: ${response.statusText}`
        );
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body is not readable');
      }

      const decoder = new TextDecoder();
      let accumulated = '';

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            break;
          }

          const chunk = decoder.decode(value, { stream: true });
          accumulated += chunk;

          // Parse SSE format or NDJSON
          const lines = accumulated.split('\n');
          accumulated = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;

              try {
                const parsed = JSON.parse(data);
                const text = parsed.content || parsed.delta || parsed.text;
                if (text) {
                  yield {
                    content: [
                      {
                        type: 'text' as const,
                        text,
                      },
                    ],
                  };
                }
              } catch {
                // Not JSON, treat as raw text
                yield {
                  content: [
                    {
                      type: 'text' as const,
                      text: data,
                    },
                  ],
                };
              }
            } else if (line.trim()) {
              // Raw text line
              yield {
                content: [
                  {
                    type: 'text' as const,
                    text: line + '\n',
                  },
                ],
              };
            }
          }
        }

        // Final accumulated text
        if (accumulated.trim()) {
          yield {
            content: [
              {
                type: 'text' as const,
                text: accumulated,
              },
            ],
          };
        }
      } finally {
        reader.releaseLock();
      }
    },
  };
}
