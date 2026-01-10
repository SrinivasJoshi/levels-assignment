import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Chat, ChatStore, Message } from '@/types';

const MAX_CHATS = 10;
const MAX_MESSAGES_PER_CHAT = 20;

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      chats: [],
      activeChatId: null,

      addChat: (chat: Chat) => {
        set((state) => {
          let newChats = [chat, ...state.chats];

          if (newChats.length > MAX_CHATS) {
            newChats = newChats.slice(0, MAX_CHATS);
          }

          return { chats: newChats, activeChatId: chat.id };
        });
      },

      deleteChat: (chatId: string) => {
        set((state) => {
          const newChats = state.chats.filter((c) => c.id !== chatId);
          const newActiveChatId = state.activeChatId === chatId ? null : state.activeChatId;
          return { chats: newChats, activeChatId: newActiveChatId };
        });
      },

      updateChat: (chatId: string, updates: Partial<Chat>) => {
        set((state) => ({
          chats: state.chats.map((c) =>
            c.id === chatId ? { ...c, ...updates, updatedAt: Date.now() } : c
          ),
        }));
      },

      addMessage: (chatId: string, message: Message) => {
        set((state) => ({
          chats: state.chats.map((c) => {
            if (c.id !== chatId) return c;

            let newMessages = [...c.messages, message];

            if (newMessages.length > MAX_MESSAGES_PER_CHAT) {
              newMessages = newMessages.slice(-MAX_MESSAGES_PER_CHAT);
            }

            return { ...c, messages: newMessages, updatedAt: Date.now() };
          }),
        }));
      },

      updateMessage: (chatId: string, messageId: string, updates: Partial<Message>) => {
        set((state) => ({
          chats: state.chats.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId ? { ...m, ...updates } : m
                  ),
                  updatedAt: Date.now(),
                }
              : c
          ),
        }));
      },

      setActiveChat: (chatId: string | null) => {
        set({ activeChatId: chatId });
      },

      getActiveChat: () => {
        const state = get();
        return state.chats.find((c) => c.id === state.activeChatId) || null;
      },
    }),
    {
      name: 'concise-gpt-storage',
    }
  )
);
