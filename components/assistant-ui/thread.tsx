'use client';

import {
  ThreadPrimitive,
  ComposerPrimitive,
} from '@assistant-ui/react';
import { Message } from './message';
import { SendHorizontal } from 'lucide-react';

export function Thread() {
  return (
    <ThreadPrimitive.Root className="flex h-full flex-col bg-background">
      {/* Welcome Message */}
      <ThreadPrimitive.Empty>
        <div className="flex items-center justify-center p-8">
          <div className="max-w-2xl text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-8 w-8"
                >
                  <path d="M12 8V4H8" />
                  <rect width="16" height="12" x="4" y="8" rx="2" />
                  <path d="M2 14h2" />
                  <path d="M20 14h2" />
                  <path d="M15 13v2" />
                  <path d="M9 13v2" />
                </svg>
              </div>
            </div>
            <h2 className="mb-2 text-2xl font-bold">Welcome to AssistantZero</h2>
            <p className="text-muted-foreground">
              Your intelligent AI assistant powered by Agent Zero. Ask me anything, and I&apos;ll help you
              with tasks, answer questions, and provide assistance.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <SuggestionChip text="What can you do?" />
              <SuggestionChip text="Help me with a task" />
              <SuggestionChip text="Analyze this data" />
            </div>
          </div>
        </div>
      </ThreadPrimitive.Empty>

      {/* Messages */}
      <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto px-4 py-6">
        <ThreadPrimitive.Messages components={{ Message }} />
      </ThreadPrimitive.Viewport>

      {/* Scroll to Bottom */}
      <ThreadPrimitive.ScrollToBottom className="sticky bottom-20 right-4 ml-auto mr-4">
        <button className="rounded-full bg-primary p-2 text-primary-foreground shadow-lg transition-transform hover:scale-110">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </ThreadPrimitive.ScrollToBottom>

      {/* Composer */}
      <div className="border-t bg-background px-4 py-4">
        <ComposerPrimitive.Root className="mx-auto max-w-3xl">
          <div className="flex items-end gap-2 rounded-lg border bg-background p-2 shadow-sm focus-within:ring-2 focus-within:ring-primary">
            <ComposerPrimitive.Input
              placeholder="Type your message..."
              className="max-h-40 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
              autoFocus
            />
            <ComposerPrimitive.Send className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">
              <SendHorizontal className="h-4 w-4" />
            </ComposerPrimitive.Send>
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            AssistantZero may make mistakes. Please verify important information.
          </p>
        </ComposerPrimitive.Root>
      </div>
    </ThreadPrimitive.Root>
  );
}

function SuggestionChip({ text }: { text: string }) {
  return (
    <button className="rounded-full border bg-secondary px-4 py-2 text-sm transition-colors hover:bg-secondary/80">
      {text}
    </button>
  );
}
