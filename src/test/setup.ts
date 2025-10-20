import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
})

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
})

const localStorageMock = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
global.localStorage = localStorageMock as any

declare global {
  const vi: typeof import('vitest')['vi']
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(global as any).vi = vi
