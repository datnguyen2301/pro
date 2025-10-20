export interface Activity {
  id: string;
  type:
    | "employee_added"
    | "employee_updated"
    | "employee_deleted"
    | "benefit_added"
    | "benefit_updated"
    | "benefit_deleted"
    | "benefit_used"
    | "login"
    | "logout"
    | "settings_updated";
  title: string;
  description: string;
  userId: string;
  userName: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface ActivityContextType {
  activities: Activity[];
  addActivity: (activity: Omit<Activity, "id" | "timestamp">) => void;
  getRecentActivities: (limit?: number) => Activity[];
  getActivitiesByUser: (userId: string) => Activity[];
  clearActivities: () => void;
}
