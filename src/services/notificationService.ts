// Service để quản lý pending notifications cho employees
// Khi admin tạo gói phúc lợi mới hoặc phê duyệt, notification sẽ được lưu vào đây
// Employee sẽ check khi login và lấy các notification pending

const PENDING_NOTIFICATIONS_KEY = "pending_employee_notifications";

interface PendingNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  actionUrl?: string;
  employeeId?: string; // Nếu null/undefined = gửi cho tất cả employees
  createdAt: string;
}

class NotificationService {
  // Thêm notification vào queue
  addPendingNotification(notification: Omit<PendingNotification, "id" | "createdAt">) {
    const pending = this.getPendingNotifications();
    const newNotification: PendingNotification = {
      ...notification,
      id: `pending-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    
    pending.push(newNotification);
    localStorage.setItem(PENDING_NOTIFICATIONS_KEY, JSON.stringify(pending));
    
    return newNotification;
  }

  // Lấy tất cả pending notifications
  getPendingNotifications(): PendingNotification[] {
    try {
      const stored = localStorage.getItem(PENDING_NOTIFICATIONS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error("Error loading pending notifications:", error);
      return [];
    }
  }

  // Lấy pending notifications cho một employee cụ thể
  getPendingNotificationsForEmployee(employeeId: string): PendingNotification[] {
    const all = this.getPendingNotifications();
    return all.filter(
      (n) => !n.employeeId || n.employeeId === employeeId
    );
  }

  // Xóa notification đã được delivered
  removePendingNotification(notificationId: string) {
    const pending = this.getPendingNotifications();
    const filtered = pending.filter((n) => n.id !== notificationId);
    localStorage.setItem(PENDING_NOTIFICATIONS_KEY, JSON.stringify(filtered));
  }

  // Xóa tất cả pending notifications cho một employee
  clearPendingNotificationsForEmployee(employeeId: string) {
    const pending = this.getPendingNotifications();
    const remaining = pending.filter(
      (n) => n.employeeId && n.employeeId !== employeeId
    );
    localStorage.setItem(PENDING_NOTIFICATIONS_KEY, JSON.stringify(remaining));
  }

  // Xóa tất cả pending notifications
  clearAllPendingNotifications() {
    localStorage.removeItem(PENDING_NOTIFICATIONS_KEY);
  }
}

export const notificationService = new NotificationService();
