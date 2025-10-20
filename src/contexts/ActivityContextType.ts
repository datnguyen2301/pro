import { createContext } from "react";
import type { ActivityContextType } from "../types/activity";

export const ActivityContext = createContext<ActivityContextType | null>(null);
