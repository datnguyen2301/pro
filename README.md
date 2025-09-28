# Employee Benefits Management System

A modern, professional web application for managing employee benefits built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

### Core Functionality
- **Employee Management**: Complete CRUD operations for employee data
- **Benefit Packages**: Create and manage various benefit packages
- **Benefit Usage Tracking**: Monitor and approve benefit usage requests
- **Dashboard**: Comprehensive overview with statistics and quick actions
- **Authentication**: Secure login/register system with JWT
- **Search**: Global search functionality across all modules

### User Experience
- **Settings Page**: Theme switching (Light/Dark/Auto), Language selection (Vietnamese/English/Japanese), Font size controls, Animation toggles
- **Reports**: Professional reporting interface (currently empty state)
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Modern UI**: Clean, professional interface with smooth animations
- **Dark/Light Theme**: Full theme support with system preference detection

### Technical Features
- **TypeScript**: Full type safety throughout the application
- **Context API**: Centralized state management
- **Activity Tracking**: Track all user actions and system changes
- **Toast Notifications**: User-friendly notifications
- **Error Handling**: Comprehensive error handling and validation

## 🛠️ Tech Stack

- **Frontend**: React 19.1.1 with TypeScript
- **Styling**: Tailwind CSS 4.1.13
- **Icons**: Heroicons React
- **Build Tool**: Vite 7.1.7
- **Routing**: React Router DOM 7.9.1
- **State Management**: React Context API + Hooks
- **Development**: ESLint + TypeScript ESLint

## 📦 Installation

1. Clone the repository:
```bash
git clone https://github.com/datnguyen2301/pro.git
cd pro
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 🎯 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout/         # Layout components (Header, Sidebar)
│   ├── ProtectedRoute.tsx
│   └── GlobalSearchBar.tsx
├── pages/              # Main application pages
│   ├── Dashboard.tsx   # Main dashboard
│   ├── EmployeeManagement.tsx
│   ├── BenefitPackageManagement.tsx
│   ├── BenefitUsageManagement.tsx
│   ├── Reports.tsx     # Reports (empty state)
│   ├── Settings.tsx    # Settings with theme/language
│   ├── SearchManagement.tsx
│   ├── Login.tsx
│   └── Register.tsx
├── contexts/           # React Context providers
│   ├── AuthContext.tsx
│   ├── AppContext.tsx
│   ├── UIContext.tsx
│   ├── ActivityContext.tsx
│   └── NotificationContext.tsx
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
└── utils/              # Utility functions
```

## 🎨 Features Highlight

### Dashboard
- Real-time statistics cards
- Quick action buttons
- Recent activity feed
- Modern card-based layout

### Settings Page
- **Theme Control**: Light, Dark, and Auto modes
- **Language Selection**: Vietnamese, English, Japanese
- **Font Size**: Small, Medium, Large options
- **Animations**: Toggle smooth transitions
- **Real-time Preview**: See changes instantly

### Employee Management
- Add, edit, delete employees
- Department organization
- Status management
- Search and filter capabilities

### Benefit Packages
- Create custom benefit packages
- Set maximum amounts and validity periods
- Category organization
- Usage tracking

### Reports (Empty State)
- Professional empty state design
- Clear guidance for getting started
- Disabled export functionality until data is available

## 🌟 Design Philosophy

This application follows modern web development best practices:

- **Mobile-First**: Responsive design that works on all devices
- **Accessibility**: Proper ARIA labels and keyboard navigation
- **Performance**: Optimized bundle size and lazy loading
- **User Experience**: Intuitive navigation and clear feedback
- **Maintainability**: Clean code architecture with TypeScript

## 📝 Current Status

The application is in active development with core functionality completed:
- ✅ Authentication system
- ✅ Employee management
- ✅ Benefit package management
- ✅ Dashboard with statistics
- ✅ Settings with full theme/language support
- ✅ Professional UI/UX design
- ⏳ Reports functionality (empty state implemented)

## 🤝 Contributing

Feel free to contribute to this project by submitting issues or pull requests.

## 📄 License

This project is open source and available under the MIT License.

---

**Employee Benefits Management System** - Making benefit management simple and efficient! 🎯
