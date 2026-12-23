import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { notificationsApi } from "@/api/services";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts";
import { BellIcon, XIcon } from "@/icons";
import { cn } from "@/utils";

interface NotificationItem {
  _id: string;
  title: string;
  body: string;
  type?: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationDropdown() {
  const { user, socket } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(() => {
    if (!user?.id) return;
    notificationsApi
      .list()
      .then((res) => {
        const list: NotificationItem[] = res.data.data || [];
        setItems(list);
        setUnreadCount(list.filter((n) => !n.isRead).length);
      })
      .catch(() => {});
  }, [user?.id]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (!socket) return;
    const onNew = () => loadNotifications();
    socket.on("notification:new", onNew);
    return () => {
      socket.off("notification:new", onNew);
    };
  }, [socket, loadNotifications]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      loadNotifications();
    }
  };

  const handleMarkRead = async (id: string) => {
    await notificationsApi.markRead(id).catch(() => {});
    loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await notificationsApi.markAllRead().catch(() => {});
    loadNotifications();
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon-lg"
            className="relative"
            aria-label="Toggle notifications"
          >
            <span
              className={cn(
                "absolute inset-e-0 -top-0.5 z-10 h-2.5 w-2.5 translate-x-1/2 rounded-full bg-orange-400 rtl:-inset-e-1.5",
                unreadCount === 0 ? "hidden" : "flex"
              )}
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
            </span>
            <BellIcon className="size-auto!" />
          </Button>
        }
      />

      <DropdownMenuContent
        align="end"
        sideOffset={12}
        className="w-87.5 overflow-hidden p-3 sm:w-90.25 dark:bg-[#1E2635]"
      >
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <h5 className="text-title-sm font-semibold text-gray-800 dark:text-gray-200">
              Notifications
            </h5>
            {unreadCount > 0 && (
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                {unreadCount} new
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs font-medium text-brand-500 hover:underline"
              >
                Mark all read
              </button>
            )}
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
            >
              <XIcon className="size-5" />
            </Button>
          </div>
        </div>

        <DropdownMenuSeparator className="my-0" />

        <ScrollArea scrollbars="vertical" className="max-h-88">
          <div className="flex flex-col gap-1 py-2 pe-1">
            {!items.length ? (
              <p className="px-3 py-8 text-center text-xs text-gray-500 dark:text-gray-400">
                No notifications yet.
              </p>
            ) : (
              items.slice(0, 15).map((item) => (
                <DropdownMenuItem
                  key={item._id}
                  onClick={() => !item.isRead && handleMarkRead(item._id)}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-lg p-3 text-start",
                    item.isRead
                      ? "hover:bg-gray-100 dark:hover:bg-white/5"
                      : "bg-brand-50/50 hover:bg-brand-50 dark:bg-brand-500/10 dark:hover:bg-brand-500/15"
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-medium text-gray-800 dark:text-white/90">
                      {item.title}
                    </span>
                    {!item.isRead && (
                      <span className="size-2 shrink-0 rounded-full bg-brand-500" />
                    )}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{item.body}</p>
                  <span className="text-[11px] text-gray-400 dark:text-gray-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </DropdownMenuItem>
              ))
            )}
          </div>
        </ScrollArea>

        <Button
          variant="outline"
          size="default"
          nativeButton={false}
          render={<Link to="/dashboard" />}
          className="mt-2 w-full"
          onClick={() => setIsOpen(false)}
        >
          View Dashboard Overview
        </Button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
