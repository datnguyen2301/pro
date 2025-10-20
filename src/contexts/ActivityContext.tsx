import React, { useReducer } from "react";
import { ActivityContext } from "./ActivityContextType";
import type { Activity } from "../types/activity";

interface ActivityState {
  activities: Activity[];
}

type ActivityAction =
  | { type: "ADD_ACTIVITY"; payload: Activity }
  | { type: "CLEAR_ACTIVITIES" };

const initialState: ActivityState = {
  activities: [],
};

function activityReducer(
  state: ActivityState,
  action: ActivityAction,
): ActivityState {
  switch (action.type) {
    case "ADD_ACTIVITY":
      return {
        ...state,
        activities: [action.payload, ...state.activities].slice(0, 100),
      };
    case "CLEAR_ACTIVITIES":
      return {
        ...state,
        activities: [],
      };
    default:
      return state;
  }
}

export function ActivityProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(activityReducer, initialState);

  const addActivity = (activity: Omit<Activity, "id" | "timestamp">) => {
    const newActivity: Activity = {
      ...activity,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };
    dispatch({ type: "ADD_ACTIVITY", payload: newActivity });
  };

  const getRecentActivities = (limit = 10) => {
    return state.activities.slice(0, limit);
  };

  const getActivitiesByUser = (userId: string) => {
    return state.activities.filter((activity) => activity.userId === userId);
  };

  const clearActivities = () => {
    dispatch({ type: "CLEAR_ACTIVITIES" });
  };

  const value = {
    activities: state.activities,
    addActivity,
    getRecentActivities,
    getActivitiesByUser,
    clearActivities,
  };

  return (
    <ActivityContext.Provider value={value}>
      {children}
    </ActivityContext.Provider>
  );
}
