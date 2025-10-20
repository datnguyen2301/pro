/**
 * Employee entity - represents a company employee
 * This interface matches the employees table in the database
 */
export interface Employee {
  /** Unique identifier (UUID recommended) */
  id: string;
  /** Employee ID code (e.g., "EMP001") */
  employeeCode: string;
  /** Full name of the employee */
  fullName: string;
  /** Email address (used for login) */
  email: string;
  /** Phone number */
  phone: string;
  /** Job title/position */
  position: string;
  /** Department name */
  department: string;
  /** Date when employee was hired (ISO format: YYYY-MM-DD) */
  hireDate: string;
  /** Monthly salary in VND */
  salary: number;
  /** Employment status */
  status: "active" | "inactive";
  /** Profile picture (Base64 encoded or URL) */
  avatar?: string;
}

/**
 * Benefit package types/categories
 * Maps to benefit_type column in database
 */
export type BenefitType =
  | "social_insurance"    // Bảo hiểm xã hội (Social Insurance)
  | "health_insurance"    // Bảo hiểm y tế (Health Insurance)
  | "life_insurance"      // Bảo hiểm nhân thọ (Life Insurance)
  | "education"           // Học tập & Đào tạo (Education & Training)
  | "healthcare";         // Chăm sóc sức khỏe (Healthcare)

/**
 * Benefit Package entity - represents a benefit program available to employees
 * This interface matches the benefit_packages table in the database
 */
export interface BenefitPackage {
  /** Unique identifier (UUID recommended) */
  id: string;
  /** Package name (e.g., "Bảo hiểm sức khỏe cao cấp") */
  name: string;
  /** Category of benefit */
  type: BenefitType;
  /** Detailed description of the benefit package */
  description: string;
  /** Maximum benefit amount in VND */
  maxAmount: number;
  /** Whether package is currently available for registration */
  isActive: boolean;
  /** Date when package was created (ISO format: YYYY-MM-DD) */
  createdDate: string;
}

/**
 * Benefit Usage/Registration entity - tracks employee benefit usage
 * This interface matches the benefit_registrations table in the database
 */
export interface BenefitUsage {
  /** Unique identifier (UUID recommended) */
  id: string;
  /** Foreign key to Employee */
  employeeId: string;
  /** Foreign key to BenefitPackage */
  benefitPackageId: string;
  /** Date when benefit was used/requested (ISO format: YYYY-MM-DD) */
  usageDate: string;
  /** Amount used/requested in VND */
  amount: number;
  /** Description/reason for usage */
  description: string;
  /** Approval status */
  status: "pending" | "approved" | "rejected";
  /** Supporting document URLs or Base64 strings */
  documents?: string[];
  /** User ID of admin who approved/rejected */
  approvedBy?: string;
  /** Date when approved/rejected (ISO format: YYYY-MM-DD) */
  approvedDate?: string;
  /** Admin notes/comments */
  notes?: string;
}

/**
 * Dashboard statistics - aggregated data for reports
 * Returned by GET /api/reports/overview
 */
export interface BenefitStatistics {
  /** Total number of active employees */
  totalEmployees: number;
  /** Total number of benefit packages */
  totalBenefitPackages: number;
  /** Total amount of approved benefits in VND */
  totalUsageAmount: number;
  /** Usage amount grouped by benefit type */
  usageByType: Record<BenefitType, number>;
  /** Monthly usage trend data */
  usageByMonth: Array<{ month: string; amount: number }>;
  /** Most popular benefits */
  topUsedBenefits: Array<{
    benefitName: string;
    count: number;
    amount: number;
  }>;
}

/**
 * Search and filter criteria
 * Used in query parameters for GET requests
 */
export interface SearchFilters {
  /** Search query for employee name or ID */
  employeeQuery?: string;
  /** Search query for benefit name */
  benefitQuery?: string;
  /** Date range filter */
  dateRange?: {
    startDate: string;  // ISO format: YYYY-MM-DD
    endDate: string;    // ISO format: YYYY-MM-DD
  };
  /** Filter by benefit type */
  benefitType?: BenefitType;
  /** Filter by status */
  status?: string;
}
