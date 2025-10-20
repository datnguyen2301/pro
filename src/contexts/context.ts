import { createContext } from "react";
import type { Employee, BenefitPackage, BenefitUsage } from "../types";

export interface AppContextType {
  employees: Employee[];
  benefitPackages: BenefitPackage[];
  benefitUsages: BenefitUsage[];
  loading: boolean;
  error: string | null;

  addEmployee: (employee: Omit<Employee, "id">) => void;
  updateEmployee: (employee: Employee) => void;
  deleteEmployee: (id: string) => void;

  addBenefitPackage: (benefitPackage: Omit<BenefitPackage, "id">) => void;
  updateBenefitPackage: (benefitPackage: BenefitPackage) => void;
  deleteBenefitPackage: (id: string) => void;

  addBenefitUsage: (benefitUsage: Omit<BenefitUsage, "id">) => void;
  updateBenefitUsage: (benefitUsage: BenefitUsage) => void;
  deleteBenefitUsage: (id: string) => void;

  getEmployeeById: (id: string) => Employee | undefined;
  getBenefitPackageById: (id: string) => BenefitPackage | undefined;
  getBenefitUsagesByEmployee: (employeeId: string) => BenefitUsage[];
}

export const AppContext = createContext<AppContextType | undefined>(undefined);
