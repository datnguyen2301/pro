import { useContext } from "react";
import { AdminNotificationContext } from "../contexts/AdminNotificationContextType";

export function useAdminNotification() {
  const context = useContext(AdminNotificationContext);
  if (!context) {
    throw new Error(
      "useAdminNotification must be used within AdminNotificationProvider",
    );
  }
  return context;
}
