'use client';

import { AssistantRuntimeProvider, useLocalRuntime } from '@assistant-ui/react';
import { Thread } from '@/components/assistant-ui/thread';
import { makeAgentZeroRuntime } from '@/lib/agent-zero-runtime';

export default function Home() {
  const runtime = useLocalRuntime(makeAgentZeroRuntime());

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <main className="flex h-screen w-full flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b bg-background px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M12 8V4H8" />
                <rect width="16" height="12" x="4" y="8" rx="2" />
                <path d="M2 14h2" />
                <path d="M20 14h2" />
                <path d="M15 13v2" />
                <path d="M9 13v2" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold">AssistantZero</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Powered by Agent Zero
              </p>
            </div>
          </div>

          {/* Optional: Theme toggle, settings, etc. */}
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-green-500" title="Connected" />
          </div>
        </header>

        {/* Chat Thread */}
        <div className="flex-1 overflow-hidden">
          <Thread />
        </div>
      </main>
    </AssistantRuntimeProvider>
  );
}
