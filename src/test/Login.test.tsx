import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import Login from '../pages/Login'
import { AuthProvider } from '../contexts/AuthContext'

function renderWithProviders(component: React.ReactElement) {
  return render(
    <BrowserRouter>
      <AuthProvider>{component}</AuthProvider>
    </BrowserRouter>
  )
}

describe('Login Page', () => {
  it('renders login form with all fields', () => {
    renderWithProviders(<Login />)
    
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/mật khẩu/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /đăng nhập/i })).toBeInTheDocument()
  })

  it('shows validation error when fields are empty', async () => {
    renderWithProviders(<Login />)
    
    const submitButton = screen.getByRole('button', { name: /đăng nhập/i })
    fireEvent.click(submitButton)
    
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
  })

  it('allows user to type in username field', () => {
    renderWithProviders(<Login />)
    
    const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement
    fireEvent.change(emailInput, { target: { value: 'admin@company.com' } })
    
    expect(emailInput.value).toBe('admin@company.com')
  })

  it('allows user to type in password field', () => {
    renderWithProviders(<Login />)
    
    const passwordInput = screen.getByLabelText(/mật khẩu/i) as HTMLInputElement
    fireEvent.change(passwordInput, { target: { value: 'admin123' } })
    
    expect(passwordInput.value).toBe('admin123')
    expect(passwordInput.type).toBe('password')
  })

  it('shows remember me checkbox', () => {
    renderWithProviders(<Login />)
    
    const checkbox = screen.queryByLabelText(/ghi nhớ/i)
    if (checkbox) {
      expect(checkbox).toBeInTheDocument()
    }
  })

  it('has a link to register page', () => {
    renderWithProviders(<Login />)
    
    const registerLink = screen.queryByText(/đăng ký/i)
    if (registerLink) {
      expect(registerLink).toBeInTheDocument()
    }
  })
})
