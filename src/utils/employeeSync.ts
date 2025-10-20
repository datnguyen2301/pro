import type { Employee } from "../types";

export interface EmployeeData {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  hireDate: string;
  salary?: number;
  status: "active" | "inactive";
  avatar?: string;
  address?: string;
  birthDate?: string;
}

const EMPLOYEES_KEY = "employees_database";

export const employeeSyncService = {
  getAllEmployees(): EmployeeData[] {
    const data = localStorage.getItem(EMPLOYEES_KEY);
    return data ? JSON.parse(data) : [];
  },

  getEmployeeById(id: string): EmployeeData | null {
    const employees = this.getAllEmployees();
    return employees.find((emp) => emp.id === id) || null;
  },

  getEmployeeByCode(code: string): EmployeeData | null {
    const employees = this.getAllEmployees();
    return employees.find((emp) => emp.employeeCode === code) || null;
  },

  saveEmployee(employee: EmployeeData): void {
    const employees = this.getAllEmployees();
    const index = employees.findIndex((emp) => emp.id === employee.id);

    if (index >= 0) {
      employees[index] = employee;
    } else {
      employees.push(employee);
    }

    localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(employees));

    const profileKey = `employee_profile_${employee.id}`;
    const existingProfile = localStorage.getItem(profileKey);
    if (existingProfile) {
      const profile = JSON.parse(existingProfile);
      const updatedProfile = {
        ...profile,
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        position: employee.position,
        hireDate: employee.hireDate,
      };
      localStorage.setItem(profileKey, JSON.stringify(updatedProfile));
    }
  },

  updateEmployeeProfile(
    id: string,
    profileData: Partial<EmployeeData>,
  ): void {
    const employees = this.getAllEmployees();
    const index = employees.findIndex((emp) => emp.id === id);

    if (index >= 0) {
      employees[index] = {
        ...employees[index],
        ...profileData,
      };
      localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(employees));
    }

    const profileKey = `employee_profile_${id}`;
    const existingProfile = localStorage.getItem(profileKey);
    const updatedProfile = existingProfile
      ? { ...JSON.parse(existingProfile), ...profileData }
      : profileData;
    localStorage.setItem(profileKey, JSON.stringify(updatedProfile));
  },

  deleteEmployee(id: string): void {
    const employees = this.getAllEmployees();
    const filtered = employees.filter((emp) => emp.id !== id);
    localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(filtered));

    localStorage.removeItem(`employee_profile_${id}`);
  },

  syncFromContext(employees: Employee[]): void {
    const employeesData: EmployeeData[] = employees.map((emp) => ({
      id: emp.id,
      employeeCode: emp.employeeCode || emp.id,
      fullName: emp.fullName,
      email: emp.email,
      phone: emp.phone || "",
      position: emp.position,
      department: emp.department,
      hireDate: emp.hireDate,
      salary: emp.salary,
      status: emp.status,
    }));
    localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(employeesData));
  },
};
