import React, { useReducer, useEffect } from 'react'
import type { AuthState, User, LoginCredentials, RegisterCredentials } from '../types/auth'
import { AuthContext } from './AuthContextType'

type AuthAction = 
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'LOGIN_FAILURE' }
  | { type: 'LOGOUT' }
  | { type: 'REGISTER_START' }
  | { type: 'REGISTER_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'REGISTER_FAILURE' }
  | { type: 'SET_USER'; payload: User }

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  isAuthenticated: false
}

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
    case 'REGISTER_START':
      return { ...state, isLoading: true }
    
    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      return {
        ...state,
        isLoading: false,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true
      }
    
    case 'LOGIN_FAILURE':
    case 'REGISTER_FAILURE':
      return {
        ...state,
        isLoading: false,
        user: null,
        token: null,
        isAuthenticated: false
      }
    
    case 'LOGOUT':
      return initialState
    
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true
      }
    
    default:
      return state
  }
}

// Mock API functions for demo (replace with real API calls)
const mockLogin = async (credentials: LoginCredentials): Promise<{ user: User; token: string }> => {
  await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API delay
  
  if (credentials.email === 'admin@company.com' && credentials.password === 'admin123') {
    return {
      user: {
        id: '1',
        email: 'admin@company.com',
        fullName: 'Quản trị viên',
        role: 'admin',
        department: 'IT',
        createdAt: new Date().toISOString()
      },
      token: 'mock-jwt-token-admin'
    }
  } else if (credentials.email === 'hr@company.com' && credentials.password === 'hr123') {
    return {
      user: {
        id: '2',
        email: 'hr@company.com',
        fullName: 'HR Manager',
        role: 'hr',
        department: 'Human Resources',
        createdAt: new Date().toISOString()
      },
      token: 'mock-jwt-token-hr'
    }
  }
  
  throw new Error('Invalid credentials')
}

const mockRegister = async (credentials: RegisterCredentials): Promise<{ user: User; token: string }> => {
  await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API delay
  
  return {
    user: {
      id: Date.now().toString(),
      email: credentials.email,
      fullName: credentials.fullName,
      role: 'employee',
      department: credentials.department,
      createdAt: new Date().toISOString()
    },
    token: `mock-jwt-token-${Date.now()}`
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Check for stored token on app start
  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token')
    const storedUser = localStorage.getItem('auth_user')
    
    if (storedToken && storedUser) {
      try {
        const user = JSON.parse(storedUser)
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user, token: storedToken } })
      } catch (error) {
        console.error('Failed to parse stored user data:', error)
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
      }
    }
  }, [])

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    dispatch({ type: 'LOGIN_START' })
    
    try {
      const response = await mockLogin(credentials)
      
      // Store in localStorage
      localStorage.setItem('auth_token', response.token)
      localStorage.setItem('auth_user', JSON.stringify(response.user))
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: response })
      return true
    } catch (error) {
      console.error('Login failed:', error)
      dispatch({ type: 'LOGIN_FAILURE' })
      return false
    }
  }

  const register = async (credentials: RegisterCredentials): Promise<boolean> => {
    dispatch({ type: 'REGISTER_START' })
    
    try {
      const response = await mockRegister(credentials)
      
      // Store in localStorage
      localStorage.setItem('auth_token', response.token)
      localStorage.setItem('auth_user', JSON.stringify(response.user))
      
      dispatch({ type: 'REGISTER_SUCCESS', payload: response })
      return true
    } catch (error) {
      console.error('Registration failed:', error)
      dispatch({ type: 'REGISTER_FAILURE' })
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    dispatch({ type: 'LOGOUT' })
  }

  const value = {
    ...state,
    login,
    register,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

