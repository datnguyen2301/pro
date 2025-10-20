import { useState } from "react";
import { useApp } from "../hooks/useApp";
import {
  XMarkIcon,
  DocumentPlusIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  UserIcon,
  GiftIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import type { BenefitUsage } from "../types";

interface QuickAddUsageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickAddUsageModal({
  isOpen,
  onClose,
}: QuickAddUsageModalProps) {
  const { employees, benefitPackages, addBenefitUsage } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: "",
    benefitPackageId: "",
    usageDate: new Date().toISOString().split("T")[0],
    amount: "",
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const newUsage: BenefitUsage = {
      id: Date.now().toString(),
      employeeId: formData.employeeId,
      benefitPackageId: formData.benefitPackageId,
      usageDate: formData.usageDate,
      amount: parseInt(formData.amount),
      description: formData.description,
      status: "pending",
      documents: [],
    };

    addBenefitUsage(newUsage);

    setIsLoading(false);
    onClose();

    setFormData({
      employeeId: "",
      benefitPackageId: "",
      usageDate: new Date().toISOString().split("T")[0],
      amount: "",
      description: "",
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

  const selectedBenefitPackage = benefitPackages.find(
    (pkg) => pkg.id === formData.benefitPackageId,
  );
  const selectedEmployee = employees.find(
    (emp) => emp.id === formData.employeeId,
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <DocumentPlusIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                Tạo yêu cầu sử dụng
              </h3>
              <p className="text-sm text-gray-500">
                Yêu cầu sử dụng phúc lợi mới
              </p>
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
              Nhân viên <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <select
                name="employeeId"
                required
                value={formData.employeeId}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="">Chọn nhân viên</option>
                {employees
                  .filter((emp) => emp.status === "active")
                  .map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.fullName} - {employee.position}
                    </option>
                  ))}
              </select>
            </div>
            {selectedEmployee && (
              <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700">
                  <strong>{selectedEmployee.fullName}</strong> •{" "}
                  {selectedEmployee.department}
                </p>
                <p className="text-xs text-blue-600">
                  {selectedEmployee.email}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gói phúc lợi <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <GiftIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <select
                name="benefitPackageId"
                required
                value={formData.benefitPackageId}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="">Chọn gói phúc lợi</option>
                {benefitPackages
                  .filter((pkg) => pkg.isActive)
                  .map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} (Tối đa:{" "}
                      {pkg.maxAmount.toLocaleString("vi-VN")} VNĐ)
                    </option>
                  ))}
              </select>
            </div>
            {selectedBenefitPackage && (
              <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-700">
                  <strong>{selectedBenefitPackage.name}</strong>
                </p>
                <p className="text-xs text-green-600">
                  {selectedBenefitPackage.description}
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Mức tối đa:{" "}
                  {selectedBenefitPackage.maxAmount.toLocaleString("vi-VN")} VNĐ
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngày sử dụng <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="date"
                name="usageDate"
                required
                value={formData.usageDate}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Số tiền yêu cầu <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <CurrencyDollarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="number"
                name="amount"
                required
                value={formData.amount}
                onChange={handleChange}
                max={selectedBenefitPackage?.maxAmount || undefined}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="Nhập số tiền yêu cầu (VNĐ)"
              />
            </div>
            {selectedBenefitPackage &&
              formData.amount &&
              parseInt(formData.amount) > selectedBenefitPackage.maxAmount && (
                <p className="mt-1 text-xs text-red-600">
                  Số tiền yêu cầu vượt quá mức tối đa của gói phúc lợi
                </p>
              )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả chi tiết <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DocumentTextIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <textarea
                name="description"
                required
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
                placeholder="Mô tả lý do và chi tiết yêu cầu sử dụng phúc lợi"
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
              disabled={
                isLoading ||
                (selectedBenefitPackage &&
                  formData.amount &&
                  parseInt(formData.amount) >
                    selectedBenefitPackage.maxAmount) ||
                false
              }
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-xl transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Đang tạo...</span>
                </div>
              ) : (
                "Tạo yêu cầu"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
