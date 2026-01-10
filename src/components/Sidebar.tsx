import { useChatStore } from '@/store/chat-store';
import { Button } from '@/components/ui/button';
import { Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { chats, activeChatId, setActiveChat, deleteChat } = useChatStore();

  const sortedChats = [...chats].sort((a, b) => b.updatedAt - a.updatedAt);

  const handleChatClick = (chatId: string) => {
    setActiveChat(chatId);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const handleDeleteChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    deleteChat(chatId);
  };

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 bg-black/50 z-30 transition-opacity md:hidden',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
      />

      <aside
        className={cn(
          'fixed top-0 left-0 h-screen w-64 bg-background border-r flex flex-col z-40 transition-transform',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="p-4 flex items-center justify-between">
          <h2 className="font-semibold">Chats</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {sortedChats.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center mt-4">
              No chats yet
            </div>
          ) : (
            <div className="space-y-1">
              {sortedChats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => handleChatClick(chat.id)}
                  className={cn(
                    'group px-3 py-2 rounded-md cursor-pointer flex items-center justify-between gap-2 transition-colors',
                    activeChatId === chat.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-accent'
                  )}
                >
                  <span className="text-sm truncate flex-1">{chat.title}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      'h-6 w-6 shrink-0 cursor-pointer opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity',
                      activeChatId === chat.id
                        ? 'text-primary-foreground hover:text-primary-foreground hover:bg-primary-foreground/20'
                        : 'hover:bg-accent'
                    )}
                    onClick={(e) => handleDeleteChat(e, chat.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-4 py-8 border-t text-xs text-muted-foreground flex items-center">
          {sortedChats.length} / 10 chats
        </div>
      </aside>
    </>
  );
}
