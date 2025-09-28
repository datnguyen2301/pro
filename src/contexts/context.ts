import { createContext } from 'react'
import type { Employee, BenefitPackage, BenefitUsage } from '../types'

// Context interface
export interface AppContextType {
  // State
  employees: Employee[]
  benefitPackages: BenefitPackage[]
  benefitUsages: BenefitUsage[]
  loading: boolean
  error: string | null
  
  // Employee actions
  addEmployee: (employee: Omit<Employee, 'id'>) => void
  updateEmployee: (employee: Employee) => void
  deleteEmployee: (id: string) => void
  
  // Benefit Package actions
  addBenefitPackage: (benefitPackage: Omit<BenefitPackage, 'id'>) => void
  updateBenefitPackage: (benefitPackage: BenefitPackage) => void
  deleteBenefitPackage: (id: string) => void
  
  // Benefit Usage actions
  addBenefitUsage: (benefitUsage: Omit<BenefitUsage, 'id'>) => void
  updateBenefitUsage: (benefitUsage: BenefitUsage) => void
  deleteBenefitUsage: (id: string) => void
  
  // Utility functions
  getEmployeeById: (id: string) => Employee | undefined
  getBenefitPackageById: (id: string) => BenefitPackage | undefined
  getBenefitUsagesByEmployee: (employeeId: string) => BenefitUsage[]
}

// Create context
export const AppContext = createContext<AppContextType | undefined>(undefined)