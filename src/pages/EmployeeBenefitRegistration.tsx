import { useState, useEffect, useCallback } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "../hooks/useAuth";
import {
  benefitProgramService,
  type BenefitRegistration,
} from "../utils/benefitProgramService";
import type { BenefitPackage } from "../types";

export default function EmployeeBenefitRegistration() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<BenefitPackage | null>(
    null,
  );
  const [formData, setFormData] = useState({
    amount: "",
    description: "",
    documents: [] as File[],
  });

  const [availableBenefits, setAvailableBenefits] = useState<BenefitPackage[]>(
    [],
  );
  const [myRegistrations, setMyRegistrations] = useState<BenefitRegistration[]>(
    [],
  );

  const loadBenefits = () => {
    const programs = benefitProgramService.getActivePrograms();
    setAvailableBenefits(programs);
  };

  const loadMyRegistrations = useCallback(() => {
    if (user) {
      const allRegistrations = benefitProgramService.getAllRegistrations();
      const myRegs = allRegistrations.filter(
        (reg) => reg.employeeId === user.id
      );
      setMyRegistrations(myRegs);
    }
  }, [user]);

  useEffect(() => {
    loadBenefits();
    loadMyRegistrations();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "benefit_programs_database" || e.key === "benefit_programs_update_trigger") {
        loadBenefits();
      }
      if (e.key === "benefit_registrations" || e.key === "employee_benefit_registrations") {
        loadMyRegistrations();
      }
    };

    const handleBenefitUpdate = () => {
      loadBenefits();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("benefit-programs-updated", handleBenefitUpdate);

    const interval = setInterval(() => {
      loadBenefits();
      loadMyRegistrations();
    }, 2000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("benefit-programs-updated", handleBenefitUpdate);
      clearInterval(interval);
    };
  }, [user, loadMyRegistrations]);

  const benefitTypes = [
    { value: "all", label: "Tất cả" },
    { value: "social_insurance", label: "Bảo hiểm xã hội" },
    { value: "health_insurance", label: "Bảo hiểm y tế" },
    { value: "life_insurance", label: "Bảo hiểm nhân thọ" },
    { value: "education", label: "Học tập & Đào tạo" },
    { value: "healthcare", label: "Chăm sóc sức khỏe" },
  ];

  const filteredBenefits = availableBenefits.filter((benefit) => {
    const matchesSearch = benefit.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesType = selectedType === "all" || benefit.type === selectedType;
    return matchesSearch && matchesType && benefit.isActive;
  });

  const isAlreadyRegistered = (benefitId: string) => {
    return myRegistrations.some(
      (reg) => reg.benefitId === benefitId && reg.status !== "rejected"
    );
  };

  const getRegistrationStatus = (benefitId: string) => {
    const registration = myRegistrations.find((reg) => reg.benefitId === benefitId);
    return registration?.status;
  };

  const handleRegister = (benefit: BenefitPackage) => {
    if (isAlreadyRegistered(benefit.id)) {
      alert("⚠️ Bạn đã đăng ký gói phúc lợi này rồi! Vui lòng chờ phê duyệt hoặc kiểm tra lịch sử đăng ký.");
      return;
    }

    setSelectedBenefit(benefit);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !selectedBenefit) return;

    const registration: BenefitRegistration = {
      id: `REG-${Date.now()}`,
      employeeId: user.id,
      benefitId: selectedBenefit.id,
      amount: Number(formData.amount),
      description: formData.description,
      documents: formData.documents.map((file) => file.name),
      status: "pending",
      requestDate: new Date().toISOString(),
    };

    benefitProgramService.saveRegistration(registration);

    const adminNotifEvent = new CustomEvent("admin-notification", {
      detail: {
        title: "Đăng ký phúc lợi mới",
        message: `${user.fullName} đã đăng ký gói "${selectedBenefit.name}" với số tiền ${formatCurrency(registration.amount)}`,
        type: "benefit_request",
        relatedId: registration.id,
        relatedUrl: "/benefit-requests",
      },
    });
    console.log("📤 Dispatching admin-notification event:", adminNotifEvent.detail);
    window.dispatchEvent(adminNotifEvent);

    // Reload registrations để cập nhật UI
    loadMyRegistrations();

    setShowModal(false);
    setFormData({ amount: "", description: "", documents: [] });
    alert("Đã gửi yêu cầu đăng ký phúc lợi! Admin sẽ xem xét và phê duyệt.");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormData({
        ...formData,
        documents: Array.from(e.target.files),
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Đăng ký phúc lợi
          </h1>
          <p className="text-gray-600 mt-1">
            Chọn và đăng ký các gói phúc lợi phù hợp với nhu cầu của bạn
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Tìm kiếm phúc lợi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {benefitTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredBenefits.map((benefit) => {
            const alreadyRegistered = isAlreadyRegistered(benefit.id);
            const status = getRegistrationStatus(benefit.id);

            return (
              <div
                key={benefit.id}
                className="border border-gray-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {benefit.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                        Đang hoạt động
                      </span>
                      {alreadyRegistered && status === "pending" && (
                        <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
                          ⏳ Đang chờ duyệt
                        </span>
                      )}
                      {alreadyRegistered && status === "approved" && (
                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                          ✅ Đã phê duyệt
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 mb-4">{benefit.description}</p>

                <div className="flex items-center justify-between mb-4 p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm text-gray-600">Hạn mức tối đa:</span>
                  <span className="font-bold text-blue-600">
                    {formatCurrency(benefit.maxAmount)}
                  </span>
                </div>

                {alreadyRegistered ? (
                  <button
                    disabled
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed"
                  >
                    <CheckCircleIcon className="w-5 h-5" />
                    <span>
                      {status === "pending"
                        ? "Đã đăng ký - Chờ duyệt"
                        : "Đã đăng ký"}
                    </span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleRegister(benefit)}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
                  >
                    <PlusIcon className="w-5 h-5" />
                    <span>Đăng ký ngay</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {filteredBenefits.length === 0 && (
          <div className="text-center py-12">
            <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              Không tìm thấy phúc lợi
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Thử tìm kiếm với từ khóa khác
            </p>
          </div>
        )}
      </div>

      {showModal && selectedBenefit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                Đăng ký phúc lợi: {selectedBenefit.name}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <CheckCircleIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-blue-900">
                      Thông tin gói phúc lợi
                    </h3>
                    <p className="text-sm text-blue-700 mt-1">
                      {selectedBenefit.description}
                    </p>
                    <p className="text-sm font-medium text-blue-900 mt-2">
                      Hạn mức: {formatCurrency(selectedBenefit.maxAmount)}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số tiền yêu cầu <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CurrencyDollarIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nhập số tiền"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả chi tiết <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={4}
                    className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Mô tả mục đích sử dụng phúc lợi..."
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tài liệu đính kèm
                </label>
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {formData.documents.length > 0 && (
                  <p className="mt-2 text-sm text-gray-600">
                    Đã chọn {formData.documents.length} file
                  </p>
                )}
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormData({ amount: "", description: "", documents: [] });
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
                >
                  Gửi yêu cầu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
