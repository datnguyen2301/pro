import { describe, it, expect } from 'vitest'

describe('Example Test Suite', () => {
  it('should pass a simple test', () => {
    expect(1 + 1).toBe(2)
  })

  it('should check array equality', () => {
    const arr = [1, 2, 3]
    expect(arr).toEqual([1, 2, 3])
  })

  it('should check object properties', () => {
    const user = { name: 'John', age: 30 }
    expect(user).toHaveProperty('name')
    expect(user.name).toBe('John')
  })

  it('should handle async operations', async () => {
    const promise = Promise.resolve('success')
    await expect(promise).resolves.toBe('success')
  })
})

describe('String Operations', () => {
  it('should concatenate strings', () => {
    expect('Hello' + ' ' + 'World').toBe('Hello World')
  })

  it('should match regex patterns', () => {
    expect('test@example.com').toMatch(/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/)
  })
})

describe('Array Operations', () => {
  it('should filter array items', () => {
    const numbers = [1, 2, 3, 4, 5]
    const evens = numbers.filter(n => n % 2 === 0)
    expect(evens).toEqual([2, 4])
  })

  it('should map array items', () => {
    const numbers = [1, 2, 3]
    const doubled = numbers.map(n => n * 2)
    expect(doubled).toEqual([2, 4, 6])
  })
})
