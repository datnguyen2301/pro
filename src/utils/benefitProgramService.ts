import type { BenefitPackage } from "../types";

const BENEFIT_PROGRAMS_KEY = "benefit_programs_database";
const EMPLOYEE_REGISTRATIONS_KEY = "employee_benefit_registrations";

export interface BenefitRegistration {
  id: string;
  employeeId: string;
  benefitId: string;
  amount: number;
  description: string;
  documents: string[];
  status: "pending" | "approved" | "rejected";
  requestDate: string;
  responseDate?: string;
  responseNote?: string;
}

export const benefitProgramService = {
  getAllPrograms(): BenefitPackage[] {
    try {
      const data = localStorage.getItem(BENEFIT_PROGRAMS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading benefit programs:", error);
      return [];
    }
  },

  getActivePrograms(): BenefitPackage[] {
    return this.getAllPrograms().filter((program) => program.isActive);
  },

  getProgramById(id: string): BenefitPackage | undefined {
    return this.getAllPrograms().find((program) => program.id === id);
  },

  saveProgram(program: BenefitPackage): void {
    try {
      const programs = this.getAllPrograms();
      const existingIndex = programs.findIndex((p) => p.id === program.id);

      if (existingIndex >= 0) {
        programs[existingIndex] = program;
      } else {
        programs.push(program);
      }

      localStorage.setItem(BENEFIT_PROGRAMS_KEY, JSON.stringify(programs));
    } catch (error) {
      console.error("Error saving benefit program:", error);
      throw error;
    }
  },

  deleteProgram(id: string): void {
    try {
      const programs = this.getAllPrograms().filter((p) => p.id !== id);
      localStorage.setItem(BENEFIT_PROGRAMS_KEY, JSON.stringify(programs));
    } catch (error) {
      console.error("Error deleting benefit program:", error);
      throw error;
    }
  },

  syncFromContext(programs: BenefitPackage[]): void {
    try {
      localStorage.setItem(BENEFIT_PROGRAMS_KEY, JSON.stringify(programs));
    } catch (error) {
      console.error("Error syncing benefit programs:", error);
    }
  },

  getEmployeeRegistrations(employeeId: string): BenefitRegistration[] {
    try {
      const data = localStorage.getItem(EMPLOYEE_REGISTRATIONS_KEY);
      const allRegistrations: BenefitRegistration[] = data
        ? JSON.parse(data)
        : [];
      return allRegistrations.filter((r) => r.employeeId === employeeId);
    } catch (error) {
      console.error("Error loading employee registrations:", error);
      return [];
    }
  },

  getAllRegistrations(): BenefitRegistration[] {
    try {
      const data = localStorage.getItem(EMPLOYEE_REGISTRATIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading all registrations:", error);
      return [];
    }
  },

  saveRegistration(registration: BenefitRegistration): void {
    try {
      const registrations = this.getAllRegistrations();
      const existingIndex = registrations.findIndex(
        (r) => r.id === registration.id,
      );

      if (existingIndex >= 0) {
        registrations[existingIndex] = registration;
      } else {
        registrations.push(registration);
      }

      localStorage.setItem(
        EMPLOYEE_REGISTRATIONS_KEY,
        JSON.stringify(registrations),
      );
    } catch (error) {
      console.error("Error saving registration:", error);
      throw error;
    }
  },

  deleteRegistration(id: string): void {
    try {
      const registrations = this.getAllRegistrations().filter(
        (r) => r.id !== id,
      );
      localStorage.setItem(
        EMPLOYEE_REGISTRATIONS_KEY,
        JSON.stringify(registrations),
      );
    } catch (error) {
      console.error("Error deleting registration:", error);
      throw error;
    }
  },

  updateRegistrationStatus(
    id: string,
    status: "approved" | "rejected",
    note?: string,
  ): void {
    try {
      const registrations = this.getAllRegistrations();
      const registration = registrations.find((r) => r.id === id);

      if (registration) {
        registration.status = status;
        registration.responseDate = new Date().toISOString();
        if (note) {
          registration.responseNote = note;
        }
        localStorage.setItem(
          EMPLOYEE_REGISTRATIONS_KEY,
          JSON.stringify(registrations),
        );
      }
    } catch (error) {
      console.error("Error updating registration status:", error);
      throw error;
    }
  },
};
