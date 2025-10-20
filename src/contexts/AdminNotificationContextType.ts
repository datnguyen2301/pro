import { createContext } from "react";

/**
 * Admin notification object structure
 * Represents a notification in the admin dashboard
 */
export interface AdminNotification {
  /** Unique identifier for the notification */
  id: string;
  /** Title/heading of the notification */
  title: string;
  /** Detailed notification message */
  message: string;
  /** Type of notification for categorization */
  type: "benefit_request" | "employee_update" | "system" | "approval";
  /** ISO timestamp when notification was created */
  createdAt: string;
  /** Whether the notification has been read by admin */
  isRead: boolean;
  /** Optional ID of related entity (e.g., employee ID, request ID) */
  relatedId?: string;
  /** Optional URL to navigate when notification is clicked */
  relatedUrl?: string;
}

/**
 * Context API for managing admin notifications
 * Provides methods to add, read, and clear notifications
 */
export interface AdminNotificationContextType {
  /** Array of all notifications */
  notifications: AdminNotification[];
  /** Count of unread notifications */
  unreadCount: number;
  /** Add a new notification to the list */
  addNotification: (notification: Omit<AdminNotification, "id" | "createdAt" | "isRead">) => void;
  /** Mark a specific notification as read */
  markAsRead: (id: string) => void;
  /** Mark all notifications as read */
  markAllAsRead: () => void;
  /** Remove a specific notification */
  clearNotification: (id: string) => void;
  /** Remove all notifications */
  clearAllNotifications: () => void;
}

export const AdminNotificationContext = createContext<AdminNotificationContextType | undefined>(
  undefined,
);
