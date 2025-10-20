import { useContext } from "react";
import { EmployeeNotificationContext } from "../contexts/EmployeeNotificationContextType";

export function useEmployeeNotification() {
  const context = useContext(EmployeeNotificationContext);
  if (!context) {
    throw new Error(
      "useEmployeeNotification must be used within EmployeeNotificationProvider",
    );
  }
  return context;
}
