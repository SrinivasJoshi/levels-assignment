import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Copy, Check, RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Message as MessageType } from '@/types';
import {
  ChatEvent,
  ChatEventAddon,
  ChatEventBody,
  ChatEventContent,
  ChatEventTitle,
} from '@/components/chat/chat-event';

interface MessageProps {
  message: MessageType;
  onRetry?: () => void;
  isStreaming?: boolean;
}

export function Message({ message, onRetry, isStreaming }: MessageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end py-2 sm:py-3">
        <div className="max-w-[85%] sm:max-w-[75%] space-y-1">
          <div className="text-sm sm:text-base whitespace-pre-wrap break-words bg-primary text-primary-foreground rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5">
            {message.content}
          </div>
        </div>
      </div>
    );
  }

  return (
    <ChatEvent className="py-2 sm:py-3">
      <ChatEventAddon>
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium bg-primary text-primary-foreground">
          AI
        </div>
      </ChatEventAddon>

      <ChatEventBody className="gap-1.5 sm:gap-2">
        <ChatEventTitle className="text-xs sm:text-sm">
          conciseGPT
        </ChatEventTitle>

        <ChatEventContent
          className={cn(
            'whitespace-pre-wrap break-words',
            message.error && 'text-destructive'
          )}
        >
          {message.content ? (
            <>
              <ReactMarkdown
                components={{
                  p: ({ children }) => <p>{children}</p>,
                  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                  ol: ({ children }) => <ol className="list-decimal list-inside">{children}</ol>,
                  ul: ({ children }) => <ul className="list-disc list-inside">{children}</ul>,
                  li: ({ children }) => <li className="ml-2">{children}</li>,
                }}
              >
                {message.content}
              </ReactMarkdown>
              {isStreaming && (
                <span className="inline-block w-0.5 h-4 bg-current animate-pulse ml-0.5 align-middle"></span>
              )}
            </>
          ) : (
            isStreaming && (
              <span className="inline-flex gap-1">
                <span className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></span>
              </span>
            )
          )}
        </ChatEventContent>

        <div className="flex items-center gap-2 pt-1">
          {message.error && onRetry ? (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="h-7 text-xs gap-1"
            >
              <RotateCw className="h-3 w-3" />
              Retry
            </Button>
          ) : !isStreaming ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCopy}
              className="h-7 w-7"
            >
              {copied ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </Button>
          ) : null}
        </div>
      </ChatEventBody>
    </ChatEvent>
  );
}
