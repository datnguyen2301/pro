import { useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import {
  AdminNotificationContext,
  type AdminNotification,
} from "./AdminNotificationContextType";

const STORAGE_KEY = "admin_notifications";

interface AdminNotificationProviderProps {
  children: ReactNode;
}

export function AdminNotificationProvider({
  children,
}: AdminNotificationProviderProps) {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);

  const addNotification = useCallback(
    (notification: Omit<AdminNotification, "id" | "createdAt" | "isRead">) => {
      const newNotification: AdminNotification = {
        ...notification,
        id: `admin-notif-${Date.now()}-${Math.random()}`,
        createdAt: new Date().toISOString(),
        isRead: false,
      };

      setNotifications((prev) => [newNotification, ...prev]);

      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(notification.title, {
          body: notification.message,
          icon: "/vite.svg",
          tag: newNotification.id,
        });
      }
    },
    [],
  );

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setNotifications(JSON.parse(stored));
      } catch (error) {
        console.error("Error loading admin notifications:", error);
      }
    }
  }, []);

  useEffect(() => {
    if (notifications.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    }
  }, [notifications]);

  useEffect(() => {
    const handleAdminNotification = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail) {
        addNotification(customEvent.detail);
      }
    };

    window.addEventListener("admin-notification", handleAdminNotification);

    return () => {
      window.removeEventListener("admin-notification", handleAdminNotification);
    };
  }, [addNotification]);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, isRead: true } : notif)),
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, isRead: true })));
  }, []);

  const clearNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AdminNotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearNotification,
        clearAllNotifications,
      }}
    >
      {children}
    </AdminNotificationContext.Provider>
  );
}
