import { useContext } from "react";
import { NotificationContext } from "../contexts/NotificationContext";
import type { Notification } from "../contexts/NotificationContext";

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within NotificationProvider",
    );
  }
  return context;
}

export function useToast() {
  const { addNotification } = useNotifications();

  return {
    success: (
      title: string,
      message?: string,
      options?: Partial<Notification>,
    ) => addNotification({ type: "success", title, message, ...options }),
    error: (title: string, message?: string, options?: Partial<Notification>) =>
      addNotification({ type: "error", title, message, ...options }),
    warning: (
      title: string,
      message?: string,
      options?: Partial<Notification>,
    ) => addNotification({ type: "warning", title, message, ...options }),
    info: (title: string, message?: string, options?: Partial<Notification>) =>
      addNotification({ type: "info", title, message, ...options }),
  };
}
