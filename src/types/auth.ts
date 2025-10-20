export interface User {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "hr" | "employee";
  avatar?: string;
  department: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  fullName: string;
  department: string;
  confirmPassword: string;
  avatar?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  message: string;
}
