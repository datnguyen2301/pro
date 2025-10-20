import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ErrorBoundary from '../components/ErrorBoundary'

function ThrowError(): React.ReactElement {
  throw new Error('Test error')
  return <div>Never rendered</div>
}

function WorkingComponent() {
  return <div>Working Component</div>
}

describe('ErrorBoundary', () => {
  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <WorkingComponent />
      </ErrorBoundary>
    )
    
    expect(screen.getByText('Working Component')).toBeInTheDocument()
  })

  it('renders error UI when child component throws error', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )
    
    expect(screen.getByText(/có lỗi xảy ra/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /tải lại trang/i })).toBeInTheDocument()
    
    spy.mockRestore()
  })

  it('shows error details in development mode', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    
    const originalEnv = process.env.NODE_ENV
    process.env.NODE_ENV = 'development'
    
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )
    
    const detailsSection = screen.queryByText(/chi tiết lỗi/i)
    expect(detailsSection).toBeInTheDocument()
    
    process.env.NODE_ENV = originalEnv
    spy.mockRestore()
  })

  it('renders custom fallback UI when provided', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    
    const CustomFallback = <div>Custom Error Message</div>
    
    render(
      <ErrorBoundary fallback={CustomFallback}>
        <ThrowError />
      </ErrorBoundary>
    )
    
    expect(screen.getByText('Custom Error Message')).toBeInTheDocument()
    
    spy.mockRestore()
  })
})
