import { createContext } from "react";

export interface EmployeeNotification {
  id: string;
  type: "info" | "success" | "warning" | "error" | "benefit" | "payment";
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

export interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  benefitUpdates: boolean;
  paymentReminders: boolean;
  systemAnnouncements: boolean;
  weeklyReport: boolean;
}

export interface EmployeeNotificationContextType {
  notifications: EmployeeNotification[];
  unreadCount: number;
  settings: NotificationSettings;
  addNotification: (
    notification: Omit<EmployeeNotification, "id" | "timestamp" | "read">,
  ) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAll: () => void;
  updateSettings: (settings: Partial<NotificationSettings>) => void;
}

export const EmployeeNotificationContext =
  createContext<EmployeeNotificationContextType | null>(null);
