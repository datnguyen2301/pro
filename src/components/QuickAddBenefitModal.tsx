import { useState } from "react";
import { useApp } from "../hooks/useApp";
import {
  XMarkIcon,
  GiftIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import type { BenefitPackage, BenefitType } from "../types";

interface QuickAddBenefitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickAddBenefitModal({
  isOpen,
  onClose,
}: QuickAddBenefitModalProps) {
  const { addBenefitPackage } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "" as BenefitType | "",
    description: "",
    maxAmount: "",
  });

  const benefitTypes = [
    { value: "social_insurance", label: "Bảo hiểm xã hội" },
    { value: "health_insurance", label: "Bảo hiểm y tế" },
    { value: "life_insurance", label: "Bảo hiểm nhân thọ" },
    { value: "education", label: "Giáo dục & đào tạo" },
    { value: "healthcare", label: "Chăm sóc sức khỏe" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const newBenefitPackage: BenefitPackage = {
      id: Date.now().toString(),
      name: formData.name,
      type: formData.type as BenefitType,
      description: formData.description,
      maxAmount: parseInt(formData.maxAmount),
      isActive: true,
      createdDate: new Date().toISOString(),
    };

    addBenefitPackage(newBenefitPackage);

    setIsLoading(false);
    onClose();

    setFormData({
      name: "",
      type: "",
      description: "",
      maxAmount: "",
    });
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <GiftIcon className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                Tạo gói phúc lợi
              </h3>
              <p className="text-sm text-gray-500">Thêm gói phúc lợi mới</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XMarkIcon className="h-6 w-6 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên gói phúc lợi <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <GiftIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Nhập tên gói phúc lợi"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Loại phúc lợi <span className="text-red-500">*</span>
            </label>
            <select
              name="type"
              required
              value={formData.type}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Chọn loại phúc lợi</option>
              {benefitTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mức tối đa <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <CurrencyDollarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="number"
                name="maxAmount"
                required
                value={formData.maxAmount}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Nhập mức tối đa (VNĐ)"
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Số tiền tối đa cho mỗi lần sử dụng gói phúc lợi này
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DocumentTextIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <textarea
                name="description"
                required
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                placeholder="Nhập mô tả chi tiết về gói phúc lợi"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-medium"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Đang tạo...</span>
                </div>
              ) : (
                "Tạo gói phúc lợi"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
