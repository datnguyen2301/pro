export const translations = {
  vi: {
    // Dashboard
    dashboard: 'Trang chủ',
    quickActions: 'Thao tác nhanh',
    recentActivities: 'Hoạt động gần đây',
    
    // Navigation
    employees: 'Nhân viên',
    benefitPackages: 'Gói phúc lợi',
    benefitUsage: 'Sử dụng phúc lợi',
    reports: 'Báo cáo',
    settings: 'Cài đặt',
    
    // Common
    save: 'Lưu',
    cancel: 'Hủy',
    edit: 'Chỉnh sửa',
    delete: 'Xóa',
    add: 'Thêm',
    search: 'Tìm kiếm',
    
    // Settings
    profile: 'Hồ sơ cá nhân',
    notifications: 'Thông báo',
    appearance: 'Giao diện',
    privacy: 'Quyền riêng tư',
    theme: 'Chủ đề',
    language: 'Ngôn ngữ',
    light: 'Sáng',
    dark: 'Tối',
    auto: 'Tự động',
    
    // Themes
    'Apply changes': 'Áp dụng thay đổi',
    'Theme updated': 'Đã cập nhật giao diện',
    'Language changed': 'Đã thay đổi ngôn ngữ'
  },
  en: {
    // Dashboard
    dashboard: 'Dashboard',
    quickActions: 'Quick Actions',
    recentActivities: 'Recent Activities',
    
    // Navigation
    employees: 'Employees',
    benefitPackages: 'Benefit Packages',
    benefitUsage: 'Benefit Usage',
    reports: 'Reports',
    settings: 'Settings',
    
    // Common
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    search: 'Search',
    
    // Settings
    profile: 'Profile',
    notifications: 'Notifications',
    appearance: 'Appearance',
    privacy: 'Privacy',
    theme: 'Theme',
    language: 'Language',
    light: 'Light',
    dark: 'Dark',
    auto: 'Auto',
    
    // Themes
    'Apply changes': 'Apply changes',
    'Theme updated': 'Theme updated',
    'Language changed': 'Language changed'
  },
  ja: {
    // Dashboard
    dashboard: 'ダッシュボード',
    quickActions: 'クイックアクション',
    recentActivities: '最近のアクティビティ',
    
    // Navigation
    employees: '従業員',
    benefitPackages: '福利厚生パッケージ',
    benefitUsage: '福利厚生の利用',
    reports: 'レポート',
    settings: '設定',
    
    // Common
    save: '保存',
    cancel: 'キャンセル',
    edit: '編集',
    delete: '削除',
    add: '追加',
    search: '検索',
    
    // Settings
    profile: 'プロフィール',
    notifications: '通知',
    appearance: '外観',
    privacy: 'プライバシー',
    theme: 'テーマ',
    language: '言語',
    light: 'ライト',
    dark: 'ダーク',
    auto: '自動',
    
    // Themes
    'Apply changes': '変更を適用',
    'Theme updated': 'テーマが更新されました',
    'Language changed': '言語が変更されました'
  }
} as const

export type TranslationKey = keyof typeof translations.vi