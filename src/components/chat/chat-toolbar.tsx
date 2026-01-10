"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";

export function ChatToolbar({
  children,
  className,
  ...props
}: {
  children?: React.ReactNode;
} & React.ComponentProps<"div">) {
  return (
    <div
      className={cn("sticky bottom-0 py-3 bg-background", className)}
      {...props}
    >
      <div
        className={cn(
          "border rounded-md py-2 px-3",
          "grid grid-cols-[max-content_auto_max-content] gap-x-2"
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function ChatToolbarAddonStart({
  children,
  className,
  ...props
}: {
  children?: React.ReactNode;
} & React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "h-10 row-start-1 col-start-1 flex items-center gap-1.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export const ChatToolbarTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<typeof Textarea>
>(({ className, ...props }, ref) => {
  return (
    <Textarea
      ref={ref}
      id="toolbar-input"
      placeholder="Type your message..."
      className={cn(
        "row-span-2 col-start-2 min-h-10 max-h-30 px-1 @md/chat:text-base",
        "border-none shadow-none focus-visible:border-none focus-visible:ring-0 placeholder:whitespace-nowrap resize-none",
        className
      )}
      rows={1}
      {...props}
    />
  );
});

ChatToolbarTextarea.displayName = "ChatToolbarTextarea";

export function ChatToolbarAddonEnd({
  children,
  className,
  ...props
}: {
  children?: React.ReactNode;
} & React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "h-10 row-start-1 col-start-3 flex items-center gap-1 @md/chat:gap-1.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
