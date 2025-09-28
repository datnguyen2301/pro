// Employee Management Types
export interface Employee {
  id: string
  employeeCode: string
  fullName: string
  email: string
  phone: string
  position: string
  department: string
  hireDate: string
  salary: number
  status: 'active' | 'inactive'
  avatar?: string
}

// Benefit Package Types
export type BenefitType = 'social_insurance' | 'health_insurance' | 'life_insurance' | 'education' | 'healthcare'

export interface BenefitPackage {
  id: string
  name: string
  type: BenefitType
  description: string
  maxAmount: number
  isActive: boolean
  createdDate: string
}

// Benefit Usage Types
export interface BenefitUsage {
  id: string
  employeeId: string
  benefitPackageId: string
  usageDate: string
  amount: number
  description: string
  status: 'pending' | 'approved' | 'rejected'
  documents?: string[]
  approvedBy?: string
  approvedDate?: string
  notes?: string
}

// Statistics Types
export interface BenefitStatistics {
  totalEmployees: number
  totalBenefitPackages: number
  totalUsageAmount: number
  usageByType: Record<BenefitType, number>
  usageByMonth: Array<{ month: string; amount: number }>
  topUsedBenefits: Array<{ benefitName: string; count: number; amount: number }>
}

// Search Types
export interface SearchFilters {
  employeeQuery?: string
  benefitQuery?: string
  dateRange?: {
    startDate: string
    endDate: string
  }
  benefitType?: BenefitType
  status?: string
}