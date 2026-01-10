import { useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { ChatArea } from '@/components/ChatArea';
import { Button } from '@/components/ui/button';
import { Menu, Plus, Moon, Sun } from 'lucide-react';
import { useChatStore } from '@/store/chat-store';
import { useTheme } from '@/hooks/useTheme';

export function ChatApp() {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    return typeof window !== 'undefined' ? window.innerWidth >= 768 : true;
  });
  
  const { setActiveChat } = useChatStore();
  const { theme, toggleTheme } = useTheme();

  const handleNewChat = () => {
    setActiveChat(null);
  };

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b bg-background px-3 sm:px-4 h-14 flex items-center justify-between shrink-0 sticky top-0 z-50">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={toggleSidebar}
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
            <h1 className="text-base sm:text-lg font-bold">conciseGPT</h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="h-9 w-9"
            >
              <div className="relative w-4 h-4">
                <Sun
                  className={`h-4 w-4 absolute inset-0 transition-all duration-300 ${
                    theme === 'dark'
                      ? 'rotate-0 scale-100 opacity-100'
                      : 'rotate-90 scale-0 opacity-0'
                  }`}
                />
                <Moon
                  className={`h-4 w-4 absolute inset-0 transition-all duration-300 ${
                    theme === 'dark'
                      ? '-rotate-90 scale-0 opacity-0'
                      : 'rotate-0 scale-100 opacity-100'
                  }`}
                />
              </div>
            </Button>

            <Button
              variant="default"
              size="sm"
              onClick={handleNewChat}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Chat</span>
            </Button>
          </div>
        </header>

        <ChatArea />
      </div>
    </div>
  );
}
