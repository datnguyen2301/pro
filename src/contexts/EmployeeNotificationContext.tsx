import { useState, useCallback, useEffect } from "react";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import { notificationService } from "../services/notificationService";
import {
  EmployeeNotificationContext,
  type EmployeeNotification,
  type NotificationSettings,
} from "./EmployeeNotificationContextType";

interface EmployeeNotificationProviderProps {
  children: ReactNode;
}

export function EmployeeNotificationProvider({
  children,
}: EmployeeNotificationProviderProps) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<EmployeeNotification[]>(
    [],
  );

  const [settings, setSettings] = useState<NotificationSettings>(() => {
    const stored = localStorage.getItem("employee_notification_settings");
    return stored
      ? JSON.parse(stored)
      : {
          emailNotifications: true,
          pushNotifications: true,
          benefitUpdates: true,
          paymentReminders: true,
          systemAnnouncements: true,
          weeklyReport: false,
        };
  });

  const shouldShowNotification = useCallback(
    (type: EmployeeNotification["type"]) => {
      switch (type) {
        case "benefit":
          return settings.benefitUpdates;
        case "payment":
          return settings.paymentReminders;
        case "info":
        case "success":
        case "warning":
        case "error":
          return settings.systemAnnouncements;
        default:
          return true;
      }
    },
    [settings],
  );

  const addNotification = useCallback(
    (notification: Omit<EmployeeNotification, "id" | "timestamp" | "read">) => {
      if (!shouldShowNotification(notification.type)) {
        return;
      }

      const newNotification: EmployeeNotification = {
        ...notification,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        read: false,
      };

      setNotifications((prev) => [newNotification, ...prev]);

      // Show in-page toast notification ONLY for employees (not admin)
      if (user?.role === "employee") {
        showToastNotification(notification.title, notification.message);
      }

      // Browser notification (if enabled)
      if (settings.pushNotifications && "Notification" in window) {
        if (Notification.permission === "granted") {
          new Notification(notification.title, {
            body: notification.message,
            icon: "/vite.svg",
          });
        } else if (Notification.permission !== "denied") {
          Notification.requestPermission().then((permission) => {
            if (permission === "granted") {
              new Notification(notification.title, {
                body: notification.message,
                icon: "/vite.svg",
              });
            }
          });
        }
      }
    },
    [settings, shouldShowNotification, user],
  );

  // Show toast notification on page
  const showToastNotification = (title: string, message: string) => {
    const toast = document.createElement("div");
    toast.className = "fixed top-4 right-4 z-50 bg-white rounded-lg shadow-2xl border border-blue-200 p-4 max-w-sm animate-slide-in";
    toast.innerHTML = `
      <div class="flex items-start space-x-3">
        <div class="flex-shrink-0">
          <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
            </svg>
          </div>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-semibold text-gray-900">${title}</p>
          <p class="text-sm text-gray-600 mt-1">${message}</p>
        </div>
        <button class="flex-shrink-0 text-gray-400 hover:text-gray-600" onclick="this.parentElement.parentElement.remove()">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
          </svg>
        </button>
      </div>
    `;
    
    document.body.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      toast.style.animation = "slide-out 0.3s ease-out";
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  };

  useEffect(() => {
    const handleEmployeeNotification = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail && user) {
        if (
          !customEvent.detail.employeeId ||
          customEvent.detail.employeeId === user.id
        ) {
          const notificationType =
            customEvent.detail.type === "approval" ||
            customEvent.detail.type === "rejection"
              ? "success"
              : customEvent.detail.type || "info";
          addNotification({
            title: customEvent.detail.title,
            message: customEvent.detail.message,
            type: notificationType,
            actionUrl: customEvent.detail.actionUrl,
          });
        }
      }
    };

    // Listen for storage events (cross-tab notifications)
    const handleStorageNotification = (e: StorageEvent) => {
      if (e.key === "new_benefit_notification" && e.newValue && user?.role === "employee") {
        try {
          const notifData = JSON.parse(e.newValue);
          addNotification({
            title: notifData.title,
            message: notifData.message,
            type: notifData.type || "info",
            actionUrl: notifData.actionUrl,
          });
        } catch (error) {
          console.error("Error parsing notification:", error);
        }
      }
    };

    window.addEventListener(
      "employee-notification",
      handleEmployeeNotification,
    );
    window.addEventListener("storage", handleStorageNotification);

    return () => {
      window.removeEventListener(
        "employee-notification",
        handleEmployeeNotification,
      );
      window.removeEventListener("storage", handleStorageNotification);
    };
  }, [user, addNotification]);

  // Load notifications from localStorage
  useEffect(() => {
    if (user) {
      const storageKey = `employee_notifications_${user.id}`;
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setNotifications(parsed.map((n: EmployeeNotification) => ({
            ...n,
            timestamp: new Date(n.timestamp),
          })));
        } catch (error) {
          console.error("Error loading employee notifications:", error);
        }
      }

      // Check for pending notifications
      const pendingNotifs = notificationService.getPendingNotificationsForEmployee(user.id);
      
      if (pendingNotifs.length > 0) {
        pendingNotifs.forEach((pending) => {
          addNotification({
            title: pending.title,
            message: pending.message,
            type: pending.type as EmployeeNotification["type"],
            actionUrl: pending.actionUrl,
          });
          
          notificationService.removePendingNotification(pending.id);
        });
      }
    }
  }, [user, addNotification]);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    if (user && notifications.length > 0) {
      const storageKey = `employee_notifications_${user.id}`;
      localStorage.setItem(storageKey, JSON.stringify(notifications));
    }
  }, [user, notifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateSettings = useCallback(
    (newSettings: Partial<NotificationSettings>) => {
      const updated = { ...settings, ...newSettings };
      setSettings(updated);
      localStorage.setItem(
        "employee_notification_settings",
        JSON.stringify(updated),
      );
    },
    [settings],
  );

  return (
    <EmployeeNotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        settings,
        addNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearAll,
        updateSettings,
      }}
    >
      {children}
    </EmployeeNotificationContext.Provider>
  );
}
