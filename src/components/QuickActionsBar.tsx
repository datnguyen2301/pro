import { useState } from 'react'
import {
  PlusIcon,
  UserPlusIcon,
  GiftIcon,
  DocumentPlusIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'

interface QuickActionsBarProps {
  onAddEmployee: () => void
  onAddBenefitPackage: () => void
  onAddUsageRequest: () => void
}

export default function QuickActionsBar({ 
  onAddEmployee, 
  onAddBenefitPackage, 
  onAddUsageRequest 
}: QuickActionsBarProps) {
  const [isOpen, setIsOpen] = useState(false)

  const actions = [
    {
      id: 'employee',
      label: 'Thêm nhân viên',
      icon: UserPlusIcon,
      onClick: onAddEmployee,
      color: 'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
      delay: 'delay-75'
    },
    {
      id: 'benefit',
      label: 'Tạo gói phúc lợi',
      icon: GiftIcon,
      onClick: onAddBenefitPackage,
      color: 'from-green-500 to-green-600 hover:from-green-600 hover:to-green-700',
      delay: 'delay-100'
    },
    {
      id: 'usage',
      label: 'Tạo yêu cầu mới',
      icon: DocumentPlusIcon,
      onClick: onAddUsageRequest,
      color: 'from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700',
      delay: 'delay-150'
    }
  ]

  const handleToggle = () => {
    setIsOpen(!isOpen)
  }

  const handleActionClick = (action: typeof actions[0]) => {
    action.onClick()
    setIsOpen(false)
  }

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {/* Action Items */}
      <div className={`flex flex-col items-end space-y-3 mb-4 transition-all duration-300 ${
        isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}>
        {actions.map((action) => (
          <div
            key={action.id}
            className={`group flex items-center space-x-3 transform transition-all duration-300 ${
              isOpen ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'
            } ${action.delay}`}
          >
            {/* Label */}
            <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap text-sm font-medium">
              {action.label}
            </div>
            
            {/* Action Button */}
            <button
              onClick={() => handleActionClick(action)}
              className={`w-12 h-12 rounded-full bg-gradient-to-r ${action.color} text-white shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200 flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-white focus:ring-opacity-30`}
            >
              <action.icon className="h-6 w-6" />
            </button>
          </div>
        ))}
      </div>

      {/* Main FAB */}
      <button
        onClick={handleToggle}
        className={`w-16 h-16 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-indigo-300 group ${
          isOpen ? 'rotate-45' : 'rotate-0'
        }`}
      >
        {isOpen ? (
          <XMarkIcon className="h-8 w-8 transition-transform duration-300" />
        ) : (
          <PlusIcon className="h-8 w-8 transition-transform duration-300" />
        )}
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-20 backdrop-blur-sm -z-10 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}