import { useState, useMemo } from 'react'
import { useApp } from '../hooks/useApp'
import type { BenefitPackage, BenefitType } from '../types'
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  GiftIcon,
  FunnelIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline'

const BENEFIT_TYPES: Record<BenefitType, { name: string; icon: string; color: string; description: string }> = {
  social_insurance: {
    name: 'Bảo hiểm xã hội',
    icon: '🛡️',
    color: 'bg-blue-500',
    description: 'Bảo hiểm xã hội bắt buộc theo quy định pháp luật'
  },
  health_insurance: {
    name: 'Bảo hiểm y tế',
    icon: '🏥',
    color: 'bg-green-500',
    description: 'Bảo hiểm y tế và chăm sóc sức khỏe'
  },
  life_insurance: {
    name: 'Bảo hiểm nhân thọ',
    icon: '💼',
    color: 'bg-purple-500',
    description: 'Bảo hiểm nhân thọ và tai nạn'
  },
  education: {
    name: 'Học tập & Đào tạo',
    icon: '📚',
    color: 'bg-orange-500',
    description: 'Hỗ trợ học tập, đào tạo, phát triển kỹ năng'
  },
  healthcare: {
    name: 'Chăm sóc sức khỏe',
    icon: '⚕️',
    color: 'bg-red-500',
    description: 'Khám sức khỏe định kỳ, massage, gym'
  }
}

export default function BenefitPackageManagement() {
  const { benefitPackages, addBenefitPackage, updateBenefitPackage, deleteBenefitPackage } = useApp()
  
  const [showModal, setShowModal] = useState(false)
  const [editingPackage, setEditingPackage] = useState<BenefitPackage | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [showDetailModal, setShowDetailModal] = useState<BenefitPackage | null>(null)
  
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<BenefitType | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  
  const [formData, setFormData] = useState<Omit<BenefitPackage, 'id'>>({
    name: '',
    type: 'social_insurance',
    description: '',
    maxAmount: 0,
    isActive: true,
    createdDate: new Date().toISOString().split('T')[0]
  })

  const filteredPackages = useMemo(() => {
    return benefitPackages.filter(pkg => {
      const matchesSearch = 
        pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.description.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesType = typeFilter === 'all' || pkg.type === typeFilter
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && pkg.isActive) ||
        (statusFilter === 'inactive' && !pkg.isActive)
      
      return matchesSearch && matchesType && matchesStatus
    })
  }, [benefitPackages, searchQuery, typeFilter, statusFilter])

  // Statistics
  const stats = useMemo(() => {
    const total = benefitPackages.length
    const active = benefitPackages.filter(pkg => pkg.isActive).length
    const totalBudget = benefitPackages.reduce((sum, pkg) => sum + pkg.maxAmount, 0)
    const typeDistribution = benefitPackages.reduce((acc, pkg) => {
      acc[pkg.type] = (acc[pkg.type] || 0) + 1
      return acc
    }, {} as Record<BenefitType, number>)

    return { total, active, totalBudget, typeDistribution }
  }, [benefitPackages])

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (editingPackage) {
      updateBenefitPackage({ ...formData, id: editingPackage.id })
    } else {
      addBenefitPackage(formData)
      
      // Trigger notification cho employee đang online (cross-tab)
      const typeLabel = BENEFIT_TYPES[formData.type].name
      const notifData = {
        title: "🎉 Gói phúc lợi mới có sẵn!",
        message: `${typeLabel}: "${formData.name}" - Hạn mức ${formData.maxAmount.toLocaleString("vi-VN")}₫. ${formData.description}`,
        type: "benefit",
        actionUrl: "/employee/register-benefit",
        timestamp: Date.now(),
      }
      
      localStorage.setItem("new_benefit_notification", JSON.stringify(notifData))
      setTimeout(() => localStorage.removeItem("new_benefit_notification"), 100)
    }
    
    resetForm()
  }

  // Reset form and close modal
  const resetForm = () => {
    setFormData({
      name: '',
      type: 'social_insurance',
      description: '',
      maxAmount: 0,
      isActive: true,
      createdDate: new Date().toISOString().split('T')[0]
    })
    setEditingPackage(null)
    setShowModal(false)
  }

  // Handle edit
  const handleEdit = (pkg: BenefitPackage) => {
    setFormData(pkg)
    setEditingPackage(pkg)
    setShowModal(true)
  }

  // Handle delete
  const handleDelete = (id: string) => {
    deleteBenefitPackage(id)
    setShowDeleteConfirm(null)
  }

  // Toggle status
  const toggleStatus = (pkg: BenefitPackage) => {
    updateBenefitPackage({ ...pkg, isActive: !pkg.isActive })
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quản lý gói phúc lợi</h1>
            <p className="mt-2 text-gray-600">
              Quản lý các gói phúc lợi cho nhân viên trong công ty
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            Tạo gói phúc lợi
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <GiftIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Tổng số gói</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <EyeIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Đang hoạt động</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <span className="text-lg">💰</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Tổng ngân sách</p>
              <p className="text-xl font-bold text-gray-900">{stats.totalBudget.toLocaleString('vi-VN')} VNĐ</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <span className="text-lg">📊</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Loại phổ biến nhất</p>
              <p className="text-sm font-bold text-gray-900">
                {Object.entries(stats.typeDistribution).length > 0 
                  ? BENEFIT_TYPES[Object.entries(stats.typeDistribution).sort(([,a], [,b]) => b - a)[0][0] as BenefitType]?.name 
                  : 'Chưa có dữ liệu'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm gói phúc lợi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          {/* Type Filter */}
          <div className="relative">
            <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as BenefitType | 'all')}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
            >
              <option value="all">Tất cả loại</option>
              {Object.entries(BENEFIT_TYPES).map(([key, config]) => (
                <option key={key} value={key}>{config.name}</option>
              ))}
            </select>
          </div>
          
          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="inactive">Tạm dừng</option>
            </select>
          </div>
          
          {/* Clear Filters */}
          <div>
            <button
              onClick={() => {
                setSearchQuery('')
                setTypeFilter('all')
                setStatusFilter('all')
              }}
              className="w-full px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>
        
        {/* Results count */}
        <div className="mt-4 text-sm text-gray-600">
          Hiển thị {filteredPackages.length} / {benefitPackages.length} gói phúc lợi
        </div>
      </div>

      {/* Benefit Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPackages.length === 0 ? (
          <div className="col-span-full bg-white rounded-lg shadow-sm border p-12 text-center">
            <GiftIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Không tìm thấy gói phúc lợi</h3>
            <p className="mt-1 text-sm text-gray-500">
              {benefitPackages.length === 0 
                ? 'Chưa có gói phúc lợi nào trong hệ thống.' 
                : 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.'}
            </p>
            {benefitPackages.length === 0 && (
              <div className="mt-6">
                <button
                  onClick={() => setShowModal(true)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Tạo gói phúc lợi đầu tiên
                </button>
              </div>
            )}
          </div>
        ) : (
          filteredPackages.map((pkg) => {
            const typeConfig = BENEFIT_TYPES[pkg.type]
            return (
              <div key={pkg.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className={`p-2 ${typeConfig.color} bg-opacity-10 rounded-lg`}>
                        <span className="text-lg">{typeConfig.icon}</span>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-lg font-medium text-gray-900">{pkg.name}</h3>
                        <p className="text-sm text-gray-500">{typeConfig.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleStatus(pkg)}
                        className={`p-1 rounded ${pkg.isActive ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-50'}`}
                        title={pkg.isActive ? 'Tạm dừng' : 'Kích hoạt'}
                      >
                        {pkg.isActive ? <EyeIcon className="h-4 w-4" /> : <EyeSlashIcon className="h-4 w-4" />}
                      </button>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        pkg.isActive 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {pkg.isActive ? 'Hoạt động' : 'Tạm dừng'}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {pkg.description || typeConfig.description}
                  </p>
                  <div className="mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Mức tối đa</span>
                      <span className="text-lg font-bold text-blue-600">
                        {pkg.maxAmount.toLocaleString('vi-VN')} VNĐ
                      </span>
                    </div>
                  </div>

                  {/* Created Date */}
                  <div className="mb-4 text-xs text-gray-500">
                    Tạo ngày: {new Date(pkg.createdDate).toLocaleDateString('vi-VN')}
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t">
                    <button
                      onClick={() => setShowDetailModal(pkg)}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Xem chi tiết
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(pkg)}
                        className="text-gray-600 hover:text-blue-600 p-1 rounded hover:bg-blue-50"
                        title="Chỉnh sửa"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(pkg.id)}
                        className="text-gray-600 hover:text-red-600 p-1 rounded hover:bg-red-50"
                        title="Xóa"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingPackage ? 'Chỉnh sửa gói phúc lợi' : 'Tạo gói phúc lợi mới'}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Package Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tên gói phúc lợi *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Bảo hiểm xã hội cơ bản"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Loại phúc lợi *
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as BenefitType }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {Object.entries(BENEFIT_TYPES).map(([key, config]) => (
                      <option key={key} value={key}>{config.icon} {config.name}</option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    {BENEFIT_TYPES[formData.type].description}
                  </p>
                </div>

                {/* Max Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mức tối đa (VNĐ) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.maxAmount}
                    onChange={(e) => setFormData(prev => ({ ...prev, maxAmount: Number(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="5000000"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Số tiền tối đa mà nhân viên có thể sử dụng từ gói phúc lợi này
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mô tả chi tiết
                  </label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Mô tả chi tiết về gói phúc lợi này..."
                  />
                </div>

                {/* Created Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ngày tạo *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.createdDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, createdDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                    <span className="ml-2 text-sm text-gray-700">Gói phúc lợi đang hoạt động</span>
                  </label>
                </div>

                {/* Form Actions */}
                <div className="flex gap-3 pt-6">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                  >
                    {editingPackage ? 'Cập nhật' : 'Tạo gói phúc lợi'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-medium transition-colors"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Chi tiết gói phúc lợi</h2>
                <button
                  onClick={() => setShowDetailModal(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Header Info */}
                <div className="flex items-center">
                  <div className={`p-3 ${BENEFIT_TYPES[showDetailModal.type].color} bg-opacity-10 rounded-lg`}>
                    <span className="text-2xl">{BENEFIT_TYPES[showDetailModal.type].icon}</span>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-2xl font-bold text-gray-900">{showDetailModal.name}</h3>
                    <p className="text-gray-600">{BENEFIT_TYPES[showDetailModal.type].name}</p>
                  </div>
                </div>
                <div>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                    showDetailModal.isActive 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {showDetailModal.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
                  </span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Mô tả</h4>
                  <p className="text-gray-600">
                    {showDetailModal.description || BENEFIT_TYPES[showDetailModal.type].description}
                  </p>
                </div>

                {/* Max Amount */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Mức tối đa</h4>
                  <p className="text-2xl font-bold text-blue-600">
                    {showDetailModal.maxAmount.toLocaleString('vi-VN')} VNĐ
                  </p>
                </div>

                {/* Created Date */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Ngày tạo</h4>
                  <p className="text-gray-600">
                    {new Date(showDetailModal.createdDate).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <div className="flex gap-3 pt-6">
                  <button
                    onClick={() => {
                      setShowDetailModal(null)
                      handleEdit(showDetailModal)
                    }}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                  >
                    Chỉnh sửa
                  </button>
                  <button
                    onClick={() => setShowDetailModal(null)}
                    className="flex-1 px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-medium transition-colors"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
              <TrashIcon className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 text-center mb-2">
              Xác nhận xóa gói phúc lợi
            </h3>
            <p className="text-sm text-gray-500 text-center mb-6">
              Bạn có chắc chắn muốn xóa gói phúc lợi này? Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors"
              >
                Xóa
              </button>
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-medium transition-colors"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
