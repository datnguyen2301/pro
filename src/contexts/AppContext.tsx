import { useReducer, useEffect } from "react";
import type { ReactNode } from "react";
import type { Employee, BenefitPackage, BenefitUsage } from "../types";
import { AppContext, type AppContextType } from "./context";
import { benefitProgramService } from "../utils/benefitProgramService";

interface AppState {
  employees: Employee[];
  benefitPackages: BenefitPackage[];
  benefitUsages: BenefitUsage[];
  loading: boolean;
  error: string | null;
}

type AppAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "ADD_EMPLOYEE"; payload: Employee }
  | { type: "UPDATE_EMPLOYEE"; payload: Employee }
  | { type: "DELETE_EMPLOYEE"; payload: string }
  | { type: "SET_EMPLOYEES"; payload: Employee[] }
  | { type: "ADD_BENEFIT_PACKAGE"; payload: BenefitPackage }
  | { type: "UPDATE_BENEFIT_PACKAGE"; payload: BenefitPackage }
  | { type: "DELETE_BENEFIT_PACKAGE"; payload: string }
  | { type: "SET_BENEFIT_PACKAGES"; payload: BenefitPackage[] }
  | { type: "ADD_BENEFIT_USAGE"; payload: BenefitUsage }
  | { type: "UPDATE_BENEFIT_USAGE"; payload: BenefitUsage }
  | { type: "DELETE_BENEFIT_USAGE"; payload: string }
  | { type: "SET_BENEFIT_USAGES"; payload: BenefitUsage[] };

const initialState: AppState = {
  employees: [],
  benefitPackages: [],
  benefitUsages: [],
  loading: false,
  error: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };

    case "SET_ERROR":
      return { ...state, error: action.payload };

    case "SET_EMPLOYEES":
      return { ...state, employees: action.payload };

    case "ADD_EMPLOYEE":
      return { ...state, employees: [...state.employees, action.payload] };

    case "UPDATE_EMPLOYEE":
      return {
        ...state,
        employees: state.employees.map((emp) =>
          emp.id === action.payload.id ? action.payload : emp,
        ),
      };

    case "DELETE_EMPLOYEE":
      return {
        ...state,
        employees: state.employees.filter((emp) => emp.id !== action.payload),
      };

    case "SET_BENEFIT_PACKAGES":
      return { ...state, benefitPackages: action.payload };

    case "ADD_BENEFIT_PACKAGE":
      return {
        ...state,
        benefitPackages: [...state.benefitPackages, action.payload],
      };

    case "UPDATE_BENEFIT_PACKAGE":
      return {
        ...state,
        benefitPackages: state.benefitPackages.map((pkg) =>
          pkg.id === action.payload.id ? action.payload : pkg,
        ),
      };

    case "DELETE_BENEFIT_PACKAGE":
      return {
        ...state,
        benefitPackages: state.benefitPackages.filter(
          (pkg) => pkg.id !== action.payload,
        ),
      };

    case "SET_BENEFIT_USAGES":
      return { ...state, benefitUsages: action.payload };

    case "ADD_BENEFIT_USAGE":
      return {
        ...state,
        benefitUsages: [...state.benefitUsages, action.payload],
      };

    case "UPDATE_BENEFIT_USAGE":
      return {
        ...state,
        benefitUsages: state.benefitUsages.map((usage) =>
          usage.id === action.payload.id ? action.payload : usage,
        ),
      };

    case "DELETE_BENEFIT_USAGE":
      return {
        ...state,
        benefitUsages: state.benefitUsages.filter(
          (usage) => usage.id !== action.payload,
        ),
      };

    default:
      return state;
  }
}

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const generateId = () =>
    Date.now().toString() + Math.random().toString(36).substr(2, 9);

  useEffect(() => {
    benefitProgramService.syncFromContext(state.benefitPackages);
  }, [state.benefitPackages]);

  const addEmployee = (employeeData: Omit<Employee, "id">) => {
    const employee: Employee = { ...employeeData, id: generateId() };
    dispatch({ type: "ADD_EMPLOYEE", payload: employee });
  };

  const updateEmployee = (employee: Employee) => {
    dispatch({ type: "UPDATE_EMPLOYEE", payload: employee });
  };

  const deleteEmployee = (id: string) => {
    dispatch({ type: "DELETE_EMPLOYEE", payload: id });
  };

  const addBenefitPackage = (packageData: Omit<BenefitPackage, "id">) => {
    const benefitPackage: BenefitPackage = { ...packageData, id: generateId() };
    dispatch({ type: "ADD_BENEFIT_PACKAGE", payload: benefitPackage });
    
    benefitProgramService.saveProgram(benefitPackage);
    
    window.dispatchEvent(new CustomEvent("benefit-programs-updated"));
    localStorage.setItem("benefit_programs_update_trigger", Date.now().toString());
    setTimeout(() => localStorage.removeItem("benefit_programs_update_trigger"), 100);
  };

  const updateBenefitPackage = (benefitPackage: BenefitPackage) => {
    dispatch({ type: "UPDATE_BENEFIT_PACKAGE", payload: benefitPackage });
    
    benefitProgramService.saveProgram(benefitPackage);
    
    window.dispatchEvent(new CustomEvent("benefit-programs-updated"));
    localStorage.setItem("benefit_programs_update_trigger", Date.now().toString());
    setTimeout(() => localStorage.removeItem("benefit_programs_update_trigger"), 100);
  };

  const deleteBenefitPackage = (id: string) => {
    dispatch({ type: "DELETE_BENEFIT_PACKAGE", payload: id });
    
    benefitProgramService.deleteProgram(id);
    
    window.dispatchEvent(new CustomEvent("benefit-programs-updated"));
    localStorage.setItem("benefit_programs_update_trigger", Date.now().toString());
    setTimeout(() => localStorage.removeItem("benefit_programs_update_trigger"), 100);
  };

  const addBenefitUsage = (usageData: Omit<BenefitUsage, "id">) => {
    const benefitUsage: BenefitUsage = { ...usageData, id: generateId() };
    dispatch({ type: "ADD_BENEFIT_USAGE", payload: benefitUsage });
  };

  const updateBenefitUsage = (benefitUsage: BenefitUsage) => {
    dispatch({ type: "UPDATE_BENEFIT_USAGE", payload: benefitUsage });
  };

  const deleteBenefitUsage = (id: string) => {
    dispatch({ type: "DELETE_BENEFIT_USAGE", payload: id });
  };

  const getEmployeeById = (id: string) => {
    return state.employees.find((emp) => emp.id === id);
  };

  const getBenefitPackageById = (id: string) => {
    return state.benefitPackages.find((pkg) => pkg.id === id);
  };

  const getBenefitUsagesByEmployee = (employeeId: string) => {
    return state.benefitUsages.filter(
      (usage) => usage.employeeId === employeeId,
    );
  };

  const contextValue: AppContextType = {
    ...state,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    addBenefitPackage,
    updateBenefitPackage,
    deleteBenefitPackage,
    addBenefitUsage,
    updateBenefitUsage,
    deleteBenefitUsage,
    getEmployeeById,
    getBenefitPackageById,
    getBenefitUsagesByEmployee,
  };

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
}
