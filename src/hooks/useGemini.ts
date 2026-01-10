import { useState } from 'react';
import { flushSync } from 'react-dom';
import { ai, MODEL_NAME, SYSTEM_INSTRUCTION, generateTitle } from '@/lib/gemini';
import { useChatStore } from '@/store/chat-store';
import type { Message } from '@/types';

export function useGemini() {
  const [isGenerating, setIsGenerating] = useState(false);
  const { addMessage, updateMessage, updateChat, getActiveChat } = useChatStore();

  const sendMessage = async (chatId: string, userMessage: string, isFirstMessage: boolean) => {
    const userMsgId = crypto.randomUUID();
    const assistantMsgId = crypto.randomUUID();

    const userMsg: Message = {
      id: userMsgId,
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    };

    addMessage(chatId, userMsg);

    const assistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    addMessage(chatId, assistantMsg);
    setIsGenerating(true);

    try {
      const activeChat = getActiveChat();
      if (!activeChat) throw new Error('No active chat');

      const history = activeChat.messages
        .filter((m) => m.id !== assistantMsgId && !m.error)
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        }));


      const model = ai.getGenerativeModel({
        model: MODEL_NAME,
        systemInstruction: SYSTEM_INSTRUCTION,
      });

      const chat = model.startChat({ history });
      const result = await chat.sendMessageStream(userMessage);

      let accumulatedText = '';
      let chunkCount = 0;

      // Collect all chunks first (Gemini sends short responses as single chunk)
      for await (const chunk of result.stream) {
        chunkCount++;
        const chunkText = chunk.text();
        accumulatedText += chunkText;
      }

      const words = accumulatedText.split(' ');
      let displayedText = '';

      for (let i = 0; i < words.length; i++) {
        displayedText += (i === 0 ? '' : ' ') + words[i];


        flushSync(() => {
          updateMessage(chatId, assistantMsgId, {
            content: displayedText,
          });
        });

        if (i < words.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }

      if (isFirstMessage) {
        const title = await generateTitle(userMessage);
        updateChat(chatId, { title });
      }
    } catch (error) {
      updateMessage(chatId, assistantMsgId, {
        content: 'Failed to get response. Click retry to try again.',
        error: true,
      });
      console.error('Gemini API error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const retryMessage = async (chatId: string, messageId: string) => {
    const activeChat = getActiveChat();
    if (!activeChat) return;

    const messageIndex = activeChat.messages.findIndex((m) => m.id === messageId);
    if (messageIndex === -1 || messageIndex === 0) return;

    const userMessage = activeChat.messages[messageIndex - 1];
    if (userMessage.role !== 'user') return;

    updateMessage(chatId, messageId, {
      content: '',
      error: false,
    });

    setIsGenerating(true);

    try {
      const history = activeChat.messages
        .slice(0, messageIndex - 1)
        .filter((m) => !m.error)
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        }));

      const model = ai.getGenerativeModel({
        model: MODEL_NAME,
        systemInstruction: SYSTEM_INSTRUCTION,
      });

      const chat = model.startChat({ history });
      const result = await chat.sendMessageStream(userMessage.content);

      let accumulatedText = '';
      let chunkCount = 0;

      // Collect all chunks first (Gemini sends short responses as single chunk)
      for await (const chunk of result.stream) {
        chunkCount++;
        const chunkText = chunk.text();
        accumulatedText += chunkText;
      }

      const words = accumulatedText.split(' ');
      let displayedText = '';

      for (let i = 0; i < words.length; i++) {
        displayedText += (i === 0 ? '' : ' ') + words[i];

        // Force synchronous render to prevent React batching
        flushSync(() => {
          updateMessage(chatId, messageId, {
            content: displayedText,
          });
        });

        if (i < words.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }
    } catch (error) {
      updateMessage(chatId, messageId, {
        content: 'Failed to get response. Click retry to try again.',
        error: true,
      });
      console.error('Gemini API error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return { sendMessage, retryMessage, isGenerating };
}
