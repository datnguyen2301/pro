# Benefits Management System - Architecture Documentation

## 📋 Table of Contents
1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Core Concepts](#core-concepts)
5. [Data Flow](#data-flow)
6. [API Integration Points](#api-integration-points)
7. [State Management](#state-management)

---

## 🎯 Overview

This is a **Benefits Management System** for managing employee benefits (health insurance, education allowance, etc.). The system has two main portals:

- **Admin Portal**: For HR/Admin to manage employees, benefit packages, and approvals
- **Employee Portal**: For employees to view and register for benefits

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.1.1 | UI Framework |
| TypeScript | 5.8.3 | Type Safety |
| Vite | 7.1.7 | Build Tool |
| React Router | 7.1.0 | Routing |
| Tailwind CSS | 4.1.13 | Styling |
| Heroicons | 2.2.0 | Icons |
| Vitest | 3.2.4 | Testing |

---

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ErrorBoundary.tsx       # Error handling wrapper
│   ├── ProtectedRoute.tsx      # Route authentication guard
│   └── Layout/
│       ├── Layout.tsx          # Admin dashboard layout
│       ├── EmployeeLayout.tsx  # Employee portal layout
│       ├── Header.tsx          # Shared header component
│       └── Sidebar.tsx         # Navigation sidebar
│
├── contexts/           # React Context API for state management
│   ├── AuthContext.tsx              # Authentication state
│   ├── AppContext.tsx               # Global app state (employees, benefits)
│   ├── NotificationContext.tsx      # Toast notifications
│   ├── AdminNotificationContext.tsx # Admin notification center
│   └── EmployeeNotificationContext.tsx # Employee notifications
│
├── pages/             # Route components (views)
│   ├── Login.tsx                    # Login page
│   ├── Register.tsx                 # Employee registration
│   ├── Dashboard.tsx                # Admin dashboard
│   ├── EmployeeManagement.tsx       # CRUD for employees
│   ├── BenefitPackageManagement.tsx # CRUD for benefit packages
│   ├── BenefitUsageManagement.tsx   # Track benefit usage
│   ├── BenefitRequestManagement.tsx # Approve/reject requests
│   ├── Reports.tsx                  # Analytics and reports
│   ├── EmployeeDashboard.tsx        # Employee home page
│   ├── EmployeeBenefits.tsx         # View approved benefits
│   └── EmployeeBenefitRegistration.tsx # Register for new benefits
│
├── services/          # Business logic and data services
│   ├── benefitProgramService.ts  # Benefit CRUD operations
│   ├── employeeSyncService.ts    # Employee data sync
│   └── notificationService.ts    # Notification queue management
│
├── hooks/             # Custom React hooks
│   ├── useAuth.ts         # Authentication hook
│   ├── useApp.ts          # Global state hook
│   └── useNotification.ts # Toast notification hook
│
├── types/             # TypeScript type definitions
│   └── index.ts       # Core types (Employee, BenefitPackage, etc.)
│
└── App.tsx            # Root component with routing
```

---

## 🧩 Core Concepts

### 1. Authentication Flow

```typescript
// Login Flow:
1. User enters email + password
2. AuthContext.login() validates credentials
3. User object stored in localStorage
4. Redirect to appropriate portal (admin or employee)

// Protected Routes:
<ProtectedRoute allowedRoles={["admin", "hr"]}>
  <AdminDashboard />
</ProtectedRoute>
```

### 2. Data Models

#### Employee
```typescript
interface Employee {
  id: string;              // Unique identifier
  fullName: string;        // Full name
  email: string;           // Email (used for login)
  password: string;        // Password (plain text - NEEDS HASHING)
  department: string;      // Department name
  position: string;        // Job title
  phone: string;           // Phone number
  salary: number;          // Monthly salary
  status: "active" | "inactive";
  avatar?: string;         // Base64 image data
  employeeCode?: string;   // Employee ID code
}
```

#### BenefitPackage
```typescript
interface BenefitPackage {
  id: string;              // Unique identifier
  name: string;            // Package name
  type: BenefitType;       // Category (insurance, education, etc.)
  description: string;     // Package details
  maxAmount: number;       // Maximum benefit amount (VND)
  isActive: boolean;       // Whether package is available
  createdDate: string;     // ISO date string
}

type BenefitType = 
  | "social_insurance"    // Bảo hiểm xã hội
  | "health_insurance"    // Bảo hiểm y tế
  | "life_insurance"      // Bảo hiểm nhân thọ
  | "education"           // Học tập & Đào tạo
  | "healthcare";         // Chăm sóc sức khỏe
```

#### BenefitRegistration
```typescript
interface BenefitRegistration {
  id: string;              // Unique identifier
  employeeId: string;      // Foreign key to Employee
  benefitId: string;       // Foreign key to BenefitPackage
  amount: number;          // Requested amount
  requestDate: string;     // ISO date string
  status: "pending" | "approved" | "rejected";
  notes?: string;          // Admin notes/reason
  approvedBy?: string;     // Admin who approved/rejected
  approvedDate?: string;   // ISO date string
}
```

---

## 🔄 Data Flow

### Current Implementation (LocalStorage)
```
┌─────────────────────────────────────────────────────┐
│                   LocalStorage                       │
│  ┌──────────────────────────────────────────────┐  │
│  │ employees: Employee[]                         │  │
│  │ benefit_packages: BenefitPackage[]            │  │
│  │ employee_benefit_registrations: Registration[]│  │
│  │ auth_user: User                               │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
         ↕                          ↕
    AppContext               benefitProgramService
         ↕                          ↕
    Components                   Pages
```

### Future Backend Integration

**Replace localStorage with API calls:**

```typescript
// Current (localStorage):
const employees = JSON.parse(localStorage.getItem("employees") || "[]");

// Future (API):
const employees = await fetch("/api/employees").then(r => r.json());
```

---

## 🔌 API Integration Points

### Endpoints Needed for Backend

#### Authentication
```
POST /api/auth/login
  Body: { email: string, password: string }
  Response: { token: string, user: User }

POST /api/auth/register
  Body: Employee (without id)
  Response: { success: boolean, user: User }

POST /api/auth/logout
  Response: { success: boolean }
```

#### Employees
```
GET    /api/employees
  Response: Employee[]

GET    /api/employees/:id
  Response: Employee

POST   /api/employees
  Body: Omit<Employee, "id">
  Response: Employee

PUT    /api/employees/:id
  Body: Partial<Employee>
  Response: Employee

DELETE /api/employees/:id
  Response: { success: boolean }
```

#### Benefit Packages
```
GET    /api/benefits
  Query: ?type=health_insurance&isActive=true
  Response: BenefitPackage[]

GET    /api/benefits/:id
  Response: BenefitPackage

POST   /api/benefits
  Body: Omit<BenefitPackage, "id">
  Response: BenefitPackage

PUT    /api/benefits/:id
  Body: Partial<BenefitPackage>
  Response: BenefitPackage

DELETE /api/benefits/:id
  Response: { success: boolean }
```

#### Benefit Registrations
```
GET    /api/registrations
  Query: ?employeeId=xxx&status=pending
  Response: BenefitRegistration[]

POST   /api/registrations
  Body: { employeeId, benefitId, amount, notes }
  Response: BenefitRegistration

PUT    /api/registrations/:id/approve
  Body: { approvedBy, notes }
  Response: BenefitRegistration

PUT    /api/registrations/:id/reject
  Body: { approvedBy, notes }
  Response: BenefitRegistration

GET    /api/registrations/employee/:employeeId
  Response: BenefitRegistration[]
```

#### Reports & Analytics
```
GET /api/reports/overview
  Response: {
    totalEmployees: number,
    totalBenefits: number,
    totalRegistrations: number,
    totalValue: number,
    pendingCount: number,
    approvedCount: number,
    rejectedCount: number
  }

GET /api/reports/by-department
  Response: Array<{ department: string, count: number, totalValue: number }>

GET /api/reports/by-benefit-type
  Response: Array<{ type: string, count: number, totalValue: number }>
```

---

## 🏗 State Management

### Context Providers Hierarchy

```jsx
<UIProvider>                    // UI state (modals, loading)
  <AuthProvider>                // Authentication
    <AppProvider>               // Global app data
      <NotificationProvider>    // Toast notifications
        <ActivityProvider>      // Activity logs
          <AdminNotificationProvider>      // Admin notifications
            <EmployeeNotificationProvider> // Employee notifications
              <App />
            </EmployeeNotificationProvider>
          </AdminNotificationProvider>
        </ActivityProvider>
      </NotificationProvider>
    </AppProvider>
  </AuthProvider>
</UIProvider>
```

### Key Contexts

#### AuthContext
- **Purpose**: Manage authentication state
- **State**: `user`, `isAuthenticated`
- **Methods**: `login()`, `logout()`, `register()`

#### AppContext
- **Purpose**: Global application data
- **State**: `employees`, `benefitPackages`, `benefitUsages`, `benefitRegistrations`
- **Methods**: `addEmployee()`, `updateEmployee()`, `deleteEmployee()`, etc.

#### NotificationContext
- **Purpose**: Toast notifications (success, error, info)
- **Methods**: `addNotification()`, `removeNotification()`

---

## 🔐 Security Considerations

### Current Issues (Need Backend Fix)

1. **⚠️ Password Storage**: Passwords stored in plain text
   - **Fix**: Hash with bcrypt/argon2 on backend
   
2. **⚠️ No JWT**: Authentication uses localStorage
   - **Fix**: Implement JWT tokens

3. **⚠️ No Input Validation**: Client-side validation only
   - **Fix**: Add server-side validation

4. **⚠️ No Rate Limiting**: No protection against brute force
   - **Fix**: Add rate limiting on login endpoint

5. **⚠️ CORS**: Need proper CORS configuration
   - **Fix**: Configure allowed origins

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in UI mode
npm run test:ui
```

**Test Files**:
- `src/test/Login.test.tsx` - Login form tests
- `src/test/ErrorBoundary.test.tsx` - Error handling tests
- `src/test/example.test.ts` - Example unit tests

---

## 🚀 Running the Project

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

**URLs**:
- Development: http://localhost:5173
- Admin Portal: http://localhost:5173/
- Employee Portal: http://localhost:5173/employee

**Demo Accounts**:
- Admin: admin@company.com / admin123
- HR: hr@company.com / hr123
- Employee: employee@company.com / emp123

---

## 📝 Notes for Backend Developer

### Migration Strategy

1. **Phase 1**: Create database schema matching TypeScript interfaces
2. **Phase 2**: Implement REST API endpoints
3. **Phase 3**: Replace service layer (benefitProgramService, etc.) with API calls
4. **Phase 4**: Add authentication middleware (JWT)
5. **Phase 5**: Implement real-time features (WebSocket for notifications)

### Database Schema Suggestions

```sql
-- Users table (for authentication)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Employees table
CREATE TABLE employees (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  full_name VARCHAR(255) NOT NULL,
  department VARCHAR(100),
  position VARCHAR(100),
  phone VARCHAR(20),
  salary DECIMAL(12,2),
  status VARCHAR(20) DEFAULT 'active',
  avatar TEXT,
  employee_code VARCHAR(50) UNIQUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Benefit packages table
CREATE TABLE benefit_packages (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL,
  description TEXT,
  max_amount DECIMAL(12,2),
  is_active BOOLEAN DEFAULT true,
  created_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Benefit registrations table
CREATE TABLE benefit_registrations (
  id UUID PRIMARY KEY,
  employee_id UUID REFERENCES employees(id),
  benefit_id UUID REFERENCES benefit_packages(id),
  amount DECIMAL(12,2),
  request_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  notes TEXT,
  approved_by UUID REFERENCES users(id),
  approved_date DATE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Key Integration Points

**Files to modify when integrating backend**:
1. `src/services/benefitProgramService.ts` - Replace localStorage with fetch
2. `src/contexts/AuthContext.tsx` - Add JWT token handling
3. `src/contexts/AppContext.tsx` - Replace local state with API calls
4. Create `src/api/client.ts` - Axios/Fetch wrapper with interceptors

---

## 📞 Contact

For questions about the frontend code, please refer to:
- This documentation
- Inline JSDoc comments in code
- Type definitions in `src/types/index.ts`
