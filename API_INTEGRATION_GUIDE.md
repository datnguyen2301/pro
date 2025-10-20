# API Integration Guide for Backend Developer

## 🎯 Quick Start

This guide shows you **exactly** how to integrate your backend API with this React frontend.

---

## 📋 Step 1: Create API Client

Create `src/api/client.ts`:

```typescript
/**
 * API client configuration
 * Base URL should point to your backend server
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Generic API request function with error handling
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('auth_token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
}

/**
 * Convenience methods for different HTTP verbs
 */
export const api = {
  get: <T>(endpoint: string) => 
    apiRequest<T>(endpoint, { method: 'GET' }),
    
  post: <T>(endpoint: string, data: any) => 
    apiRequest<T>(endpoint, { 
      method: 'POST', 
      body: JSON.stringify(data) 
    }),
    
  put: <T>(endpoint: string, data: any) => 
    apiRequest<T>(endpoint, { 
      method: 'PUT', 
      body: JSON.stringify(data) 
    }),
    
  delete: <T>(endpoint: string) => 
    apiRequest<T>(endpoint, { method: 'DELETE' }),
};
```

---

## 📋 Step 2: Create Environment Variables

Create `.env` file in project root:

```env
# Backend API URL
VITE_API_URL=http://localhost:3000/api

# Optional: API Key if needed
VITE_API_KEY=your_api_key_here
```

---

## 📋 Step 3: Update AuthContext

**File**: `src/contexts/AuthContext.tsx`

**Replace localStorage login with API call:**

```typescript
// BEFORE (using localStorage):
const login = async (email: string, password: string) => {
  const users = JSON.parse(localStorage.getItem("users") || "[]");
  const user = users.find((u: any) => u.email === email && u.password === password);
  if (user) {
    setUser(user);
    setIsAuthenticated(true);
    localStorage.setItem("auth_user", JSON.stringify(user));
    return true;
  }
  return false;
};

// AFTER (using API):
const login = async (email: string, password: string) => {
  try {
    const response = await api.post<{ token: string; user: User }>('/auth/login', {
      email,
      password,
    });
    
    // Store token
    localStorage.setItem('auth_token', response.token);
    
    // Store user
    setUser(response.user);
    setIsAuthenticated(true);
    localStorage.setItem('auth_user', JSON.stringify(response.user));
    
    return true;
  } catch (error) {
    console.error('Login failed:', error);
    return false;
  }
};
```

---

## 📋 Step 4: Update AppContext

**File**: `src/contexts/AppContext.tsx`

**Replace localStorage with API calls:**

```typescript
// BEFORE (localStorage):
const addEmployee = (employeeData: Omit<Employee, "id">) => {
  const employee: Employee = { ...employeeData, id: generateId() };
  dispatch({ type: "ADD_EMPLOYEE", payload: employee });
};

// AFTER (API):
const addEmployee = async (employeeData: Omit<Employee, "id">) => {
  try {
    const employee = await api.post<Employee>('/employees', employeeData);
    dispatch({ type: "ADD_EMPLOYEE", payload: employee });
    return employee;
  } catch (error) {
    console.error('Failed to add employee:', error);
    throw error;
  }
};

// Update all other CRUD methods similarly:
// - updateEmployee() → PUT /employees/:id
// - deleteEmployee() → DELETE /employees/:id
// - addBenefitPackage() → POST /benefits
// - etc.
```

---

## 📋 Step 5: Load Initial Data

**Add useEffect to load data on mount:**

```typescript
// In AppContext.tsx
useEffect(() => {
  const loadInitialData = async () => {
    try {
      const [employees, benefits, registrations] = await Promise.all([
        api.get<Employee[]>('/employees'),
        api.get<BenefitPackage[]>('/benefits'),
        api.get<BenefitRegistration[]>('/registrations'),
      ]);
      
      dispatch({ type: 'SET_EMPLOYEES', payload: employees });
      dispatch({ type: 'SET_BENEFIT_PACKAGES', payload: benefits });
      dispatch({ type: 'SET_REGISTRATIONS', payload: registrations });
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
  };
  
  if (isAuthenticated) {
    loadInitialData();
  }
}, [isAuthenticated]);
```

---

## 📋 Step 6: Update Service Files

### benefitProgramService.ts

```typescript
// BEFORE (localStorage):
export const benefitProgramService = {
  getAllPrograms(): BenefitPackage[] {
    const programs = localStorage.getItem(STORAGE_KEY);
    return programs ? JSON.parse(programs) : [];
  },
  
  saveProgram(program: BenefitPackage): void {
    const programs = this.getAllPrograms();
    const index = programs.findIndex(p => p.id === program.id);
    if (index >= 0) {
      programs[index] = program;
    } else {
      programs.push(program);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(programs));
  }
};

// AFTER (API):
export const benefitProgramService = {
  async getAllPrograms(): Promise<BenefitPackage[]> {
    return api.get<BenefitPackage[]>('/benefits');
  },
  
  async saveProgram(program: BenefitPackage): Promise<BenefitPackage> {
    if (program.id) {
      return api.put<BenefitPackage>(`/benefits/${program.id}`, program);
    } else {
      return api.post<BenefitPackage>('/benefits', program);
    }
  },
  
  async deleteProgram(id: string): Promise<void> {
    await api.delete(`/benefits/${id}`);
  }
};
```

---

## 📋 Step 7: Handle Errors Globally

**Create error handler:**

```typescript
// src/utils/errorHandler.ts

/**
 * Global error handler for API errors
 */
export function handleApiError(error: any, userMessage?: string) {
  console.error('API Error:', error);
  
  // Show user-friendly message
  const message = userMessage || error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.';
  
  // You can integrate with NotificationContext here
  window.dispatchEvent(new CustomEvent('show-notification', {
    detail: {
      type: 'error',
      title: 'Lỗi',
      message,
    }
  }));
  
  // Handle specific error codes
  if (error.status === 401) {
    // Unauthorized - redirect to login
    localStorage.removeItem('auth_token');
    window.location.href = '/login';
  }
}
```

---

## 📋 Step 8: Add Loading States

**Update components to show loading:**

```typescript
// In any component that fetches data:
const [isLoading, setIsLoading] = useState(false);

const loadData = async () => {
  setIsLoading(true);
  try {
    const data = await api.get('/employees');
    setEmployees(data);
  } catch (error) {
    handleApiError(error, 'Không thể tải dữ liệu nhân viên');
  } finally {
    setIsLoading(false);
  }
};

// In JSX:
{isLoading ? (
  <div>Đang tải...</div>
) : (
  <EmployeeList employees={employees} />
)}
```

---

## 🔄 Complete Example: BenefitPackageManagement

**Before and After comparison:**

```typescript
// ========== BEFORE (localStorage) ==========
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (editingPackage) {
    updateBenefitPackage({ ...formData, id: editingPackage.id });
  } else {
    addBenefitPackage(formData);
  }
  resetFormAndCloseModal();
};

// ========== AFTER (API) ==========
const [isSubmitting, setIsSubmitting] = useState(false);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);
  
  try {
    if (editingPackage) {
      await updateBenefitPackage({ ...formData, id: editingPackage.id });
      addNotification({
        type: 'success',
        title: 'Thành công',
        message: 'Đã cập nhật gói phúc lợi',
      });
    } else {
      await addBenefitPackage(formData);
      addNotification({
        type: 'success',
        title: 'Thành công',
        message: 'Đã thêm gói phúc lợi mới',
      });
    }
    resetFormAndCloseModal();
  } catch (error) {
    handleApiError(error, 'Không thể lưu gói phúc lợi');
  } finally {
    setIsSubmitting(false);
  }
};

// Update button:
<button 
  type="submit" 
  disabled={isSubmitting}
>
  {isSubmitting ? 'Đang lưu...' : (editingPackage ? 'Cập nhật' : 'Thêm mới')}
</button>
```

---

## 🧪 Testing API Integration

### 1. Test with Mock Server

Use **json-server** for quick testing:

```bash
npm install -g json-server

# Create db.json
json-server --watch db.json --port 3000
```

**Sample db.json:**
```json
{
  "employees": [],
  "benefits": [],
  "registrations": []
}
```

### 2. Test with Backend

```bash
# Start your backend
cd backend
npm run dev  # or whatever command

# Start frontend
cd frontend
npm run dev

# Frontend will connect to http://localhost:3000/api
```

---

## ✅ Checklist for Backend Developer

### Authentication
- [ ] POST /api/auth/login - Returns JWT token
- [ ] POST /api/auth/register - Creates new employee
- [ ] POST /api/auth/logout - Invalidates token
- [ ] Middleware to verify JWT on protected routes

### Employee CRUD
- [ ] GET /api/employees - List all employees
- [ ] GET /api/employees/:id - Get single employee
- [ ] POST /api/employees - Create employee
- [ ] PUT /api/employees/:id - Update employee
- [ ] DELETE /api/employees/:id - Delete employee

### Benefit Package CRUD
- [ ] GET /api/benefits - List all benefit packages
- [ ] GET /api/benefits/:id - Get single package
- [ ] POST /api/benefits - Create package
- [ ] PUT /api/benefits/:id - Update package
- [ ] DELETE /api/benefits/:id - Delete package

### Benefit Registrations
- [ ] GET /api/registrations - List all registrations
- [ ] GET /api/registrations/employee/:employeeId - Get employee's registrations
- [ ] POST /api/registrations - Create new registration
- [ ] PUT /api/registrations/:id/approve - Approve registration
- [ ] PUT /api/registrations/:id/reject - Reject registration

### Reports
- [ ] GET /api/reports/overview - Dashboard statistics
- [ ] GET /api/reports/by-department - Grouped by department
- [ ] GET /api/reports/by-benefit-type - Grouped by benefit type

### Additional Features
- [ ] File upload endpoint for avatars
- [ ] Search/filter endpoints with query parameters
- [ ] Pagination support (limit, offset)
- [ ] Sorting support (sortBy, order)

---

## 🔒 Security Recommendations

1. **Password Hashing**
   ```javascript
   // Use bcrypt
   const bcrypt = require('bcrypt');
   const hash = await bcrypt.hash(password, 10);
   ```

2. **JWT Configuration**
   ```javascript
   // Use strong secret
   const jwt = require('jsonwebtoken');
   const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '24h' });
   ```

3. **Input Validation**
   ```javascript
   // Use joi or express-validator
   const { body, validationResult } = require('express-validator');
   ```

4. **CORS Configuration**
   ```javascript
   const cors = require('cors');
   app.use(cors({
     origin: 'http://localhost:5173',
     credentials: true
   }));
   ```

5. **Rate Limiting**
   ```javascript
   const rateLimit = require('express-rate-limit');
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   ```

---

## 📞 Need Help?

**Common Issues:**

1. **CORS Error**
   - Add CORS middleware on backend
   - Check allowed origins

2. **401 Unauthorized**
   - Check if token is being sent in Authorization header
   - Verify JWT secret matches

3. **404 Not Found**
   - Verify API endpoint URLs match
   - Check API_BASE_URL in .env

4. **Network Error**
   - Ensure backend server is running
   - Check backend port matches .env

**Contact:**
- Review ARCHITECTURE.md for data models
- Check inline JSDoc comments in code
- Test endpoints with Postman/Thunder Client first
