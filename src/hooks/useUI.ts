import { useContext } from "react";
import { UIContext } from "../contexts/UIContextType";

export function useUI() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error("useUI must be used within UIProvider");
  }
  return context;
}
