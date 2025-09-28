import React, { useState, useEffect } from 'react'
import { UIContext } from './UIContextType'
import type { UISettings, Theme, Language } from '../types/ui'

const defaultSettings: UISettings = {
  theme: 'light',
  language: 'vi',
  fontSize: 'medium',
  animations: true
}

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UISettings>(() => {
    const saved = localStorage.getItem('ui_settings')
    if (saved) {
      try {
        return { ...defaultSettings, ...JSON.parse(saved) }
      } catch {
        return defaultSettings
      }
    }
    return defaultSettings
  })

  // Determine if dark mode should be applied
  const isDarkMode = React.useMemo(() => {
    if (settings.theme === 'dark') return true
    if (settings.theme === 'light') return false
    // Auto mode - check system preference
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  }, [settings.theme])

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('ui_settings', JSON.stringify(settings))
  }, [settings])

  // Apply dark mode class to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  // Apply font size class to document
  useEffect(() => {
    const fontSizeClasses = ['text-sm', 'text-base', 'text-lg']
    document.documentElement.classList.remove(...fontSizeClasses)
    
    switch (settings.fontSize) {
      case 'small':
        document.documentElement.classList.add('text-sm')
        break
      case 'large':
        document.documentElement.classList.add('text-lg')
        break
      default:
        document.documentElement.classList.add('text-base')
    }
  }, [settings.fontSize])

  // Apply animations preference
  useEffect(() => {
    if (settings.animations) {
      document.documentElement.classList.remove('motion-reduce')
    } else {
      document.documentElement.classList.add('motion-reduce')
    }
  }, [settings.animations])

  // Listen for system theme changes when in auto mode
  useEffect(() => {
    if (settings.theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      const handleChange = () => {
        // Force re-render by updating a dummy state
        setSettings(prev => ({ ...prev }))
      }
      
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }
  }, [settings.theme])

  const setTheme = (theme: Theme) => {
    setSettings(prev => ({ ...prev, theme }))
  }

  const setLanguage = (language: Language) => {
    setSettings(prev => ({ ...prev, language }))
  }

  const setFontSize = (fontSize: UISettings['fontSize']) => {
    setSettings(prev => ({ ...prev, fontSize }))
  }

  const setAnimations = (animations: boolean) => {
    setSettings(prev => ({ ...prev, animations }))
  }

  const value = {
    settings,
    setTheme,
    setLanguage,
    setFontSize,
    setAnimations,
    isDarkMode
  }

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  )
}