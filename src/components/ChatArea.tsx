import { useEffect, useRef, useState } from 'react';
import { useChatStore } from '@/store/chat-store';
import { useGemini } from '@/hooks/useGemini';
import { Message } from '@/components/Message';
import { Button } from '@/components/ui/button';
import { Send, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Chat } from '@/types';
import { Chat as ChatContainer } from '@/components/chat/chat';
import { ChatMessages } from '@/components/chat/chat-messages';
import {
  ChatToolbar,
  ChatToolbarTextarea,
  ChatToolbarAddonEnd
} from '@/components/chat/chat-toolbar';

const MAX_INPUT_LENGTH = 100;

export function ChatArea() {
  const activeChat = useChatStore(
    (state) => state.chats.find((c) => c.id === state.activeChatId) ?? null
  );
  const { activeChatId, addChat, setActiveChat } = useChatStore();
  const { sendMessage, retryMessage, isGenerating } = useGemini();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasMessages = activeChat && activeChat.messages.length > 0;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: isGenerating ? 'instant' : 'smooth'
    });
  }, [activeChat?.messages.length, isGenerating]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedInput = input.trim();
    if (!trimmedInput || isGenerating) return;

    const isFirstMessage = !activeChat;
    let chatId = activeChatId;

    if (!activeChat) {
      const newChat: Chat = {
        id: crypto.randomUUID(),
        title: 'New Chat',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      addChat(newChat);
      chatId = newChat.id;
      setActiveChat(newChat.id);
    }

    setInput('');

    if (chatId) {
      await sendMessage(chatId, trimmedInput, isFirstMessage);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleRetry = (messageId: string) => {
    if (activeChatId) {
      retryMessage(activeChatId, messageId);
    }
  };

  const canSendMessage = input.trim().length > 0 && !isGenerating;
  const isAtMaxLength = input.length >= MAX_INPUT_LENGTH;
  const remainingChars = MAX_INPUT_LENGTH - input.length;

  return (
    <ChatContainer className="flex-1">
      <ChatMessages className="flex-col">
        {!hasMessages ? (
          <div className="h-full flex flex-col items-center justify-center p-4 sm:p-8 text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary/10 flex items-center justify-center mb-3 sm:mb-4">
              <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold mb-2">Welcome to conciseGPT</h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-md px-4">
              Your hilariously concise AI assistant. Ask me anything and get witty,
              single-line responses!
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-1 max-w-3xl mx-auto w-full px-2 pt-4">
            {activeChat.messages.map((message, index) => (
              <Message
                key={message.id}
                message={message}
                onRetry={message.error ? () => handleRetry(message.id) : undefined}
                isStreaming={isGenerating && index === activeChat.messages.length - 1 && message.role === 'assistant'}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ChatMessages>

      <div className="border-t bg-background px-4">
        <div className="max-w-3xl mx-auto">
          <ChatToolbar className="border-none px-0">
            <ChatToolbarTextarea
              value={input}
              onChange={(e) => {
                if (e.target.value.length <= MAX_INPUT_LENGTH) {
                  setInput(e.target.value);
                }
              }}
              onKeyDown={handleKeyDown}
              disabled={isGenerating}
              className={cn(isAtMaxLength && 'text-destructive')}
            />
            <ChatToolbarAddonEnd>
              <span
                className={cn(
                  'text-xs text-muted-foreground',
                  isAtMaxLength && 'text-destructive font-medium'
                )}
              >
                {remainingChars}
              </span>
              <Button
                type="submit"
                size="sm"
                disabled={!canSendMessage}
                className="h-8"
                onClick={handleSubmit}
              >
                <Send className="h-4 w-4" />
              </Button>
            </ChatToolbarAddonEnd>
          </ChatToolbar>

          {activeChat && activeChat.messages.length >= 20 && (
            <div className="pb-2 pt-0">
              <p className="text-xs text-muted-foreground text-center">
                Chat is full (20/20 messages). Start a new chat to continue.
              </p>
            </div>
          )}
        </div>
      </div>
    </ChatContainer>
  );
}
