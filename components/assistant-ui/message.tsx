'use client';

import { MessagePrimitive } from '@assistant-ui/react';
import { MarkdownTextPrimitive } from '@assistant-ui/react-markdown';
import { Bot, User } from 'lucide-react';

export function Message() {
  return (
    <MessagePrimitive.Root className="message-enter mb-4">
      <MessagePrimitive.If user>
        <UserMessage />
      </MessagePrimitive.If>
      <MessagePrimitive.If assistant>
        <AssistantMessage />
      </MessagePrimitive.If>
    </MessagePrimitive.Root>
  );
}

function UserMessage() {
  return (
    <div className="flex items-start gap-3 justify-end">
      <div className="flex-1 max-w-3xl">
        <div className="rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-primary-foreground">
          <MessagePrimitive.Content />
        </div>
      </div>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary">
        <User className="h-4 w-4" />
      </div>
    </div>
  );
}

function AssistantMessage() {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Bot className="h-4 w-4" />
      </div>
      <div className="flex-1 max-w-3xl">
        <div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
          <MessagePrimitive.Content
            components={{
              Text: () => (
                <MarkdownTextPrimitive className="prose prose-sm max-w-none dark:prose-invert" />
              ),
            }}
          />
          <MessagePrimitive.InProgress>
            <div className="mt-2 flex items-center gap-1">
              <span className="loading-dot h-2 w-2 rounded-full bg-primary" />
              <span className="loading-dot h-2 w-2 rounded-full bg-primary" />
              <span className="loading-dot h-2 w-2 rounded-full bg-primary" />
            </div>
          </MessagePrimitive.InProgress>
        </div>
      </div>
    </div>
  );
}
